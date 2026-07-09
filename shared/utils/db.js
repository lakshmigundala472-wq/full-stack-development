/**
 * Database utilities for file-based JSON storage
 */

const fs = require('fs');
const path = require('path');

let dbCache = null;
let dbPath = null;

const setDbPath = (filePath) => {
  dbPath = filePath;
  dbCache = null; // Clear cache when path changes
};

const ensureDb = (initialData) => {
  if (!dbPath) {
    throw new Error('Database path not set. Call setDbPath() first.');
  }

  try {
    if (!fs.existsSync(dbPath)) {
      const dir = path.dirname(dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2));
    }
  } catch (error) {
    console.error('Error ensuring database:', error);
    throw error;
  }
};

const loadDb = () => {
  if (!dbPath) {
    throw new Error('Database path not set. Call setDbPath() first.');
  }

  try {
    if (!fs.existsSync(dbPath)) {
      throw new Error(`Database file not found at ${dbPath}`);
    }
    const data = fs.readFileSync(dbPath, 'utf8');
    dbCache = JSON.parse(data);
    return dbCache;
  } catch (error) {
    console.error('Error loading database:', error);
    throw error;
  }
};

const saveDb = (db) => {
  if (!dbPath) {
    throw new Error('Database path not set. Call setDbPath() first.');
  }

  try {
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
    dbCache = db;
  } catch (error) {
    console.error('Error saving database:', error);
    throw error;
  }
};

const getCachedDb = () => {
  if (dbCache === null) {
    return loadDb();
  }
  return dbCache;
};

const clearCache = () => {
  dbCache = null;
};

module.exports = {
  setDbPath,
  ensureDb,
  loadDb,
  saveDb,
  getCachedDb,
  clearCache
};
