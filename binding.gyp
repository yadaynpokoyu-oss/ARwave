{
  "targets": [
    {
      "target_name": "discord_audio",
      "sources": [
        "native/discord_audio.cc"
      ],
      "defines": [
        "NAPI_VERSION=8"
      ],
      "libraries": [
        "Ole32.lib"
      ],
      "msvs_settings": {
        "VCCLCompilerTool": {
          "AdditionalOptions": [
            "/std:c++20",
            "/EHsc"
          ]
        }
      }
    }
  ]
}
