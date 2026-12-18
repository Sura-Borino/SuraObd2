// SuraObd2 desktop preload. Runs in the sandboxed page and exposes one small, fixed API for app
// updates. The page gets no Node.js, no IPC of its own, and nothing else from Electron.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('SuraDesktop', {
  update: {
    check: (tag) => ipcRenderer.invoke('upd:check', typeof tag === 'string' ? tag : ''),
    download: () => ipcRenderer.invoke('upd:download'),
    install: () => ipcRenderer.invoke('upd:install'),
    cancel: () => ipcRenderer.invoke('upd:cancel'),
    openPage: () => ipcRenderer.invoke('upd:page'),
    onProgress: (cb) => {
      const h = (_e, p) => cb(p);
      ipcRenderer.on('upd:progress', h);
      return () => ipcRenderer.removeListener('upd:progress', h);
    },
  },
});
