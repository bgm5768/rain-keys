'use strict';
// 페이지(index.html)에 window.rainKeysHost 를 넣어 줌. 페이지는 이것으로 앱 안에서 열렸는지 알아챔
const { contextBridge, ipcRenderer } = require('electron');

const info = ipcRenderer.sendSync('rk:info');
contextBridge.exposeInMainWorld('rainKeysHost', {
  mode: info.mode,                       // 'app' | 'saver'
  canInstallSaver: info.canInstallSaver,
  quit: () => ipcRenderer.send('rk:quit'),
  installSaver: () => ipcRenderer.invoke('rk:install-saver')
});

// 업데이트 버튼: 새 버전을 다 받으면 화면 맨 위 가운데에 뜸
function showUpdate(version) {
  const b = document.getElementById('rk-update') || document.createElement('button');
  b.id = 'rk-update';
  b.textContent = `업데이트 준비됨 (v${version}) · 다시 시작`;
  b.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483647;padding:8px 18px;border:0;border-radius:999px;'
    + 'background:#e8f0ff;color:#0b1a3a;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 18px #0006';
  b.onclick = () => { b.disabled = true; b.textContent = '다시 켜는 중…'; ipcRenderer.send('rk:restart'); };
  document.body.append(b);
}
ipcRenderer.on('rk:update', (e, version) => showUpdate(version));
if (info.newVersion) addEventListener('DOMContentLoaded', () => showUpdate(info.newVersion));
