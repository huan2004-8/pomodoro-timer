import { app, BrowserWindow, Tray, Menu, Notification, ipcMain, dialog } from 'electron';
import path from 'path';

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;

const isDev = process.env.NODE_ENV === 'development';

function createMainWindow() {
  const win = new BrowserWindow({
    width: 420,
    height: 600,
    minWidth: 380,
    minHeight: 520,
    frame: false,
    transparent: false,
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: isDev
      ? path.join(__dirname, '../../public/icon.png')
      : path.join(process.resourcesPath, 'public', 'icon.png'),
  });

  if (isDev) {
    win.loadURL('http://localhost:5173');
    win.webContents.openDevTools();
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  return win;
}

function createTray() {
  const trayIcon = isDev
    ? path.join(__dirname, '../../public/icon.png')
    : path.join(process.resourcesPath, 'public', 'icon.png');

  // Fallback: if icon doesn't exist, use a default system icon
  let trayInstance: Tray;
  try {
    trayInstance = new Tray(trayIcon);
  } catch {
    trayInstance = new Tray(path.join(app.getAppPath(), 'public', 'icon.png'));
  }
  tray = trayInstance;
  tray.setToolTip('Pomodoro Timer - 番茄钟');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '开始番茄钟',
      click: () => {
        mainWindow?.webContents.send('tray-action', 'start-pomodoro');
      },
    },
    {
      label: '开始休息',
      click: () => {
        mainWindow?.webContents.send('tray-action', 'start-break');
      },
    },
    { type: 'separator' },
    {
      label: '暂停',
      click: () => {
        mainWindow?.webContents.send('tray-action', 'pause');
      },
    },
    {
      label: '继续',
      click: () => {
        mainWindow?.webContents.send('tray-action', 'resume');
      },
    },
    { type: 'separator' },
    {
      label: '重置',
      click: () => {
        mainWindow?.webContents.send('tray-action', 'reset');
      },
    },
    { type: 'separator' },
    {
      label: '显示窗口',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    {
      label: '退出',
      click: () => {
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    }
  });
}

function showNotification(title: string, body: string) {
  if (Notification.isSupported()) {
    const notif = new Notification({
      title,
      body,
      sound: 'default',
    });
    notif.show();
  }
}

// IPC Handlers
ipcMain.handle('get-app-path', () => app.getPath('userData'));

// Window control handlers
ipcMain.on('window-minimize', () => {
  mainWindow?.minimize();
});

ipcMain.on('window-maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});

ipcMain.on('window-close', () => {
  mainWindow?.close();
});

ipcMain.on('window-start-drag', () => {
  mainWindow?.startDragging();
});

app.whenReady().then(() => {
  mainWindow = createMainWindow();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  tray?.destroy();
});

export { mainWindow, showNotification };
