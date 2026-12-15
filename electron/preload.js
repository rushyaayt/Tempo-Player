const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('tempo', {
  getState: () => ipcRenderer.invoke('tempo:get-state'),
  saveState: (state) => ipcRenderer.invoke('tempo:save-state', state),
  selectFiles: () => ipcRenderer.invoke('tempo:select-files'),
  selectFolder: () => ipcRenderer.invoke('tempo:select-folder'),
  importPaths: (paths) => ipcRenderer.invoke('tempo:import-paths', paths),
  removeMissing: () => ipcRenderer.invoke('tempo:remove-missing'),
  openPath: (filePath) => ipcRenderer.invoke('tempo:open-path', filePath),
  backup: () => ipcRenderer.invoke('tempo:backup'),
  restore: () => ipcRenderer.invoke('tempo:restore'),
});
