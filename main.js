const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let win;
let updateState = { status: 'idle', message: 'Atualizações automáticas aguardando configuração.' };
const repoConfigured = !process.env.HENRIQUE3DMAKER_DISABLE_UPDATES;

autoUpdater.autoDownload = true;
autoUpdater.autoInstallOnAppQuit = true;
autoUpdater.on('checking-for-update', () => setUpdate('checking', 'Verificando atualizações...'));
autoUpdater.on('update-available', info => setUpdate('available', `Nova versão ${info.version} encontrada. O download será feito em segundo plano.`));
autoUpdater.on('update-not-available', () => setUpdate('current', 'O programa já está atualizado.'));
autoUpdater.on('download-progress', p => setUpdate('downloading', `Baixando atualização: ${Math.round(p.percent)}%`));
autoUpdater.on('update-downloaded', () => setUpdate('downloaded', 'Atualização pronta. Ela será instalada quando você fechar e abrir o programa novamente.'));
autoUpdater.on('error', err => setUpdate('error', `Não foi possível verificar atualização: ${err.message}`));
function setUpdate(status, message) {
  updateState = { status, message };
  if (win && !win.isDestroyed()) win.webContents.send('update-status', updateState);
}
function checkForUpdates() {
  if (!app.isPackaged || !repoConfigured) return;
  autoUpdater.checkForUpdates().catch(err => setUpdate('error', err.message));
}
function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 920, minWidth: 980, minHeight: 680,
    backgroundColor: '#101113',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(() => {
  ipcMain.handle('app:version', () => app.getVersion());
  ipcMain.handle('app:update-status', () => updateState);
  ipcMain.handle('app:check-updates', async () => {
    if (!app.isPackaged) return { status: 'dev', message: 'A verificação funciona na versão instalada.' };
    checkForUpdates();
    return { status: 'checking', message: 'Verificando atualizações...' };
  });
  createWindow();
  checkForUpdates();
  setInterval(checkForUpdates, 6 * 60 * 60 * 1000);
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
