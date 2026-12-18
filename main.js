const { app, BrowserWindow, shell, ipcMain, net, session, Menu, dialog, webContents, clipboard } = require('electron');
const { Client: DiscordRpcClient } = require('@xhayper/discord-rpc');
const path = require('node:path');
const fs = require('node:fs/promises');

// Keep the existing profile directory so saved music and web sessions survive the rebrand.
app.setPath('userData', path.join(app.getPath('appData'), 'sonora'));

const DISCORD_CLIENT_ID = '1583112094453075990';
let mainWindow;
let splashWindow;
let miniPlayerWindow;
let discordRpcClient;
let discordRpcConnecting = false;
let discordReconnectTimer;
let discordActivity;
let discordStatus = 'connecting';
let discordAudioMonitor;
let discordAudioMonitoring = false;
let discordAudioStatus = { status: 'disabled', active: false };
let isQuitting = false;

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function setDiscordStatus(status) {
  discordStatus = status;
  if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.webContents.isDestroyed()) {
    mainWindow.webContents.send('discord:status', status);
  }
}

function publishDiscordAudioStatus(status) {
  discordAudioStatus = status;
  if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.webContents.isDestroyed()) {
    mainWindow.webContents.send('discord-audio:status', status);
  }
  return status;
}

function setDiscordAudioMonitorEnabled(enabled) {
  if (process.platform !== 'win32') {
    return publishDiscordAudioStatus({ status: 'disabled', active: false });
  }
  if (!enabled) {
    if (discordAudioMonitoring) {
      discordAudioMonitor.stop();
      discordAudioMonitoring = false;
    }
    return publishDiscordAudioStatus({ status: 'disabled', active: false });
  }
  if (discordAudioMonitoring) return discordAudioStatus;

  try {
    discordAudioMonitor ??= require('./build/Release/discord_audio.node');
    publishDiscordAudioStatus({ status: 'starting', active: false });
    discordAudioMonitor.start(event => {
      const status = ['ready', 'active', 'error'].includes(event?.status) ? event.status : 'error';
      publishDiscordAudioStatus({
        status,
        active: status === 'active' && event.active === true,
        ...(typeof event.error === 'string' ? { error: event.error } : {})
      });
    });
    discordAudioMonitoring = true;
    return discordAudioStatus;
  } catch (error) {
    console.error('Discord audio monitor failed to start:', error);
    discordAudioMonitoring = false;
    return publishDiscordAudioStatus({
      status: 'error',
      active: false,
      error: error.message || 'Unknown error'
    });
  }
}

function scheduleDiscordReconnect() {
  if (discordReconnectTimer || isQuitting) return;
  discordReconnectTimer = setTimeout(() => {
    discordReconnectTimer = null;
    connectDiscordRpc();
  }, 15000);
  discordReconnectTimer.unref?.();
}

function publishDiscordActivity() {
  const client = discordRpcClient;
  if (!client?.isConnected || !client.user) return;
  if (!discordActivity) {
    client.user.clearActivity(process.pid).catch(error => {
      console.warn('Discord Rich Presence clear failed:', error.message);
    });
    return;
  }

  const activity = {
    name: 'ARWAVE',
    type: 2,
    details: discordActivity.title,
    state: discordActivity.playing
      ? discordActivity.artist
      : `Пауза · ${discordActivity.artist}`
  };
  if (discordActivity.playing && discordActivity.duration > discordActivity.position) {
    const startedAt = Date.now() - discordActivity.position * 1000;
    activity.startTimestamp = startedAt;
    activity.endTimestamp = startedAt + discordActivity.duration * 1000;
  }
  client.user.setActivity(activity, process.pid).then(() => {
    setDiscordStatus('active');
  }).catch(error => {
    console.warn('Discord Rich Presence update failed:', error.message);
    setDiscordStatus('unavailable');
  });
}

function connectDiscordRpc() {
  if (discordRpcConnecting || discordRpcClient?.isConnected || isQuitting) return;
  discordRpcConnecting = true;
  setDiscordStatus('connecting');
  const client = new DiscordRpcClient({ clientId: DISCORD_CLIENT_ID });
  discordRpcClient = client;
  client.on('ready', () => {
    discordRpcConnecting = false;
    setDiscordStatus('connected');
    publishDiscordActivity();
  });
  client.on('disconnected', () => {
    if (discordRpcClient !== client) return;
    discordRpcClient = null;
    discordRpcConnecting = false;
    setDiscordStatus('unavailable');
    scheduleDiscordReconnect();
  });
  client.on('error', error => {
    console.warn('Discord Rich Presence error:', error.message);
    setDiscordStatus('unavailable');
  });
  client.login().catch(error => {
    if (discordRpcClient === client) discordRpcClient = null;
    discordRpcConnecting = false;
    console.info('Discord Rich Presence is unavailable:', error.message);
    setDiscordStatus('unavailable');
    client.destroy().catch(destroyError => {
      console.warn('Discord RPC cleanup failed:', destroyError.message);
    });
    scheduleDiscordReconnect();
  });
}

