const chalk = require('chalk');

/**
 * Format success message
 */
function success(message) {
  return chalk.green(`✓ ${message}`);
}

/**
 * Format error message
 */
function error(message) {
  return chalk.red(`✗ ${message}`);
}

/**
 * Format warning message
 */
function warning(message) {
  return chalk.yellow(`⚠ ${message}`);
}

/**
 * Format info message
 */
function info(message) {
  return chalk.blue(`ℹ ${message}`);
}

/**
 * Format header
 */
function header(message) {
  return chalk.bold.cyan(`\n${message}\n${'='.repeat(message.length)}\n`);
}

/**
 * Format subheader
 */
function subheader(message) {
  return chalk.bold(`\n${message}\n`);
}

/**
 * Format commit message for display
 */
function formatCommitDisplay(commit) {
  const { type, scope, subject, breaking } = commit;
  
  let display = chalk.cyan(type);
  
  if (scope) {
    display += chalk.gray(`(${scope})`);
  }
  
  if (breaking) {
    display += chalk.red('!');
  }
  
  display += chalk.white(`: ${subject}`);
  
  return display;
}

/**
 * Format branch name for display
 */
function formatBranchDisplay(branch, isCurrent = false) {
  if (isCurrent) {
    return chalk.green(`* ${branch}`);
  }
  return chalk.white(`  ${branch}`);
}

/**
 * Format file status
 */
function formatFileStatus(status, file) {
  const statusColors = {
    M: chalk.yellow,
    A: chalk.green,
    D: chalk.red,
    R: chalk.blue,
    '?': chalk.gray,
  };

  const colorFn = statusColors[status] || chalk.white;
  return `${colorFn(status)} ${file}`;
}

/**
 * Format changelog section
 */
function formatChangelogSection(title, commits) {
  if (commits.length === 0) {
    return '';
  }

  let output = `\n### ${title}\n\n`;
  
  commits.forEach(commit => {
    const scope = commit.scope ? `**${commit.scope}:** ` : '';
    output += `- ${scope}${commit.subject}`;
    
    if (commit.breaking) {
      output += ' ⚠️ BREAKING CHANGE';
    }
    
    output += ` (${commit.hash.substring(0, 7)})\n`;
  });

  return output;
}

/**
 * Format date
 */
function formatDate(date) {
  return new Date(date).toISOString().split('T')[0];
}

/**
 * Truncate string
 */
function truncate(str, maxLength = 50) {
  if (str.length <= maxLength) {
    return str;
  }
  return str.substring(0, maxLength - 3) + '...';
}

/**
 * Pluralize word
 */
function pluralize(word, count) {
  return count === 1 ? word : `${word}s`;
}

module.exports = {
  success,
  error,
  warning,
  info,
  header,
  subheader,
  formatCommitDisplay,
  formatBranchDisplay,
  formatFileStatus,
  formatChangelogSection,
  formatDate,
  truncate,
  pluralize,
};
