/**
 * Logger utility for structured logging
 */

const fs = require('fs');
const path = require('path');

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
};

const LOG_COLORS = {
  error: '\x1b[31m',    // Red
  warn: '\x1b[33m',     // Yellow
  info: '\x1b[36m',     // Cyan
  debug: '\x1b[35m'     // Magenta
};

const RESET_COLOR = '\x1b[0m';

class Logger {
  constructor(options = {}) {
    this.level = LOG_LEVELS[process.env.LOG_LEVEL || options.level || 'info'];
    this.logDir = options.logDir || path.join(process.cwd(), 'logs');
    this.enableConsole = options.enableConsole !== false;
    this.enableFile = options.enableFile !== false;

    if (this.enableFile && !fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  log(level, message, data = {}) {
    if (LOG_LEVELS[level] > this.level) {
      return;
    }

    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level: level.toUpperCase(),
      message,
      ...(Object.keys(data).length > 0 && { data })
    };

    if (this.enableConsole) {
      this.logToConsole(level, logEntry);
    }

    if (this.enableFile) {
      this.logToFile(level, logEntry);
    }
  }

  logToConsole(level, logEntry) {
    const color = LOG_COLORS[level];
    const { timestamp, level: logLevel, message, data } = logEntry;
    const dataStr = Object.keys(data || {}).length > 0 
      ? ` ${JSON.stringify(data)}` 
      : '';
    
    console.log(
      `${color}[${timestamp}] ${logLevel}: ${message}${dataStr}${RESET_COLOR}`
    );
  }

  logToFile(level, logEntry) {
    const logFile = path.join(
      this.logDir,
      `${level}-${new Date().toISOString().split('T')[0]}.log`
    );

    const line = `${JSON.stringify(logEntry)}\n`;
    fs.appendFileSync(logFile, line, { encoding: 'utf8' });
  }

  error(message, data) {
    this.log('error', message, data);
  }

  warn(message, data) {
    this.log('warn', message, data);
  }

  info(message, data) {
    this.log('info', message, data);
  }

  debug(message, data) {
    this.log('debug', message, data);
  }
}

module.exports = Logger;
