// Electron main process for OneRoom. WebRTC is implemented in src/useInterview.ts.
const { app, BrowserWindow, dialog, session } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const DEV_URL = 'http://127.0.0.1:5173/';
const APP_INDEX = path.join(__dirname, '..', 'dist', 'index.html');
let mainWindow = null;

function isTrustedContents(webContents) {
  if (!webContents || webContents.isDestroyed()) return false;
  const current = webContents.getURL();
  const expected = app.isPackaged ? pathToFileURL(APP_INDEX).href : DEV_URL;
  return current === expected;
}

function configurePermissions() {
  const ses = session.defaultSession;
  // Do not allow arbitrary pages to access sensitive operating-system APIs.
  ses.setPermissionCheckHandler((webContents, permission) =>
    permission === 'media' && isTrustedContents(webContents),
  );
  ses.setPermissionRequestHandler((webContents, permission, callback) => {
    if (permission !== 'media' || !isTrustedContents(webContents)) {
      callback(false);
      return;
    }
    // Called after the user chooses to start a meeting.
    dialog.showMessageBox(mainWindow, {
      type: 'question',
      title: 'Доступ к камере и микрофону',
      message: 'Разрешить OneRoom использовать камеру и микрофон?',
      detail: 'Они нужны для видеособеседования. Ты можешь выключить их во время звонка.',
      buttons: ['Разрешить', 'Запретить'],
      defaultId: 0,
      cancelId: 1,
      noLink: true,
    }).then(({ response }) => callback(response === 0)).catch(() => callback(false));
  });
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 850,
    minHeight: 660,
    title: 'OneRoom — WebRTC Interview',
    backgroundColor: '#0b1020',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
    },
  });
  mainWindow = window;
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => {
    const expected = app.isPackaged ? pathToFileURL(APP_INDEX).href : DEV_URL;
    if (url !== expected) event.preventDefault();
  });
  window.on('closed', () => {
    if (mainWindow === window) mainWindow = null;
  });

  if (app.isPackaged) {
    void window.loadFile(APP_INDEX);
  } else {
    void window.loadURL(DEV_URL);
  }
}

app.whenReady().then(() => {
  configurePermissions();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
