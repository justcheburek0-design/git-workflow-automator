/**
 * Parse conventional commit message
 */
function parseCommit(message) {
  // Pattern: type(scope): subject
  // Optional: BREAKING CHANGE in body
  const pattern = /^(\w+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/;
  const match = message.match(pattern);

  if (!match) {
    return null;
  }

  const [, type, scope, breaking, subject] = match;

  return {
    type,
    scope: scope || null,
    breaking: breaking === '!' || message.includes('BREAKING CHANGE'),
    subject,
    raw: message,
  };
}

/**
 * Format conventional commit message
 */
function formatCommit(options) {
  const { type, scope, subject, breaking, body, footer } = options;

  let message = type;

  if (scope) {
    message += `(${scope})`;
  }

  if (breaking) {
    message += '!';
  }

  message += `: ${subject}`;

  if (body) {
    message += `\n\n${body}`;
  }

  if (breaking && footer) {
    message += `\n\nBREAKING CHANGE: ${footer}`;
  } else if (footer) {
    message += `\n\n${footer}`;
  }

  return message;
}

/**
 * Validate commit type
 */
function isValidType(type, validTypes) {
  return validTypes.some(t => t.value === type);
}

/**
 * Extract commits by type
 */
function groupCommitsByType(commits) {
  const grouped = {};

  commits.forEach(commit => {
    const parsed = parseCommit(commit.message);
    if (!parsed) return;

    const { type } = parsed;
    if (!grouped[type]) {
      grouped[type] = [];
    }

    grouped[type].push({
      ...parsed,
      hash: commit.hash,
      date: commit.date,
      author: commit.author,
    });
  });

  return grouped;
}

/**
 * Check if commit is breaking change
 */
function isBreakingChange(commit) {
  const parsed = parseCommit(commit.message);
  return parsed ? parsed.breaking : false;
}

/**
 * Extract scope from commit
 */
function extractScope(message) {
  const parsed = parseCommit(message);
  return parsed ? parsed.scope : null;
}

/**
 * Validate commit message format
 */
function validateCommitMessage(message) {
  const parsed = parseCommit(message);
  
  if (!parsed) {
    return {
      valid: false,
      error: 'Invalid commit format. Expected: type(scope): subject',
    };
  }

  if (parsed.subject.length < 3) {
    return {
      valid: false,
      error: 'Subject must be at least 3 characters long',
    };
  }

  if (parsed.subject.length > 100) {
    return {
      valid: false,
      error: 'Subject must not exceed 100 characters',
    };
  }

  if (parsed.subject[0] === parsed.subject[0].toUpperCase()) {
    return {
      valid: false,
      error: 'Subject must start with lowercase letter',
    };
  }

  if (parsed.subject.endsWith('.')) {
    return {
      valid: false,
      error: 'Subject must not end with period',
    };
  }

  return { valid: true };
}

module.exports = {
  parseCommit,
  formatCommit,
  isValidType,
  groupCommitsByType,
  isBreakingChange,
  extractScope,
  validateCommitMessage,
};
