const chalk = require('chalk');
const git = require('../core/git');
const parser = require('../core/parser');
const formatters = require('../utils/formatters');

/**
 * Validate command handler - validate commit messages
 */
async function validateCommand(options) {
  try {
    // Check if in git repository
    const isRepo = await git.isRepo();
    if (!isRepo) {
      console.error(formatters.error('Not a git repository'));
      process.exit(1);
    }

    console.log(formatters.header('Validate Commits'));

    // Get commits to validate
    const log = await git.getLog({
      from: options.from,
      to: options.to || 'HEAD',
    });

    const commits = log.all.slice(0, options.limit || 50);

    if (commits.length === 0) {
      console.log(formatters.warning('No commits found'));
      process.exit(0);
    }

    console.log(formatters.info(`Validating ${commits.length} commits...\n`));

    // Validate each commit
    const results = {
      valid: 0,
      invalid: 0,
      errors: [],
    };

    commits.forEach((commit, index) => {
      const validation = parser.validateCommitMessage(commit.message);
      
      if (validation.valid) {
        results.valid++;
        if (options.verbose) {
          console.log(formatters.success(`${commit.hash.substring(0, 7)} - ${commit.message.split('\n')[0]}`));
        }
      } else {
        results.invalid++;
        results.errors.push({
          hash: commit.hash.substring(0, 7),
          message: commit.message.split('\n')[0],
          error: validation.error,
        });
        
        console.log(formatters.error(`${commit.hash.substring(0, 7)} - ${commit.message.split('\n')[0]}`));
        console.log(chalk.gray(`  └─ ${validation.error}\n`));
      }
    });

    // Summary
    console.log(formatters.subheader('Validation Summary'));
    console.log(`Total:   ${chalk.cyan(commits.length)}`);
    console.log(`Valid:   ${chalk.green(results.valid)} (${((results.valid / commits.length) * 100).toFixed(1)}%)`);
    console.log(`Invalid: ${chalk.red(results.invalid)} (${((results.invalid / commits.length) * 100).toFixed(1)}%)`);

    // Exit with error if any invalid commits found
    if (results.invalid > 0 && options.strict) {
      console.log(formatters.error('\nValidation failed in strict mode'));
      process.exit(1);
    }

    if (results.invalid === 0) {
      console.log(formatters.success('\n✓ All commits are valid!'));
    }

  } catch (error) {
    console.error(formatters.error(`Validation failed: ${error.message}`));
    process.exit(1);
  }
}

module.exports = validateCommand;