async function checkResources() {
  const required = [
    'main.js',
    'preload.js',
    'splash.html',
    'splash.css',
    'index.html',
    'styles.css',
    'app.js',
    'assets/logo.jpeg',
    'assets/icon.png'
  ];
  const files=await Promise.all(required.map(async file=>{
    const target=path.join(__dirname,file);
    const stat=await fs.stat(target);
    if(!stat.isFile()||stat.size===0)throw new Error(`Файл повреждён: ${file}`);
    return file;
  }));
  return files.length;
}

async function checkService(name) {
  const urls={
    youtube:'https://www.youtube.com',
    soundcloud:'https://soundcloud.com'
  };
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),5000);
  try{
    const response=await net.fetch(urls[name],{
      method:'GET',
      redirect:'follow',
      signal:controller.signal,
      headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36'}
    });
    return {ok:response.status>=200&&response.status<400,status:response.status};
  }catch(error){
    return {ok:false,status:0,error:error.name==='AbortError'?'Таймаут ответа':error.message};
  }finally{
    clearTimeout(timer);
  }
}

async function checkSavedSessions(){
  const definitions={
    youtube:{
      partition:'persist:sonora-youtube',
      cookies:['__Secure-3PSID','__Secure-1PSID','SAPISID','SID','HSID']
    },
    soundcloud:{
      partition:'persist:sonora-soundcloud',
      cookies:['oauth_token','oauth_refresh','auth_token','oauth']
    }
  };
  const result={};
  await Promise.all(Object.entries(definitions).map(async ([name,definition])=>{
    try{
      const cookies=await session.fromPartition(definition.partition).cookies.get({});
      const names=new Set(cookies.map(cookie=>cookie.name));
      result[name]=definition.cookies.some(cookie=>names.has(cookie));
    }catch(error){
      result[name]=false;
      result[`${name}Error`]=error.message;
    }
  }));
  return result;
}

function createMiniPlayer(embedUrl, title) {
  if (miniPlayerWindow && !miniPlayerWindow.isDestroyed()) {
    miniPlayerWindow.loadFile('mini-player.html', {
      query: { url: embedUrl, title: title || 'YouTube' }
    });
    miniPlayerWindow.show();
    miniPlayerWindow.focus();
    miniPlayerWindow.setAlwaysOnTop(true, 'screen-saver');
    return;
  }

  miniPlayerWindow = new BrowserWindow({
    width: 480,
    height: 270,
    minWidth: 320,
    minHeight: 180,
    resizable: true,
    fullscreenable: false,
    alwaysOnTop: true,
    autoHideMenuBar: true,
    backgroundColor: '#080a08',
    title: title || 'ARWAVE Mini Player',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: true
    }
  });

  miniPlayerWindow.setAlwaysOnTop(true, 'screen-saver');
  miniPlayerWindow.loadFile('mini-player.html', {
    query: { url: embedUrl, title: title || 'YouTube' }
  });
  miniPlayerWindow.once('ready-to-show', () => {
    miniPlayerWindow?.show();
    miniPlayerWindow?.focus();
  });
  miniPlayerWindow.on('closed', () => {
    miniPlayerWindow = null;
  });
}

async function openYouTubeMiniPlayer(contents) {
  try {
    const video = await contents.executeJavaScript(`(() => {
      const url = new URL(location.href);
      const shortId = location.pathname.match(/\\/shorts\\/([^/?]+)/)?.[1];
      const id = url.searchParams.get('v') || shortId || document.querySelector('ytd-watch-flexy')?.videoId;
      const player = document.querySelector('video');
      return {
        id,
        currentTime: Number.isFinite(player?.currentTime) ? player.currentTime : 0,
        title: document.title?.replace(/\\s*-\\s*YouTube$/,'') || 'YouTube'
      };
    })()`);
    if (!video?.id) throw new Error('Не удалось определить текущее видео');
    const start=Math.max(0,Math.floor(video.currentTime||0));
    const embedUrl=`https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}&t=${start}s&autoplay=1`;
    createMiniPlayer(embedUrl,video.title);
  } catch (error) {
    dialog.showErrorBox('ARWAVE Mini Player', error.message || 'Не удалось открыть мини-проигрыватель');
  }
}

