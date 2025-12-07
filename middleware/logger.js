const fs = require('fs/promises');
const path = require('path');

const logFile = path.join(__dirname, '../server.log');

const logger = async (req, res, next) => {
  const start = Date.now();
  const { method, url } = req;

  res.on('finish', async () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    const logMessage = `${new Date().toISOString()} | ${method} ${url} | ${status} | ${duration}ms\n`;

    try {
      await fs.appendFile(logFile, logMessage);
    } catch (err) {
      console.error('Failed to write to log file:', err);
    }
  });

  next();
};

module.exports = logger;
