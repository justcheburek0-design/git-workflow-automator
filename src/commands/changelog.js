const chalk = require('chalk');
const fs = require('fs').promises;
const path = require('path');
const git = require('../core/git');
const parser = require('../core/parser');
const config = require('../core/config');
const formatters = require('../utils/formatters');

/**
 * Changelog command handler
 */
async function changelogCommand(options) {
  try {
    // Check if in git repository
    const isRepo = await git.isRepo();
    if (!isRepo) {
      console.error(formatters.error('Not a git repository'));
      process.exit(1);
    }

    console.log(formatters.header('Generate Changelog'));

    // Get commits
    const commits = await getCommits(options.from, options.to);
    
    if (commits.length === 0) {
      console.log(formatters.warning('No commits found'));
      process.exit(0);
    }

    console.log(formatters.info(`Found ${commits.length} ${formatters.pluralize('commit', commits.length)}`));

    // Parse and group commits
    const grouped = parser.groupCommitsByType(commits);

    // Generate changelog content
    const changelog = await generateChangelog(grouped, options);

    // Write to file
    const outputPath = path.resolve(process.cwd(), options.output);
    
    if (options.unreleased) {
      // Prepend to existing changelog
      await prependChangelog(outputPath, changelog);
    } else {
      // Write new changelog
      await fs.writeFile(outputPath, changelog, 'utf8');
    }

    console.log(formatters.success(`Changelog written to ${options.output}`));
    console.log(chalk.gray(`\nPreview:\n${changelog.substring(0, 500)}...`));

  } catch (error) {
    console.error(formatters.error(`Failed to generate changelog: ${error.message}`));
    process.exit(1);
  }
}

/**
 * Get commits between refs
 */
async function getCommits(from, to) {
  if (from) {
    const log = await git.getCommitsBetween(from, to);
    return log.all;
  }

  // Get all commits if no from ref
  const log = await git.getLog({ to });
  return log.all;
}

/**
 * Generate changelog content
 */
async function generateChangelog(grouped, options) {
  const changelogConfig = await config.get('changelog');
  const includeTypes = changelogConfig.includeTypes;
  const typeLabels = changelogConfig.types;

  let content = '';

  // Header
  const version = options.unreleased ? 'Unreleased' : await getNextVersion();
  const date = formatters.formatDate(new Date());
  
  content += `# Changelog\n\n`;
  content += `## [${version}] - ${date}\n`;

  // Breaking changes section
  const breakingChanges = getAllBreakingChanges(grouped);
  if (breakingChanges.length > 0) {
    content += formatters.formatChangelogSection('⚠️ BREAKING CHANGES', breakingChanges);
  }

  // Group by type
  for (const type of includeTypes) {
    if (grouped[type] && grouped[type].length > 0) {
      const label = typeLabels[type] || type;
      content += formatters.formatChangelogSection(label, grouped[type]);
    }
  }

  // Other types (not in includeTypes)
  const otherTypes = Object.keys(grouped).filter(t => !includeTypes.includes(t));
  if (otherTypes.length > 0) {
    for (const type of otherTypes) {
      const label = typeLabels[type] || type;
      content += formatters.formatChangelogSection(label, grouped[type]);
    }
  }

  return content;
}

/**
 * Get all breaking changes from grouped commits
 */
function getAllBreakingChanges(grouped) {
  const breaking = [];
  
  for (const type in grouped) {
    const commits = grouped[type].filter(c => c.breaking);
    breaking.push(...commits);
  }

  return breaking;
}

/**
 * Get next version number
 */
async function getNextVersion() {
  try {
    const tags = await git.getTags();
    
    if (tags.length === 0) {
      return '1.0.0';
    }

    // Get latest tag
    const latestTag = tags[tags.length - 1];
    const match = latestTag.match(/v?(\d+)\.(\d+)\.(\d+)/);
    
    if (!match) {
      return '1.0.0';
    }

    const [, major, minor, patch] = match;
    
    // Increment patch version
    return `${major}.${minor}.${parseInt(patch) + 1}`;
  } catch (error) {
    return '1.0.0';
  }
}

/**
 * Prepend changelog to existing file
 */
async function prependChangelog(filePath, newContent) {
  let existingContent = '';
  
  try {
    existingContent = await fs.readFile(filePath, 'utf8');
  } catch (error) {
    // File doesn't exist, create new
  }

  // Remove duplicate header if exists
  if (existingContent.startsWith('# Changelog')) {
    existingContent = existingContent.replace(/^# Changelog\n\n/, '');
  }

  const combined = newContent + '\n' + existingContent;
  await fs.writeFile(filePath, combined, 'utf8');
}

module.exports = changelogCommand;
