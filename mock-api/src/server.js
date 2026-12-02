const http = require('http');
const os = require('os');
const config = require('./config');
const { createApp } = require('./app');

function localAddresses() {
  return Object.values(os.networkInterfaces())
    .flat()
    .filter((item) => item.family === 'IPv4' && !item.internal)
    .map((item) => item.address);
}

const server = http.createServer();

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${config.port} is already in use. Set PORT to another number.`);
  } else {
    console.error(error.message);
  }
  process.exit(1);
});

// The app is created only after the port is free, so a second copy cannot
// delete the photos of one that is already running.
server.listen(config.port, config.host, () => {
  server.on('request', createApp());

  console.log(`Mock API running on http://localhost:${config.port}`);
  console.log(`Android emulator: http://10.0.2.2:${config.port}`);
  if (config.host === '0.0.0.0') {
    for (const address of localAddresses()) {
      console.log(`Phone on the same network: http://${address}:${config.port}`);
    }
  }
  console.log(
    `Access token: ${config.accessTokenSeconds}s, refresh token: ${config.refreshTokenSeconds}s`,
  );
});
