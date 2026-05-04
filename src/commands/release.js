const chalk = require('chalk');
const inquirer = require('inquirer');
const git = require('../core/git');
const parser = require('../core/parser');
const validators = require('../utils/validators');
const formatters = require('../utils/formatters');

/**
 * Release command handler - create releases with tags
 */
async function releaseCommand(options) {
  try {
    // Check if in git repository
    const isRepo = await git.isRepo();
    if (!isRepo) {
      console.error(formatters.error('Not a git repository'));
      process.exit(1);
    }

    console.log(formatters.header('Create Release'));

    // Check if working directory is clean
    const status = await git.getStatus();
    if (!status.isClean()) {
      console.error(formatters.error('Working directory is not clean'));
      console.log(chalk.gray('Commit or stash your changes before creating a release'));
      process.exit(1);
    }

    // Get current version
    const tags = await git.getTags();
    const currentVersion = getCurrentVersion(tags);
    
    console.log(formatters.info(`Current version: ${currentVersion || 'none'}`));

    // Determine next version
    let nextVersion = options.version;
    
    if (!nextVersion) {
      const versionType = await promptVersionType(currentVersion);
      nextVersion = calculateNextVersion(currentVersion, versionType);
    }

    // Validate version
    const validation = validators.validateTagName(nextVersion);
    if (!validation.valid) {
      console.error(formatters.error(validation.error));
      process.exit(1);
    }

    // Get commits since last tag
    const commits = await getCommitsSinceLastTag(tags);
    
    console.log(formatters.info(`Found ${commits.length} commits since last release`));

    // Show commit summary
    if (commits.length > 0) {
      console.log(formatters.subheader('Changes in this release:'));
      const grouped = parser.groupCommitsByType(commits);
      
      for (const [type, typeCommits] of Object.entries(grouped)) {
        console.log(chalk.cyan(`\n${type}:`));
        typeCommits.slice(0, 5).forEach(commit => {
          const scope = commit.scope ? `(${commit.scope})` : '';
          console.log(`  - ${scope} ${commit.subject}`);
        });
        if (typeCommits.length > 5) {
          console.log(chalk.gray(`  ... and ${typeCommits.length - 5} more`));
        }
      }
    }

    // Get release notes
    let releaseNotes = options.message;
    if (!releaseNotes) {
      const { notes } = await inquirer.prompt([
        {
          type: 'editor',
          name: 'notes',
          message: 'Enter release notes (optional):',
          default: generateDefaultReleaseNotes(commits),
        },
      ]);
      releaseNotes = notes.trim();
    }

    // Confirm release
    console.log(formatters.subheader('Release Summary:'));
    console.log(`Version: ${chalk.cyan(nextVersion)}`);
    console.log(`Commits: ${chalk.cyan(commits.length)}`);
    console.log(`Branch:  ${chalk.cyan(await git.getCurrentBranch())}`);

    const { confirmed } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirmed',
        message: 'Create this release?',
        default: true,
      },
    ]);

    if (!confirmed) {
      console.log(formatters.warning('Release cancelled'));
      process.exit(0);
    }

    // Create tag
    console.log(formatters.info('Creating tag...'));
    await git.createTag(nextVersion, releaseNotes || `Release ${nextVersion}`);

    console.log(formatters.success(`Release ${nextVersion} created!`));
    console.log(chalk.gray(`\nTag: ${nextVersion}`));
    
    if (releaseNotes) {
      console.log(chalk.gray(`Notes: ${releaseNotes.substring(0, 100)}...`));
    }

    // Suggest next steps
    console.log(formatters.subheader('Next Steps:'));
    console.log(chalk.white('1. Push tag: git push origin ' + nextVersion));
    console.log(chalk.white('2. Generate changelog: gwa changelog'));
    console.log(chalk.white('3. Create GitHub release (if applicable)'));

  } catch (error) {
    console.error(formatters.error(`Failed to create release: ${error.message}`));
    process.exit(1);
  }
}

/**
 * Get current version from tags
 */
function getCurrentVersion(tags) {
  if (tags.length === 0) {
    return null;
  }

  const versionTags = tags
    .filter(tag => /^v?\d+\.\d+\.\d+/.test(tag))
    .sort((a, b) => {
      const aMatch = a.match(/(\d+)\.(\d+)\.(\d+)/);
      const bMatch = b.match(/(\d+)\.(\d+)\.(\d+)/);
      
      if (!aMatch || !bMatch) return 0;
      
      const [, aMajor, aMinor, aPatch] = aMatch.map(Number);
      const [, bMajor, bMinor, bPatch] = bMatch.map(Number);
      
      if (aMajor !== bMajor) return bMajor - aMajor;
      if (aMinor !== bMinor) return bMinor - aMinor;
      return bPatch - aPatch;
    });

  return versionTags[0] || null;
}

/**
 * Prompt for version type
 */
async function promptVersionType(currentVersion) {
  const choices = [
    { name: 'Major (breaking changes)', value: 'major' },
    { name: 'Minor (new features)', value: 'minor' },
    { name: 'Patch (bug fixes)', value: 'patch' },
  ];

  if (!currentVersion) {
    choices.push({ name: 'Custom version', value: 'custom' });
  }

  const { type } = await inquirer.prompt([
    {
      type: 'list',
      name: 'type',
      message: 'Select version increment:',
      choices,
    },
  ]);

  if (type === 'custom') {
    const { version } = await inquirer.prompt([
      {
        type: 'input',
        name: 'version',
        message: 'Enter version (e.g., v1.0.0):',
        validate: (input) => {
          const validation = validators.validateTagName(input);
          return validation.valid || validation.error;
        },
      },
    ]);
    return version;
  }

  return type;
}

/**
 * Calculate next version
 */
function calculateNextVersion(currentVersion, type) {
  if (typeof type === 'string' && type.match(/^v?\d+\.\d+\.\d+/)) {
    return type;
  }

  if (!currentVersion) {
    return 'v1.0.0';
  }

  const match = currentVersion.match(/v?(\d+)\.(\d+)\.(\d+)/);
  if (!match) {
    return 'v1.0.0';
  }

  let [, major, minor, patch] = match.map(Number);

  switch (type) {
    case 'major':
      major++;
      minor = 0;
      patch = 0;
      break;
    case 'minor':
      minor++;
      patch = 0;
      break;
    case 'patch':
      patch++;
      break;
  }

  return `v${major}.${minor}.${patch}`;
}

/**
 * Get commits since last tag
 */
async function getCommitsSinceLastTag(tags) {
  const lastTag = getCurrentVersion(tags);
  
  if (!lastTag) {
    const log = await git.getLog();
    return log.all;
  }

  const log = await git.getCommitsBetween(lastTag, 'HEAD');
  return log.all;
}

/**
 * Generate default release notes
 */
function generateDefaultReleaseNotes(commits) {
  const grouped = parser.groupCommitsByType(commits);
  let notes = '';

  const typeLabels = {
    feat: '✨ Features',
    fix: '🐛 Bug Fixes',
    perf: '⚡ Performance',
    docs: '📝 Documentation',
    refactor: '♻️ Refactoring',
  };

  for (const [type, typeCommits] of Object.entries(grouped)) {
    const label = typeLabels[type] || type;
    notes += `\n## ${label}\n\n`;
    
    typeCommits.forEach(commit => {
      const scope = commit.scope ? `**${commit.scope}:** ` : '';
      notes += `- ${scope}${commit.subject}\n`;
    });
  }

  return notes.trim();
}

module.exports = releaseCommand;
