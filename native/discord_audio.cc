#include <node_api.h>

#include <audiopolicy.h>
#include <endpointvolume.h>
#include <mmdeviceapi.h>
#include <windows.h>
#include <wrl/client.h>

#include <algorithm>
#include <atomic>
#include <chrono>
#include <cstdio>
#include <cwchar>
#include <exception>
#include <memory>
#include <new>
#include <string>
#include <thread>
#include <utility>
#include <vector>

using Microsoft::WRL::ComPtr;

namespace {

struct MonitorEvent {
  std::string status;
  bool active = false;
  std::string error;
};

struct SessionSource {
  ComPtr<IAudioSessionManager2> manager;
  ComPtr<IAudioSessionEnumerator> sessions;
};

std::atomic<bool> stopRequested{true};
std::thread monitorThread;
napi_threadsafe_function statusCallback = nullptr;

void CallJavaScript(napi_env env, napi_value callback, void*, void* data) {
  std::unique_ptr<MonitorEvent> event(static_cast<MonitorEvent*>(data));
  if (env == nullptr || callback == nullptr || !event) {
    return;
  }

  napi_value global;
  napi_value payload;
  napi_value status;
  napi_value active;
  if (napi_get_global(env, &global) != napi_ok ||
      napi_create_object(env, &payload) != napi_ok ||
      napi_create_string_utf8(env, event->status.c_str(), NAPI_AUTO_LENGTH, &status) != napi_ok ||
      napi_get_boolean(env, event->active, &active) != napi_ok ||
      napi_set_named_property(env, payload, "status", status) != napi_ok ||
      napi_set_named_property(env, payload, "active", active) != napi_ok) {
    return;
  }

  if (!event->error.empty()) {
    napi_value error;
    if (napi_create_string_utf8(env, event->error.c_str(), NAPI_AUTO_LENGTH, &error) != napi_ok ||
        napi_set_named_property(env, payload, "error", error) != napi_ok) {
      return;
    }
  }

  napi_value result;
  napi_call_function(env, global, callback, 1, &payload, &result);
}

void Notify(const char* status, bool active, const std::string& error = {}) {
  if (statusCallback == nullptr) {
    return;
  }

  auto* event = new (std::nothrow) MonitorEvent{status, active, error};
  if (event == nullptr) {
    return;
  }
  if (napi_call_threadsafe_function(statusCallback, event, napi_tsfn_nonblocking) != napi_ok) {
    delete event;
  }
}

std::string DescribeError(const char* operation, HRESULT result) {
  char code[16];
  std::snprintf(code, sizeof(code), "0x%08lX", static_cast<unsigned long>(result));
  return std::string(operation) + " (" + code + ")";
}

bool CreateEnumerator(ComPtr<IMMDeviceEnumerator>& enumerator, std::string& error) {
  const HRESULT result = CoCreateInstance(
      __uuidof(MMDeviceEnumerator), nullptr, CLSCTX_ALL,
      IID_PPV_ARGS(enumerator.GetAddressOf()));
  if (FAILED(result)) {
    error = DescribeError("Could not initialize Windows audio monitoring", result);
    return false;
  }
  return true;
}

bool GetActiveRenderDeviceIds(
    IMMDeviceEnumerator* enumerator,
    std::vector<std::wstring>& deviceIds,
    std::string& error) {
  ComPtr<IMMDeviceCollection> devices;
  HRESULT result = enumerator->EnumAudioEndpoints(
      eRender, DEVICE_STATE_ACTIVE, devices.GetAddressOf());
  if (FAILED(result)) {
    error = DescribeError("Could not enumerate active audio outputs", result);
    return false;
  }

  UINT count = 0;
  result = devices->GetCount(&count);
  if (FAILED(result)) {
    error = DescribeError("Could not enumerate active audio outputs", result);
    return false;
  }

  deviceIds.clear();
  for (UINT index = 0; index < count; ++index) {
    ComPtr<IMMDevice> device;
    if (FAILED(devices->Item(index, device.GetAddressOf()))) {
      continue;
    }

    LPWSTR rawId = nullptr;
    if (FAILED(device->GetId(&rawId))) {
      continue;
    }
    deviceIds.emplace_back(rawId);
    CoTaskMemFree(rawId);
  }
  std::sort(deviceIds.begin(), deviceIds.end());
  if (deviceIds.empty()) {
    error = "No active audio output devices are available";
    return false;
  }
  return true;
}

bool CreateSessionEnumerator(
    IMMDeviceEnumerator* enumerator,
    const std::wstring& deviceId,
    ComPtr<IAudioSessionManager2>& manager,
    ComPtr<IAudioSessionEnumerator>& sessions,
    std::string& error) {
  ComPtr<IMMDevice> device;
  HRESULT result = enumerator->GetDevice(deviceId.c_str(), device.GetAddressOf());
  if (FAILED(result)) {
    error = DescribeError("Could not open an active audio output", result);
    return false;
  }

  result = device->Activate(
      __uuidof(IAudioSessionManager2), CLSCTX_ALL, nullptr,
      reinterpret_cast<void**>(manager.GetAddressOf()));
  if (FAILED(result)) {
    error = DescribeError("Could not monitor Windows audio sessions", result);
    return false;
  }

  result = manager->GetSessionEnumerator(sessions.GetAddressOf());
  if (FAILED(result)) {
    error = DescribeError("Could not enumerate Windows audio sessions", result);
    manager.Reset();
    return false;
  }
  return true;
}

bool IsDiscordProcess(DWORD processId) {
  HANDLE process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, FALSE, processId);
  if (process == nullptr) {
    return false;
  }

