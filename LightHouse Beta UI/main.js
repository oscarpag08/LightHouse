const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  // Crea la finestra del browser.
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    title: "LightHouse Enterprise Suite",
    icon: path.join(__dirname, 'icon.ico'), // Se hai un'icona
    backgroundColor: '#050508',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
    // Nasconde la barra dei menu standard di Windows per un look più premium
    autoHideMenuBar: true,
  });

  // Carica la pagina iniziale (Splash Screen)
  mainWindow.loadFile('splash.html');

  // Massimizza la finestra all'avvio
  mainWindow.maximize();
}

// Questo metodo verrà chiamato quando Electron ha finito
// l'inizializzazione ed è pronto a creare finestre.
app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Chiudi quando tutte le finestre sono chiuse, tranne su macOS.
app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});
