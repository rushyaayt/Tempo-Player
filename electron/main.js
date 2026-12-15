const { app, BrowserWindow, dialog, ipcMain, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const isDev = !app.isPackaged;
let mainWindow;

function dbPath() {
  return path.join(app.getPath('userData'), 'tempo-library.json');
}

function readDb() {
  try {
    return JSON.parse(fs.readFileSync(dbPath(), 'utf8'));
  } catch {
    return { tracks: [], folders: [], playlists: [], liked: [], history: [], settings: {}, queue: [], currentTrackId: null, position: 0 };
  }
}

function writeDb(db) {
  fs.mkdirSync(path.dirname(dbPath()), { recursive: true });
  fs.writeFileSync(dbPath(), JSON.stringify(db, null, 2), 'utf8');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 980,
    minHeight: 640,
    backgroundColor: '#0b0b0c',
    titleBarStyle: 'hiddenInset',
    frame: process.platform === 'darwin',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  if (isDev) {
    mainWindow.loadURL('http://127.0.0.1:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

const musicExtensions = new Set(['.mp3', '.flac', '.wav', '.aac', '.m4a', '.ogg', '.opus', '.wma']);

function fileUrl(filePath) {
  return `file:///${filePath.replace(/\\/g, '/').replace(/^\/+/, '')}`;
}

async function readTrack(filePath) {
  const existing = readDb();
  const found = existing.tracks.find((track) => track.path === filePath);
  if (found && fs.existsSync(filePath)) return found;

  let metadata = null;
  try {
    const musicMetadata = await import('music-metadata');
    metadata = await musicMetadata.parseFile(filePath);
  } catch (error) {
    metadata = null;
  }

  const base = path.basename(filePath, path.extname(filePath));
  const common = metadata?.common || {};
  const format = metadata?.format || {};
  let artwork = null;
  if (common.picture?.[0]?.data) {
    const picture = common.picture[0];
    artwork = `data:${picture.format || 'image/jpeg'};base64,${picture.data.toString('base64')}`;
  }

  return {
    id: found?.id || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    path: filePath,
    fileUrl: fileUrl(filePath),
    title: common.title || base,
    artist: common.artist || 'Unknown Artist',
    album: common.album || 'Unknown Album',
    genre: common.genre?.[0] || 'Unknown',
    year: common.year || null,
    trackNo: common.track?.no || null,
    duration: format.duration || 0,
    artwork,
    addedAt: found?.addedAt || Date.now(),
    playCount: found?.playCount || 0,
  };
}

async function scanPaths(paths) {
  const files = [];
  for (const root of paths) {
    const stat = await fs.promises.stat(root).catch(() => null);
    if (!stat) continue;
    if (stat.isFile()) {
      if (musicExtensions.has(path.extname(root).toLowerCase())) files.push(root);
    } else if (stat.isDirectory()) {
      const visit = async (directory) => {
        const entries = await fs.promises.readdir(directory, { withFileTypes: true }).catch(() => []);
        for (const entry of entries) {
          const fullPath = path.join(directory, entry.name);
          if (entry.isDirectory()) await visit(fullPath);
          else if (musicExtensions.has(path.extname(entry.name).toLowerCase())) files.push(fullPath);
        }
      };
      await visit(root);
    }
  }
  return files;
}

ipcMain.handle('tempo:get-state', () => readDb());

ipcMain.handle('tempo:save-state', (_event, state) => {
  writeDb(state);
  return true;
});

ipcMain.handle('tempo:select-files', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Import music files',
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Music', extensions: ['mp3', 'flac', 'wav', 'aac', 'm4a', 'ogg', 'opus', 'wma'] }],
  });
  if (result.canceled) return [];
  return result.filePaths;
});

ipcMain.handle('tempo:select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Add music folder',
    properties: ['openDirectory'],
  });
  if (result.canceled) return null;
  return result.filePaths[0];
});

ipcMain.handle('tempo:import-paths', async (_event, roots) => {
  const db = readDb();
  const files = await scanPaths(Array.isArray(roots) ? roots : [roots]);
  const existingPaths = new Set(db.tracks.map((track) => track.path));
  const imported = [];
  for (const filePath of files) {
    if (!existingPaths.has(filePath)) {
      const track = await readTrack(filePath);
      db.tracks.push(track);
      existingPaths.add(filePath);
      imported.push(track);
    }
  }
  const uniqueFolders = [...new Set([...(db.folders || []), ...((Array.isArray(roots) ? roots : [roots]).filter((root) => fs.existsSync(root) && fs.statSync(root).isDirectory()))])];
  db.folders = uniqueFolders;
  db.tracks = db.tracks.filter((track) => fs.existsSync(track.path));
  writeDb(db);
  return { tracks: db.tracks, imported: imported.length, folders: db.folders };
});

ipcMain.handle('tempo:remove-missing', () => {
  const db = readDb();
  db.tracks = db.tracks.filter((track) => fs.existsSync(track.path));
  writeDb(db);
  return db;
});

ipcMain.handle('tempo:open-path', (_event, filePath) => shell.showItemInFolder(filePath));

ipcMain.handle('tempo:backup', async () => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Backup Tempo library',
    defaultPath: 'tempo-library-backup.json',
    filters: [{ name: 'Tempo Backup', extensions: ['json'] }],
  });
  if (result.canceled) return false;
  fs.copyFileSync(dbPath(), result.filePath);
  return true;
});

ipcMain.handle('tempo:restore', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Restore Tempo library',
    properties: ['openFile'],
    filters: [{ name: 'Tempo Backup', extensions: ['json'] }],
  });
  if (result.canceled) return null;
  const state = JSON.parse(fs.readFileSync(result.filePaths[0], 'utf8'));
  writeDb(state);
  return state;
});
