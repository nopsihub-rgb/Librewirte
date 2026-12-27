const {contextBridge,ipcRenderer} = require('electron');
contextBridge.exposeInMainWorld('api',{call:(n,a) => ipcRenderer.invoke(n,a)});
