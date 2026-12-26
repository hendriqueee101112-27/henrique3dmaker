const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('henriqueApp', {
  version: () => ipcRenderer.invoke('app:version'),
  updateStatus: () => ipcRenderer.invoke('app:update-status'),
  checkUpdates: () => ipcRenderer.invoke('app:check-updates'),
  onUpdateStatus: callback => ipcRenderer.on('update-status', (_event, state) => callback(state))
});
