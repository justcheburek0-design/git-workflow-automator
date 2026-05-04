const chalk = require('chalk');
const git = require('../core/git');
const prompts = require('../utils/prompts');
const formatters = require('../utils/formatters');
const validators = require('../utils/validators');

/**
 * Branch command handler
 */
async function branchCommand(options) {
  try {
    // Check if in git repository
    const isRepo = await git.isRepo();
    if (!isRepo) {
      console.error(formatters.error('Not a git repository'));
      process.exit(1);
    }

    // List branches
    if (options.list || (!options.create && !options.delete && !options.switch)) {
      await listBranches();
      return;
    }

    // Create branch
    if (options.create) {
      await createBranch();
      return;
    }

    // Delete branch
    if (options.delete) {
      await deleteBranch(options.delete);
      return;
    }

    // Switch branch
    if (options.switch) {
      await switchBranch(options.switch);
      return;
    }

  } catch (error) {
    console.error(formatters.error(`Branch operation failed: ${error.message}`));
    process.exit(1);
  }
}

/**
 * List all branches
 */
async function listBranches() {
  console.log(formatters.header('Branches'));

  const branches = await git.getBranches();
  
  branches.all.forEach(branch => {
    const isCurrent = branch === branches.current;
    console.log(formatters.formatBranchDisplay(branch, isCurrent));
  });

  console.log(chalk.gray(`\nTotal: ${branches.all.length} ${formatters.pluralize('branch', branches.all.length)}`));
}

/**
 * Create new branch
 */
async function createBranch() {
  console.log(formatters.header('Create Branch'));

  const branchName = await prompts.promptBranchName();

  const validation = validators.validateBranchName(branchName);
  if (!validation.valid) {
    console.error(formatters.error(validation.error));
    process.exit(1);
  }

  // Check if branch already exists
  const branches = await git.getBranches();
  if (branches.all.includes(branchName)) {
    console.error(formatters.error(`Branch '${branchName}' already exists`));
    process.exit(1);
  }

  // Confirm creation
  const confirmed = await prompts.confirmAction(
    `Create and checkout branch '${branchName}'?`,
    true
  );

  if (!confirmed) {
    console.log(formatters.warning('Branch creation cancelled'));
    process.exit(0);
  }

  // Create and checkout branch
  await git.createBranch(branchName, true);

  console.log(formatters.success(`Created and switched to branch '${branchName}'`));
}

/**
 * Delete branch
 */
async function deleteBranch(branchName) {
  console.log(formatters.header('Delete Branch'));

  const validation = validators.validateBranchName(branchName);
  if (!validation.valid) {
    console.error(formatters.error(validation.error));
    process.exit(1);
  }

  // Check if branch exists
  const branches = await git.getBranches();
  if (!branches.all.includes(branchName)) {
    console.error(formatters.error(`Branch '${branchName}' does not exist`));
    process.exit(1);
  }

  // Check if trying to delete current branch
  if (branchName === branches.current) {
    console.error(formatters.error('Cannot delete current branch'));
    process.exit(1);
  }

  // Confirm deletion
  const confirmed = await prompts.confirmAction(
    `Delete branch '${branchName}'? This cannot be undone.`,
    false
  );

  if (!confirmed) {
    console.log(formatters.warning('Branch deletion cancelled'));
    process.exit(0);
  }

  // Delete branch
  try {
    await git.deleteBranch(branchName, false);
    console.log(formatters.success(`Deleted branch '${branchName}'`));
  } catch (error) {
    // Try force delete if normal delete fails
    const forceConfirmed = await prompts.confirmAction(
      'Branch has unmerged changes. Force delete?',
      false
    );

    if (!forceConfirmed) {
      console.log(formatters.warning('Branch deletion cancelled'));
      process.exit(0);
    }

    await git.deleteBranch(branchName, true);
    console.log(formatters.success(`Force deleted branch '${branchName}'`));
  }
}

/**
 * Switch to branch
 */
async function switchBranch(branchName) {
  console.log(formatters.header('Switch Branch'));

  // Check if branch exists
  const branches = await git.getBranches();
  if (!branches.all.includes(branchName)) {
    console.error(formatters.error(`Branch '${branchName}' does not exist`));
    process.exit(1);
  }

  // Check if already on branch
  if (branchName === branches.current) {
    console.log(formatters.info(`Already on branch '${branchName}'`));
    process.exit(0);
  }

  // Check for uncommitted changes
  const status = await git.getStatus();
  if (!status.isClean()) {
    console.log(formatters.warning('You have uncommitted changes'));
    const confirmed = await prompts.confirmAction(
      'Switch branch anyway? (changes will be carried over)',
      false
    );

    if (!confirmed) {
      console.log(formatters.warning('Branch switch cancelled'));
      process.exit(0);
    }
  }

  // Switch branch
  await git.switchBranch(branchName);

  console.log(formatters.success(`Switched to branch '${branchName}'`));
}

module.exports = branchCommand;
