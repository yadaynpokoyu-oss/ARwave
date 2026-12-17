const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('arwaveWindow', {
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:is-maximized'),
  setTitle: title => ipcRenderer.invoke('window:set-title', title),
  setAlwaysTop: enabled => ipcRenderer.invoke('window:set-always-top', enabled),
  setDiscordActivity: activity => ipcRenderer.send('discord:activity', activity),
  clearDiscordActivity: () => ipcRenderer.send('discord:clear-activity'),
  getDiscordStatus: () => ipcRenderer.invoke('discord:get-status'),
  onDiscordStatus: callback => ipcRenderer.on('discord:status', (_event, status) => callback(status)),
  copyDeveloperDiscord: () => ipcRenderer.invoke('developer:copy-discord'),
  openYouTubeMiniPlayer: webContentsId => ipcRenderer.invoke('youtube:mini-player', webContentsId)
});
