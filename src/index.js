#!/usr/bin/env node

'use strict';

const { program } = require('commander');
const chalk = require('chalk');
const packageJson = require('../package.json');

// Commands
const commitCommand = require('./commands/commit');
const branchCommand = require('./commands/branch');
const changelogCommand = require('./commands/changelog');
const initCommand = require('./commands/init');
const historyCommand = require('./commands/history');
const statsCommand = require('./commands/stats');
const releaseCommand = require('./commands/release');
const validateCommand = require('./commands/validate');

program
  .name('gwa')
  .description('Git Workflow Automator - Smart CLI for git operations')
  .version(packageJson.version);

// Commit command
program
  .command('commit')
  .alias('c')
  .description('Create a smart conventional commit')
  .option('-t, --type <type>', 'Commit type (feat, fix, docs, etc.)')
  .option('-s, --scope <scope>', 'Commit scope')
  .option('-m, --message <message>', 'Commit message')
  .option('-b, --breaking', 'Mark as breaking change')
  .option('--no-verify', 'Skip git hooks')
  .action(commitCommand);

// Branch command
program
  .command('branch')
  .alias('b')
  .description('Smart branch management')
  .option('-c, --create', 'Create new branch')
  .option('-d, --delete <name>', 'Delete branch')
  .option('-l, --list', 'List branches')
  .option('-s, --switch <name>', 'Switch to branch')
  .action(branchCommand);

// Changelog command
program
  .command('changelog')
  .alias('cl')
  .description('Generate changelog from conventional commits')
  .option('-o, --output <file>', 'Output file', 'CHANGELOG.md')
  .option('-f, --from <tag>', 'Start from tag/commit')
  .option('-t, --to <tag>', 'End at tag/commit', 'HEAD')
  .option('--unreleased', 'Include unreleased changes')
  .action(changelogCommand);

// Init command
program
  .command('init')
  .description('Initialize GWA in current repository')
  .option('-f, --force', 'Overwrite existing config')
  .action(initCommand);

// History command
program
  .command('history')
  .alias('h')
  .description('Show commit history with filtering')
  .option('-t, --type <type>', 'Filter by commit type')
  .option('-s, --scope <scope>', 'Filter by scope')
  .option('-b, --breaking', 'Show only breaking changes')
  .option('-l, --limit <number>', 'Limit number of commits', parseInt)
  .option('-f, --from <ref>', 'Start from ref')
  .option('--to <ref>', 'End at ref')
  .action(historyCommand);

// Stats command
program
  .command('stats')
  .description('Show repository statistics')
  .option('-l, --limit <number>', 'Limit results per category', parseInt)
  .action(statsCommand);

// Release command
program
  .command('release')
  .alias('r')
  .description('Create a new release with tag')
  .option('-v, --version <version>', 'Version number (e.g., v1.0.0)')
  .option('-m, --message <message>', 'Release notes')
  .action(releaseCommand);

// Validate command
program
  .command('validate')
  .alias('v')
  .description('Validate commit messages')
  .option('-f, --from <ref>', 'Start from ref')
  .option('--to <ref>', 'End at ref')
  .option('-l, --limit <number>', 'Limit number of commits', parseInt)
  .option('--strict', 'Exit with error if any invalid commits')
  .option('--verbose', 'Show all commits')
  .action(validateCommand);

// Status command
program
  .command('status')
  .alias('s')
  .description('Show git status with enhancements')
  .action(async () => {
    const git = require('./core/git');
    try {
      const status = await git.getStatus();
      console.log(chalk.bold.blue('\n📊 Repository Status\n'));
      
      if (status.current) {
        console.log(chalk.green(`Branch: ${status.current}`));
      }
      
      if (status.modified.length > 0) {
        console.log(chalk.yellow(`\nModified: ${status.modified.length} files`));
        status.modified.forEach(f => console.log(`  ${chalk.yellow('M')} ${f}`));
      }
      
      if (status.created.length > 0) {
        console.log(chalk.green(`\nNew: ${status.created.length} files`));
        status.created.forEach(f => console.log(`  ${chalk.green('A')} ${f}`));
      }
      
      if (status.deleted.length > 0) {
        console.log(chalk.red(`\nDeleted: ${status.deleted.length} files`));
        status.deleted.forEach(f => console.log(`  ${chalk.red('D')} ${f}`));
      }
      
      if (status.isClean()) {
        console.log(chalk.green('\n✓ Working tree clean'));
      }
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