  wchar_t imagePath[MAX_PATH] = {};
  DWORD pathLength = MAX_PATH;
  const BOOL succeeded = QueryFullProcessImageNameW(process, 0, imagePath, &pathLength);
  CloseHandle(process);
  if (!succeeded) {
    return false;
  }

  const wchar_t* imageName = wcsrchr(imagePath, L'\\');
  imageName = imageName == nullptr ? imagePath : imageName + 1;
  return _wcsicmp(imageName, L"Discord.exe") == 0;
}

bool IsDiscordAudioActive(IAudioSessionEnumerator* sessions) {
  int sessionCount = 0;
  if (FAILED(sessions->GetCount(&sessionCount))) {
    return false;
  }

  for (int index = 0; index < sessionCount; ++index) {
    ComPtr<IAudioSessionControl> control;
    if (FAILED(sessions->GetSession(index, control.GetAddressOf()))) {
      continue;
    }

    AudioSessionState sessionState = AudioSessionStateInactive;
    if (FAILED(control->GetState(&sessionState)) || sessionState != AudioSessionStateActive) {
      continue;
    }

    ComPtr<IAudioSessionControl2> control2;
    if (FAILED(control.As(&control2))) {
      continue;
    }

    DWORD processId = 0;
    if (FAILED(control2->GetProcessId(&processId)) || processId == 0 ||
        !IsDiscordProcess(processId)) {
      continue;
    }

    ComPtr<IAudioMeterInformation> meter;
    if (FAILED(control.As(&meter))) {
      continue;
    }

    float peak = 0;
    if (SUCCEEDED(meter->GetPeakValue(&peak)) && peak >= 0.003f) {
      return true;
    }
  }
  return false;
}

