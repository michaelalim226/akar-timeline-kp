const storage = require('./lib/storage');
const buildApp = require('./lib/app');

const app = buildApp(storage);
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`Akar KP server berjalan di http://${HOST}:${PORT}`);
  console.log(`Mode penyimpanan: ${storage.mode === 'github' ? 'GitHub (commit ke repo)' : 'file lokal'}`);
});