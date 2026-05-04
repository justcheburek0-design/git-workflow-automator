const fs = require('fs').promises;
const path = require('path');

/**
 * Check if file exists
 */
async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Read JSON file
 */
async function readJSON(filePath) {
  const content = await fs.readFile(filePath, 'utf8');
  return JSON.parse(content);
}

/**
 * Write JSON file
 */
async function writeJSON(filePath, data) {
  const content = JSON.stringify(data, null, 2);
  await fs.writeFile(filePath, content, 'utf8');
}

/**
 * Ensure directory exists
 */
async function ensureDir(dirPath) {
  try {
    await fs.mkdir(dirPath, { recursive: true });
  } catch (error) {
    if (error.code !== 'EEXIST') {
      throw error;
    }
  }
}

/**
 * Read file lines
 */
async function readLines(filePath) {
  const content = await fs.readFile(filePath, 'utf8');
  return content.split('\n');
}

/**
 * Write file lines
 */
async function writeLines(filePath, lines) {
  const content = lines.join('\n');
  await fs.writeFile(filePath, content, 'utf8');
}

/**
 * Get file size in bytes
 */
async function getFileSize(filePath) {
  const stats = await fs.stat(filePath);
  return stats.size;
}

/**
 * Copy file
 */
async function copyFile(source, destination) {
  await fs.copyFile(source, destination);
}

/**
 * Move file
 */
async function moveFile(source, destination) {
  await fs.rename(source, destination);
}

/**
 * Delete file
 */
async function deleteFile(filePath) {
  await fs.unlink(filePath);
}

/**
 * List directory contents
 */
async function listDir(dirPath) {
  return await fs.readdir(dirPath);
}

/**
 * Get file modification time
 */
async function getModifiedTime(filePath) {
  const stats = await fs.stat(filePath);
  return stats.mtime;
}

/**
 * Check if path is directory
 */
async function isDirectory(dirPath) {
  try {
    const stats = await fs.stat(dirPath);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Find files matching pattern
 */
async function findFiles(dirPath, pattern) {
  const files = [];
  const entries = await fs.readdir(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      const subFiles = await findFiles(fullPath, pattern);
      files.push(...subFiles);
    } else if (pattern.test(entry.name)) {
      files.push(fullPath);
    }
  }

  return files;
}

module.exports = {
  fileExists,
  readJSON,
  writeJSON,
  ensureDir,
  readLines,
  writeLines,
  getFileSize,
  copyFile,
  moveFile,
  deleteFile,
  listDir,
  getModifiedTime,
  isDirectory,
  findFiles,
};