app.on('web-contents-created', (_, contents) => {
  if (contents.getType() !== 'webview') return;
  const youtubeSession=session.fromPartition('persist:sonora-youtube');
  if (contents.session !== youtubeSession) return;
  contents.on('context-menu', (event, params) => {
    const url=contents.getURL();
    const isVideo=params.mediaType==='video'||url.includes('/watch')||url.includes('/shorts/');
    if(!isVideo)return;
    event.preventDefault();
    const menu=Menu.buildFromTemplate([{
      label:'Вывести мини-проигрыватель',
      click:()=>openYouTubeMiniPlayer(contents)
    }]);
    menu.popup({window:mainWindow||BrowserWindow.fromWebContents(contents.hostWebContents)});
  });
});

function setSplashProgress(progress, status, detail) {
  if (splashWindow?.isDestroyed()) return;
  const script = `window.arwaveSplash?.setProgress(${progress}, ${JSON.stringify(status)}, ${JSON.stringify(detail)})`;
  splashWindow.webContents.executeJavaScript(script).catch(() => {});
}

function setSplashCheck(id, state, detail) {
  if (splashWindow?.isDestroyed()) return;
  const script=`window.arwaveSplash?.setCheck(${JSON.stringify(id)},${JSON.stringify(state)},${JSON.stringify(detail)})`;
  splashWindow.webContents.executeJavaScript(script).catch(()=>{});
}

async function runStartupChecks() {
  await wait(500);
  setSplashProgress(8,'Проверяем файлы приложения','Все необходимые ресурсы');
  setSplashCheck('resources','pending','Читаем файлы');
  const fileCount=await checkResources();
  setSplashCheck('resources','ok',`${fileCount} файлов в порядке`);
  await wait(350);

  setSplashProgress(22,'Проверяем аудио движок','Поддерживаемые форматы');
  setSplashCheck('audio','pending','Определяем кодеки');
  const audioResult=await splashWindow.webContents.executeJavaScript(`window.arwaveSplash?.checkAudio()`);
  if(!audioResult.ok)throw new Error('Аудио движок недоступен');
  setSplashCheck('audio','ok',audioResult.supported.join(', ').toUpperCase());
  await wait(350);

  setSplashProgress(36,'Проверяем музыкальную библиотеку','IndexedDB и сохранённые треки');
  setSplashCheck('library','pending','Читаем базу');
  const libraryResult=await splashWindow.webContents.executeJavaScript(`window.arwaveSplash?.checkLibrary()`);
  if(!libraryResult.ok)throw new Error('Локальная библиотека недоступна');
  setSplashCheck('library','ok',`${libraryResult.count} треков`);
  await wait(350);

  setSplashProgress(48,'Проверяем сохранённые настройки','Громкость, темы и параметры');
  setSplashCheck('preferences','pending','Читаем настройки');
  const preferencesResult=await splashWindow.webContents.executeJavaScript(`window.arwaveSplash?.checkPreferences()`);
  if(!preferencesResult.ok)throw new Error('Хранилище настроек недоступно');
  setSplashCheck('preferences','ok',preferencesResult.hasPrefs?'Настройки восстановлены':'Настройки готовы');
  await wait(350);

  setSplashProgress(60,'Проверяем YouTube','Подключение к сервису');
  setSplashCheck('youtube','pending','Подключаемся');
  setSplashProgress(64,'Проверяем SoundCloud','Подключение к сервису');
  setSplashCheck('soundcloud','pending','Подключаемся');
  const [youtubeResult,soundcloudResult]=await Promise.all([
    checkService('youtube'),
    checkService('soundcloud')
  ]);
  setSplashCheck('youtube',youtubeResult.ok?'ok':'error',youtubeResult.ok?`Доступен · HTTP ${youtubeResult.status}`:(youtubeResult.error||'Нет связи'));
  setSplashCheck('soundcloud',soundcloudResult.ok?'ok':'error',soundcloudResult.ok?`Доступен · HTTP ${soundcloudResult.status}`:(soundcloudResult.error||'Нет связи'));
  await wait(350);

  setSplashProgress(86,'Проверяем сохранённые входы','YouTube и SoundCloud');
  setSplashCheck('sessions','pending','Ищем аккаунты');
  const sessionResult=await checkSavedSessions();
  const savedNames=[
    sessionResult.youtube?'YouTube':'',
    sessionResult.soundcloud?'SoundCloud':''
  ].filter(Boolean);
  setSplashCheck('sessions',savedNames.length?'ok':'warn',savedNames.length?`Сохранено: ${savedNames.join(', ')}`:'Входы не сохранены');
  await wait(500);

  setSplashProgress(96,'Формируем итог проверки','Проверяем результаты');
  await wait(650);
  const servicesOk=youtubeResult.ok&&soundcloudResult.ok;
  const finalDetail=servicesOk
    ? `YouTube и SoundCloud доступны · ${savedNames.length?savedNames.join(', ')+' — вход сохранён':'вход не сохранён'}`
    : 'Есть предупреждения: проверьте подключение к интернету';
  setSplashProgress(100,servicesOk?'Все проверки пройдены':'Проверки завершены',finalDetail);
  await wait(900);

  createWindow();
  splashWindow.close();
}

