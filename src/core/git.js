const simpleGit = require('simple-git');
const path = require('path');

class GitWrapper {
  constructor(baseDir = process.cwd()) {
    this.git = simpleGit(baseDir);
    this.baseDir = baseDir;
  }

  /**
   * Check if current directory is a git repository
   */
  async isRepo() {
    try {
      await this.git.revparse(['--git-dir']);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get current repository status
   */
  async getStatus() {
    return await this.git.status();
  }

  /**
   * Get current branch name
   */
  async getCurrentBranch() {
    const status = await this.git.status();
    return status.current;
  }

  /**
   * Get all branches
   */
  async getBranches() {
    const result = await this.git.branch();
    return {
      all: result.all,
      current: result.current,
      branches: result.branches,
    };
  }

  /**
   * Create new branch
   */
  async createBranch(name, checkout = true) {
    if (checkout) {
      await this.git.checkoutLocalBranch(name);
    } else {
      await this.git.branch([name]);
    }
  }

  /**
   * Switch to branch
   */
  async switchBranch(name) {
    await this.git.checkout(name);
  }

  /**
   * Delete branch
   */
  async deleteBranch(name, force = false) {
    const flag = force ? '-D' : '-d';
    await this.git.branch([flag, name]);
  }

  /**
   * Stage files
   */
  async add(files = '.') {
    await this.git.add(files);
  }

  /**
   * Create commit
   */
  async commit(message, options = {}) {
    const commitOptions = [];
    
    if (options.noVerify) {
      commitOptions.push('--no-verify');
    }
    
    if (options.amend) {
      commitOptions.push('--amend');
    }
    
    return await this.git.commit(message, commitOptions);
  }

  /**
   * Get commit log
   */
  async getLog(options = {}) {
    const logOptions = {
      from: options.from,
      to: options.to || 'HEAD',
      format: {
        hash: '%H',
        date: '%ai',
        message: '%s',
        body: '%b',
        author: '%an',
      },
    };
    
    return await this.git.log(logOptions);
  }

  /**
   * Get tags
   */
  async getTags() {
    const result = await this.git.tags();
    return result.all;
  }

  /**
   * Create tag
   */
  async createTag(name, message) {
    if (message) {
      await this.git.tag(['-a', name, '-m', message]);
    } else {
      await this.git.tag([name]);
    }
  }

  /**
   * Get commits between two refs
   */
  async getCommitsBetween(from, to = 'HEAD') {
    const range = from ? `${from}..${to}` : to;
    return await this.git.log([range]);
  }

  /**
   * Check if working directory is clean
   */
  async isClean() {
    const status = await this.getStatus();
    return status.isClean();
  }

  /**
   * Get remote URL
   */
  async getRemoteUrl(remote = 'origin') {
    try {
      const remotes = await this.git.getRemotes(true);
      const remoteObj = remotes.find(r => r.name === remote);
      return remoteObj ? remoteObj.refs.fetch : null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Get repository root directory
   */
  async getRoot() {
    const root = await this.git.revparse(['--show-toplevel']);
    return root.trim();
  }
}

module.exports = new GitWrapper();
module.exports.GitWrapper = GitWrapper;
