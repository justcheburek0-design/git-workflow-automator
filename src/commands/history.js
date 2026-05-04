const chalk = require('chalk');
const git = require('../core/git');
const parser = require('../core/parser');
const formatters = require('../utils/formatters');

/**
 * History command handler - show commit history with filtering
 */
async function historyCommand(options) {
  try {
    // Check if in git repository
    const isRepo = await git.isRepo();
    if (!isRepo) {
      console.error(formatters.error('Not a git repository'));
      process.exit(1);
    }

    console.log(formatters.header('Commit History'));

    // Get commits
    const log = await git.getLog({
      from: options.from,
      to: options.to || 'HEAD',
    });

    let commits = log.all;

    // Filter by type
    if (options.type) {
      commits = commits.filter(commit => {
        const parsed = parser.parseCommit(commit.message);
        return parsed && parsed.type === options.type;
      });
    }

    // Filter by scope
    if (options.scope) {
      commits = commits.filter(commit => {
        const parsed = parser.parseCommit(commit.message);
        return parsed && parsed.scope === options.scope;
      });
    }

    // Filter breaking changes
    if (options.breaking) {
      commits = commits.filter(commit => parser.isBreakingChange(commit));
    }

    // Limit results
    const limit = options.limit || 20;
    commits = commits.slice(0, limit);

    if (commits.length === 0) {
      console.log(formatters.warning('No commits found'));
      process.exit(0);
    }

    // Display commits
    commits.forEach((commit, index) => {
      const parsed = parser.parseCommit(commit.message);
      
      if (parsed) {
        console.log(formatters.formatCommitDisplay(parsed));
      } else {
        console.log(chalk.gray(commit.message));
      }
      
      console.log(chalk.gray(`  ${commit.hash.substring(0, 7)} - ${commit.author} - ${formatters.formatDate(commit.date)}`));
      
      if (index < commits.length - 1) {
        console.log('');
      }
    });

    console.log(chalk.gray(`\nShowing ${commits.length} of ${log.all.length} commits`));

  } catch (error) {
    console.error(formatters.error(`Failed to get history: ${error.message}`));
    process.exit(1);
  }
}

module.exports = historyCommand;
