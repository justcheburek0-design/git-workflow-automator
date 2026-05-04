const chalk = require('chalk');
const git = require('../core/git');
const parser = require('../core/parser');
const config = require('../core/config');
const prompts = require('../utils/prompts');
const formatters = require('../utils/formatters');
const validators = require('../utils/validators');

/**
 * Commit command handler
 */
async function commitCommand(options) {
  try {
    // Check if in git repository
    const isRepo = await git.isRepo();
    if (!isRepo) {
      console.error(formatters.error('Not a git repository'));
      process.exit(1);
    }

    // Check if there are changes to commit
    const status = await git.getStatus();
    if (status.isClean()) {
      console.log(formatters.warning('No changes to commit'));
      process.exit(0);
    }

    console.log(formatters.header('Smart Commit'));

    // Get commit type
    let type = options.type;
    if (!type) {
      type = await prompts.promptCommitType();
    } else {
      const types = await config.get('commit.types');
      const validation = validators.validateType(type, types);
      if (!validation.valid) {
        console.error(formatters.error(validation.error));
        process.exit(1);
      }
    }

    // Get commit scope
    let scope = options.scope;
    if (!scope && !options.message) {
      scope = await prompts.promptCommitScope();
    }
    if (scope) {
      const validation = validators.validateScope(scope);
      if (!validation.valid) {
        console.error(formatters.error(validation.error));
        process.exit(1);
      }
    }

    // Get commit subject
    let subject = options.message;
    if (!subject) {
      subject = await prompts.promptCommitSubject();
    } else {
      const validation = validators.validateSubject(subject);
      if (!validation.valid) {
        console.error(formatters.error(validation.error));
        process.exit(1);
      }
    }

    // Check for breaking change
    let breaking = options.breaking || false;
    let breakingDescription = null;
    if (!options.message) {
      const breakingResult = await prompts.promptBreakingChange(type);
      breaking = breakingResult.breaking;
      breakingDescription = breakingResult.description;
    }

    // Get commit body
    let body = null;
    if (!options.message) {
      body = await prompts.promptCommitBody();
    }

    // Format commit message
    const commitMessage = parser.formatCommit({
      type,
      scope,
      subject,
      breaking,
      body,
      footer: breakingDescription,
    });

    // Display commit preview
    console.log(formatters.subheader('Commit Preview:'));
    console.log(formatters.formatCommitDisplay({ type, scope, subject, breaking }));
    if (body) {
      console.log(chalk.gray(`\n${body}`));
    }
    if (breakingDescription) {
      console.log(chalk.red(`\nBREAKING CHANGE: ${breakingDescription}`));
    }

    // Confirm commit
    const confirmed = await prompts.confirmAction('Create this commit?', true);
    if (!confirmed) {
      console.log(formatters.warning('Commit cancelled'));
      process.exit(0);
    }

    // Stage all changes
    console.log(formatters.info('Staging changes...'));
    await git.add('.');

    // Create commit
    console.log(formatters.info('Creating commit...'));
    await git.commit(commitMessage, { noVerify: options.noVerify });

    console.log(formatters.success('Commit created successfully!'));
    console.log(chalk.gray(`\n${commitMessage.split('\n')[0]}`));

  } catch (error) {
    console.error(formatters.error(`Failed to create commit: ${error.message}`));
    process.exit(1);
  }
}

module.exports = commitCommand;
