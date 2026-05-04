const parser = require('../core/parser');

/**
 * Validate commit type
 */
function validateType(type, validTypes) {
  if (!type) {
    return { valid: false, error: 'Commit type is required' };
  }

  if (!parser.isValidType(type, validTypes)) {
    return {
      valid: false,
      error: `Invalid commit type: ${type}`,
    };
  }

  return { valid: true };
}

/**
 * Validate commit scope
 */
function validateScope(scope) {
  if (!scope) {
    return { valid: true };
  }

  if (!/^[a-z0-9-]+$/.test(scope)) {
    return {
      valid: false,
      error: 'Scope must contain only lowercase letters, numbers, and hyphens',
    };
  }

  if (scope.length > 20) {
    return {
      valid: false,
      error: 'Scope must not exceed 20 characters',
    };
  }

  return { valid: true };
}

/**
 * Validate commit subject
 */
function validateSubject(subject) {
  if (!subject) {
    return { valid: false, error: 'Subject is required' };
  }

  if (subject.length < 3) {
    return {
      valid: false,
      error: 'Subject must be at least 3 characters long',
    };
  }

  if (subject.length > 100) {
    return {
      valid: false,
      error: 'Subject must not exceed 100 characters',
    };
  }

  if (subject[0] === subject[0].toUpperCase()) {
    return {
      valid: false,
      error: 'Subject must start with lowercase letter',
    };
  }

  if (subject.endsWith('.')) {
    return {
      valid: false,
      error: 'Subject must not end with period',
    };
  }

  return { valid: true };
}

/**
 * Validate branch name
 */
function validateBranchName(name) {
  if (!name) {
    return { valid: false, error: 'Branch name is required' };
  }

  if (!/^[a-z0-9/-]+$/.test(name)) {
    return {
      valid: false,
      error: 'Branch name must contain only lowercase letters, numbers, hyphens, and slashes',
    };
  }

  if (name.startsWith('/') || name.endsWith('/')) {
    return {
      valid: false,
      error: 'Branch name cannot start or end with slash',
    };
  }

  if (name.includes('//')) {
    return {
      valid: false,
      error: 'Branch name cannot contain consecutive slashes',
    };
  }

  if (name.length > 100) {
    return {
      valid: false,
      error: 'Branch name must not exceed 100 characters',
    };
  }

  return { valid: true };
}

/**
 * Validate file path
 */
function validateFilePath(path) {
  if (!path) {
    return { valid: false, error: 'File path is required' };
  }

  if (path.includes('..')) {
    return {
      valid: false,
      error: 'File path cannot contain parent directory references',
    };
  }

  return { valid: true };
}

/**
 * Validate tag name
 */
function validateTagName(name) {
  if (!name) {
    return { valid: false, error: 'Tag name is required' };
  }

  if (!/^v?\d+\.\d+\.\d+/.test(name)) {
    return {
      valid: false,
      error: 'Tag name must follow semantic versioning (e.g., v1.0.0 or 1.0.0)',
    };
  }

  return { valid: true };
}

module.exports = {
  validateType,
  validateScope,
  validateSubject,
  validateBranchName,
  validateFilePath,
  validateTagName,
};
