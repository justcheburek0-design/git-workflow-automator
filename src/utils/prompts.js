const inquirer = require('inquirer');
const config = require('../core/config');

/**
 * Prompt for commit type
 */
async function promptCommitType() {
  const types = await config.get('commit.types');
  
  const { type } = await inquirer.prompt([
    {
      type: 'list',
      name: 'type',
      message: 'Select commit type:',
      choices: types,
    },
  ]);

  return type;
}

/**
 * Prompt for commit scope
 */
async function promptCommitScope() {
  const scopes = await config.get('commit.scopes');
  const allowCustom = await config.get('commit.allowCustomScopes');

  if (scopes.length === 0 && !allowCustom) {
    return null;
  }

  const choices = [...scopes];
  if (allowCustom) {
    choices.push({ name: '(custom scope)', value: '__custom__' });
  }
  choices.push({ name: '(no scope)', value: null });

  const { scope } = await inquirer.prompt([
    {
      type: 'list',
      name: 'scope',
      message: 'Select scope:',
      choices,
    },
  ]);

  if (scope === '__custom__') {
    const { customScope } = await inquirer.prompt([
      {
        type: 'input',
        name: 'customScope',
        message: 'Enter custom scope:',
        validate: (input) => input.length > 0 || 'Scope cannot be empty',
      },
    ]);
    return customScope;
  }

  return scope;
}

/**
 * Prompt for commit subject
 */
async function promptCommitSubject() {
  const { subject } = await inquirer.prompt([
    {
      type: 'input',
      name: 'subject',
      message: 'Enter commit subject:',
      validate: (input) => {
        if (input.length < 3) {
          return 'Subject must be at least 3 characters';
        }
        if (input.length > 100) {
          return 'Subject must not exceed 100 characters';
        }
        if (input[0] === input[0].toUpperCase()) {
          return 'Subject must start with lowercase';
        }
        if (input.endsWith('.')) {
          return 'Subject must not end with period';
        }
        return true;
      },
    },
  ]);

  return subject;
}

/**
 * Prompt for breaking change
 */
async function promptBreakingChange(type) {
  const allowedTypes = await config.get('commit.allowBreakingChanges');
  
  if (!allowedTypes.includes(type)) {
    return { breaking: false, description: null };
  }

  const { breaking } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'breaking',
      message: 'Is this a breaking change?',
      default: false,
    },
  ]);

  if (!breaking) {
    return { breaking: false, description: null };
  }

  const { description } = await inquirer.prompt([
    {
      type: 'input',
      name: 'description',
      message: 'Describe the breaking change:',
      validate: (input) => input.length > 0 || 'Description required',
    },
  ]);

  return { breaking: true, description };
}

/**
 * Prompt for commit body
 */
async function promptCommitBody() {
  const { addBody } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'addBody',
      message: 'Add commit body?',
      default: false,
    },
  ]);

  if (!addBody) {
    return null;
  }

  const { body } = await inquirer.prompt([
    {
      type: 'editor',
      name: 'body',
      message: 'Enter commit body:',
    },
  ]);

  return body.trim() || null;
}

/**
 * Prompt for branch name
 */
async function promptBranchName() {
  const prefixes = await config.get('branch.prefixes');
  const separator = await config.get('branch.separator');
  const allowCustom = await config.get('branch.allowCustomPrefix');

  const choices = [...prefixes];
  if (allowCustom) {
    choices.push({ name: '(custom prefix)', value: '__custom__' });
  }

  const { prefix } = await inquirer.prompt([
    {
      type: 'list',
      name: 'prefix',
      message: 'Select branch prefix:',
      choices,
    },
  ]);

  let finalPrefix = prefix;

  if (prefix === '__custom__') {
    const { customPrefix } = await inquirer.prompt([
      {
        type: 'input',
        name: 'customPrefix',
        message: 'Enter custom prefix:',
        validate: (input) => input.length > 0 || 'Prefix cannot be empty',
      },
    ]);
    finalPrefix = customPrefix;
  }

  const { name } = await inquirer.prompt([
    {
      type: 'input',
      name: 'name',
      message: 'Enter branch name:',
      validate: (input) => {
        if (input.length === 0) {
          return 'Branch name cannot be empty';
        }
        if (!/^[a-z0-9-]+$/.test(input)) {
          return 'Branch name must contain only lowercase letters, numbers, and hyphens';
        }
        return true;
      },
    },
  ]);

  return `${finalPrefix}${separator}${name}`;
}

/**
 * Confirm action
 */
async function confirmAction(message, defaultValue = false) {
  const { confirmed } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirmed',
      message,
      default: defaultValue,
    },
  ]);

  return confirmed;
}

module.exports = {
  promptCommitType,
  promptCommitScope,
  promptCommitSubject,
  promptBreakingChange,
  promptCommitBody,
  promptBranchName,
  confirmAction,
};