void MonitorAudioSessions() {
  const HRESULT comResult = CoInitializeEx(nullptr, COINIT_MULTITHREADED);
  if (FAILED(comResult) && comResult != RPC_E_CHANGED_MODE) {
    Notify("error", false, DescribeError("Could not initialize Windows audio monitoring", comResult));
    return;
  }

  ComPtr<IMMDeviceEnumerator> enumerator;
  std::vector<std::wstring> activeDeviceIds;
  std::vector<SessionSource> sessionSources;
  std::string lastError;
  bool ready = false;
  bool active = false;
  int activeSamples = 0;
  int silentSamples = 0;
  auto nextDeviceCheck = std::chrono::steady_clock::time_point::min();

  while (!stopRequested.load()) {
    std::string error;
    if (!enumerator && !CreateEnumerator(enumerator, error)) {
      if (error != lastError) {
        Notify("error", false, error);
        lastError = error;
      }
      std::this_thread::sleep_for(std::chrono::milliseconds(1000));
      continue;
    }

    const auto now = std::chrono::steady_clock::now();
    if (now >= nextDeviceCheck || sessionSources.empty()) {
      std::vector<std::wstring> deviceIds;
      if (!GetActiveRenderDeviceIds(enumerator.Get(), deviceIds, error)) {
        sessionSources.clear();
        activeDeviceIds.clear();
        if (error != lastError) {
          Notify("error", false, error);
          lastError = error;
        }
        std::this_thread::sleep_for(std::chrono::milliseconds(1000));
        nextDeviceCheck = std::chrono::steady_clock::now() + std::chrono::seconds(1);
        continue;
      }
      nextDeviceCheck = now + std::chrono::seconds(2);
      if (deviceIds != activeDeviceIds || sessionSources.empty()) {
        std::vector<SessionSource> newSources;
        for (const auto& deviceId : deviceIds) {
          SessionSource source;
          if (CreateSessionEnumerator(
                  enumerator.Get(), deviceId, source.manager, source.sessions, error)) {
            newSources.push_back(std::move(source));
          }
        }
        if (newSources.empty()) {
          sessionSources.clear();
          if (error.empty()) error = "Could not monitor any active audio output";
          if (error != lastError) {
            Notify("error", false, error);
            lastError = error;
          }
          std::this_thread::sleep_for(std::chrono::milliseconds(1000));
          nextDeviceCheck = std::chrono::steady_clock::now() + std::chrono::seconds(1);
          continue;
        }
        activeDeviceIds = std::move(deviceIds);
        sessionSources = std::move(newSources);
        ready = false;
        active = false;
        activeSamples = 0;
        silentSamples = 0;
      }
    }

    if (!ready || !lastError.empty()) {
      Notify("ready", false);
      ready = true;
      active = false;
      lastError.clear();
    }

    const bool discordAudioActive = std::any_of(
        sessionSources.begin(), sessionSources.end(),
        [](const SessionSource& source) { return IsDiscordAudioActive(source.sessions.Get()); });
    if (discordAudioActive) {
      ++activeSamples;
      silentSamples = 0;
      if (!active && activeSamples >= 2) {
        active = true;
        Notify("active", true);
      }
    } else {
      ++silentSamples;
      activeSamples = 0;
      if (active && silentSamples >= 4) {
        active = false;
        Notify("ready", false);
      }
    }

    std::this_thread::sleep_for(std::chrono::milliseconds(150));
  }

  if (SUCCEEDED(comResult)) {
    CoUninitialize();
  }
}

napi_value Start(napi_env env, napi_callback_info info) {
  size_t argumentCount = 1;
  napi_value arguments[1];
  if (napi_get_cb_info(env, info, &argumentCount, arguments, nullptr, nullptr) != napi_ok ||
      argumentCount != 1) {
    napi_throw_type_error(env, nullptr, "start requires a status callback");
    return nullptr;
  }

  napi_valuetype callbackType;
  if (napi_typeof(env, arguments[0], &callbackType) != napi_ok ||
      callbackType != napi_function) {
    napi_throw_type_error(env, nullptr, "status callback must be a function");
    return nullptr;
  }
  if (monitorThread.joinable() || statusCallback != nullptr) {
    napi_throw_error(env, nullptr, "Discord audio monitoring is already running");
    return nullptr;
  }

  napi_value resourceName;
  if (napi_create_string_utf8(
          env, "ARWAVE Discord audio monitor", NAPI_AUTO_LENGTH, &resourceName) != napi_ok ||
      napi_create_threadsafe_function(
          env, arguments[0], nullptr, resourceName, 8, 1, nullptr, nullptr, nullptr,
          CallJavaScript, &statusCallback) != napi_ok) {
    napi_throw_error(env, nullptr, "Could not create the Discord audio status callback");
    return nullptr;
  }

  stopRequested.store(false);
  try {
    monitorThread = std::thread(MonitorAudioSessions);
  } catch (const std::exception& error) {
    stopRequested.store(true);
    napi_release_threadsafe_function(statusCallback, napi_tsfn_abort);
    statusCallback = nullptr;
    napi_throw_error(env, nullptr, error.what());
    return nullptr;
  }

  napi_value result;
  napi_get_undefined(env, &result);
  return result;
}

napi_value Stop(napi_env env, napi_callback_info) {
  stopRequested.store(true);
  if (monitorThread.joinable()) {
    monitorThread.join();
  }
  if (statusCallback != nullptr) {
    napi_release_threadsafe_function(statusCallback, napi_tsfn_abort);
    statusCallback = nullptr;
  }

  napi_value result;
  napi_get_undefined(env, &result);
  return result;
}

napi_value Initialize(napi_env env, napi_value exports) {
  napi_property_descriptor properties[] = {
      {"start", nullptr, Start, nullptr, nullptr, nullptr, napi_default, nullptr},
      {"stop", nullptr, Stop, nullptr, nullptr, nullptr, napi_default, nullptr},
  };
  if (napi_define_properties(env, exports, 2, properties) != napi_ok) {
    napi_throw_error(env, nullptr, "Could not initialize Discord audio monitoring");
    return nullptr;
  }
  return exports;
}

}  // namespace

NAPI_MODULE(NODE_GYP_MODULE_NAME, Initialize)
