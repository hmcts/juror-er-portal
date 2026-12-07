#!/usr/bin/env node
import './instrumentation';

import * as fs from 'fs';
import * as https from 'https';
import * as path from 'path';

import { padEnd } from 'lodash';

import { app } from './app';
import { Logger } from './modules/logger';

const pkg = require('../../package.json');

let httpsServer: https.Server | null = null;

// used by shutdownCheck in readinessChecks
app.locals.shutdown = false;

// TODO: set the right port for your application
const port: number = parseInt(process.env.PORT || '3000', 10);

console.info('\n\n');
console.info('################################');
console.info('##    Juror-ER-Portal v' + padEnd(pkg.version, 7, ' ') + '##');
console.info('################################');
console.info('\n\n');

console.info('app name: ' + pkg.name);
console.info('app version: ' + pkg.version);
console.info('node version: ' + process.version);

if (app.locals.ENV === 'development') {
  const sslDirectory = path.join(__dirname, 'resources', 'localhost-ssl');
  const sslOptions = {
    cert: fs.readFileSync(path.join(sslDirectory, 'localhost.crt')),
    key: fs.readFileSync(path.join(sslDirectory, 'localhost.key')),
  };
  httpsServer = https.createServer(sslOptions, app);
  httpsServer.listen(port, () => {
    Logger.instance.info(`Application started: https://localhost:${port}`);
  });
} else {
  app.listen(port, () => {
    Logger.instance.info(`Application started: http://localhost:${port}`);
  });
}

function gracefulShutdownHandler(signal: string) {
  Logger.instance.info(`⚠️ Caught ${signal}, gracefully shutting down. Setting readiness to DOWN`);
  // stop the server from accepting new connections
  app.locals.shutdown = true;

  setTimeout(() => {
    Logger.instance.info('Shutting down application');
    // Close server if it's running
    httpsServer?.close(() => {
      Logger.instance.info('HTTPS server closed');
    });
  }, 4000);
}

process.on('SIGINT', gracefulShutdownHandler);
process.on('SIGTERM', gracefulShutdownHandler);
