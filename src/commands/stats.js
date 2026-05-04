const chalk = require('chalk');
const git = require('../core/git');
const parser = require('../core/parser');
const formatters = require('../utils/formatters');

/**
 * Stats command handler - show repository statistics
 */
async function statsCommand(options) {
  try {
    // Check if in git repository
    const isRepo = await git.isRepo();
    if (!isRepo) {
      console.error(formatters.error('Not a git repository'));
      process.exit(1);
    }

    console.log(formatters.header('Repository Statistics'));

    // Get all commits
    const log = await git.getLog();
    const commits = log.all;

    if (commits.length === 0) {
      console.log(formatters.warning('No commits found'));
      process.exit(0);
    }

    // Parse commits
    const parsed = commits
      .map(c => ({ ...c, parsed: parser.parseCommit(c.message) }))
      .filter(c => c.parsed);

    // Calculate statistics
    const stats = {
      total: commits.length,
      conventional: parsed.length,
      byType: {},
      byScope: {},
      byAuthor: {},
      breaking: 0,
    };

    // Group by type
    parsed.forEach(commit => {
      const { type, scope, breaking } = commit.parsed;
      
      stats.byType[type] = (stats.byType[type] || 0) + 1;
      
      if (scope) {
        stats.byScope[scope] = (stats.byScope[scope] || 0) + 1;
      }
      
      if (breaking) {
        stats.breaking++;
      }
    });

    // Group by author
    commits.forEach(commit => {
      stats.byAuthor[commit.author] = (stats.byAuthor[commit.author] || 0) + 1;
    });

    // Display statistics
    console.log(formatters.subheader('Overview'));
    console.log(`Total Commits: ${chalk.cyan(stats.total)}`);
    console.log(`Conventional Commits: ${chalk.cyan(stats.conventional)} (${((stats.conventional / stats.total) * 100).toFixed(1)}%)`);
    console.log(`Breaking Changes: ${chalk.red(stats.breaking)}`);

    // Commit types
    console.log(formatters.subheader('Commits by Type'));
    const sortedTypes = Object.entries(stats.byType)
      .sort((a, b) => b[1] - a[1])
      .slice(0, options.limit || 10);

    sortedTypes.forEach(([type, count]) => {
      const percentage = ((count / stats.conventional) * 100).toFixed(1);
      const bar = '█'.repeat(Math.ceil(percentage / 2));
      console.log(`${chalk.cyan(type.padEnd(12))} ${bar} ${count} (${percentage}%)`);
    });

    // Scopes
    if (Object.keys(stats.byScope).length > 0) {
      console.log(formatters.subheader('Commits by Scope'));
      const sortedScopes = Object.entries(stats.byScope)
        .sort((a, b) => b[1] - a[1])
        .slice(0, options.limit || 10);

      sortedScopes.forEach(([scope, count]) => {
        const percentage = ((count / stats.conventional) * 100).toFixed(1);
        console.log(`${chalk.cyan(scope.padEnd(12))} ${count} (${percentage}%)`);
      });
    }

    // Authors
    console.log(formatters.subheader('Commits by Author'));
    const sortedAuthors = Object.entries(stats.byAuthor)
      .sort((a, b) => b[1] - a[1])
      .slice(0, options.limit || 10);

    sortedAuthors.forEach(([author, count]) => {
      const percentage = ((count / stats.total) * 100).toFixed(1);
      console.log(`${chalk.cyan(author.padEnd(30))} ${count} (${percentage}%)`);
    });

    // Time range
    if (commits.length > 0) {
      const firstCommit = commits[commits.length - 1];
      const lastCommit = commits[0];
      
      console.log(formatters.subheader('Time Range'));
      console.log(`First Commit: ${chalk.gray(formatters.formatDate(firstCommit.date))}`);
      console.log(`Last Commit:  ${chalk.gray(formatters.formatDate(lastCommit.date))}`);
      
      const daysDiff = Math.ceil(
        (new Date(lastCommit.date) - new Date(firstCommit.date)) / (1000 * 60 * 60 * 24)
      );
      
      if (daysDiff > 0) {
        const commitsPerDay = (stats.total / daysDiff).toFixed(2);
        console.log(`Duration:     ${chalk.gray(`${daysDiff} days`)}`);
        console.log(`Avg/Day:      ${chalk.gray(commitsPerDay)}`);
      }
    }

  } catch (error) {
    console.error(formatters.error(`Failed to get statistics: ${error.message}`));
    process.exit(1);
  }
}

module.exports = statsCommand;