function createSplash() {
  splashWindow = new BrowserWindow({
    width: 520,
    height: 680,
    frame: false,
    transparent: true,
    resizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    backgroundColor: '#00000000',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  splashWindow.loadFile('splash.html');
  splashWindow.webContents.once('did-finish-load', () => {
    runStartupChecks().catch(error => {
      console.error('ARWAVE startup check failed:', error);
      setSplashProgress(100, 'Не удалось запустить ARWAVE', error.message);
      setTimeout(() => splashWindow?.close(), 1800);
    });
  });
}

function createWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.show();
    return;
  }
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 860,
    minHeight: 620,
    backgroundColor: '#080a08',
    title: 'ARWAVE',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    frame: false,
    titleBarStyle: 'hidden',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile('index.html');
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

ipcMain.on('window:minimize', event => {
  BrowserWindow.fromWebContents(event.sender)?.minimize();
});
ipcMain.on('window:maximize', event => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win) return;
  win.isMaximized() ? win.unmaximize() : win.maximize();
});
ipcMain.on('window:close', event => {
  BrowserWindow.fromWebContents(event.sender)?.close();
});
ipcMain.handle('window:is-maximized', event => {
  return BrowserWindow.fromWebContents(event.sender)?.isMaximized() ?? false;
});
ipcMain.handle('window:set-title', (event,title) => {
  const win=BrowserWindow.fromWebContents(event.sender);
  const name=String(title||'ARWAVE').slice(0,24);
  app.setName(name);
  win?.setTitle(name);
});
ipcMain.handle('window:set-always-top', (event,enabled) => {
  BrowserWindow.fromWebContents(event.sender)?.setAlwaysOnTop(Boolean(enabled),'screen-saver');
});
ipcMain.on('discord:activity', (event, activity) => {
  if (BrowserWindow.fromWebContents(event.sender) !== mainWindow) return;
  if (!activity || typeof activity !== 'object') return;
  const title = String(activity.title || '').trim().slice(0, 128);
  const artist = String(activity.artist || '').trim().slice(0, 128);
  if (!title || !artist) return;
  discordActivity = {
    title,
    artist,
    duration: Number.isFinite(activity.duration) ? Math.max(0, activity.duration) : 0,
    position: Number.isFinite(activity.position) ? Math.max(0, activity.position) : 0,
    playing: Boolean(activity.playing)
  };
  publishDiscordActivity();
  if (!discordRpcClient?.isConnected) connectDiscordRpc();
});
ipcMain.on('discord:clear-activity', event => {
  if (BrowserWindow.fromWebContents(event.sender) !== mainWindow) return;
  discordActivity = null;
  publishDiscordActivity();
});
ipcMain.handle('discord:get-status', event => {
  if (BrowserWindow.fromWebContents(event.sender) !== mainWindow) return 'unavailable';
  return discordStatus;
});
ipcMain.handle('discord-audio:get-status', event => {
  if (BrowserWindow.fromWebContents(event.sender) !== mainWindow) return { status: 'disabled', active: false };
  return discordAudioStatus;
});
ipcMain.handle('discord-audio:set-enabled', (event, enabled) => {
  if (BrowserWindow.fromWebContents(event.sender) !== mainWindow) return { status: 'disabled', active: false };
  if (typeof enabled !== 'boolean') throw new TypeError('Discord audio monitor enabled state must be a boolean');
  return setDiscordAudioMonitorEnabled(enabled);
});
ipcMain.handle('developer:copy-discord', event => {
  if (BrowserWindow.fromWebContents(event.sender) !== mainWindow) return false;
  clipboard.writeText('den02110');
  return true;
});
ipcMain.handle('youtube:mini-player', async (_, webContentsId) => {
  const contents=webContents.fromId(webContentsId);
  if(!contents||contents.isDestroyed())throw new Error('YouTube ещё не готов');
  await openYouTubeMiniPlayer(contents);
});

app.whenReady().then(() => {
  connectDiscordRpc();
  createSplash();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createSplash();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  isQuitting = true;
  clearTimeout(discordReconnectTimer);
  if (discordAudioMonitoring) {
    try {
      discordAudioMonitor.stop();
      discordAudioMonitoring = false;
    } catch (error) {
      console.error('Discord audio monitor failed to stop:', error);
    }
  }
  discordRpcClient?.user?.clearActivity(process.pid).catch(error => {
    console.warn('Discord Rich Presence cleanup failed:', error.message);
  });
  discordRpcClient?.destroy().catch(error => {
    console.warn('Discord RPC shutdown failed:', error.message);
  });
});
