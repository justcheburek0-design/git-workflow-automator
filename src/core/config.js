const { cosmiconfig } = require('cosmiconfig');
const path = require('path');
const fs = require('fs').promises;

const DEFAULT_CONFIG = {
  commit: {
    types: [
      { value: 'feat', name: 'feat:     A new feature' },
      { value: 'fix', name: 'fix:      A bug fix' },
      { value: 'docs', name: 'docs:     Documentation only changes' },
      { value: 'style', name: 'style:    Code style changes (formatting, etc)' },
      { value: 'refactor', name: 'refactor: Code refactoring' },
      { value: 'perf', name: 'perf:     Performance improvements' },
      { value: 'test', name: 'test:     Adding or updating tests' },
      { value: 'build', name: 'build:    Build system or dependencies' },
      { value: 'ci', name: 'ci:       CI configuration changes' },
      { value: 'chore', name: 'chore:    Other changes' },
      { value: 'revert', name: 'revert:   Revert a previous commit' },
    ],
    scopes: [],
    allowCustomScopes: true,
    allowBreakingChanges: ['feat', 'fix'],
  },
  branch: {
    prefixes: ['feature', 'bugfix', 'hotfix', 'release', 'chore'],
    separator: '/',
    allowCustomPrefix: true,
  },
  changelog: {
    output: 'CHANGELOG.md',
    types: {
      feat: 'Features',
      fix: 'Bug Fixes',
      perf: 'Performance Improvements',
      revert: 'Reverts',
      docs: 'Documentation',
      style: 'Styles',
      refactor: 'Code Refactoring',
      test: 'Tests',
      build: 'Build System',
      ci: 'Continuous Integration',
      chore: 'Chores',
    },
    includeTypes: ['feat', 'fix', 'perf', 'revert'],
  },
};

class ConfigManager {
  constructor() {
    this.explorer = cosmiconfig('gwa');
    this.config = null;
  }

  /**
   * Load configuration from file or use defaults
   */
  async load() {
    if (this.config) {
      return this.config;
    }

    try {
      const result = await this.explorer.search();
      this.config = result ? { ...DEFAULT_CONFIG, ...result.config } : DEFAULT_CONFIG;
    } catch (error) {
      this.config = DEFAULT_CONFIG;
    }

    return this.config;
  }

  /**
   * Get configuration value by path
   */
  async get(path) {
    const config = await this.load();
    return path.split('.').reduce((obj, key) => obj?.[key], config);
  }

  /**
   * Create default config file
   */
  async init(force = false) {
    const configPath = path.join(process.cwd(), '.gwarc.json');
    
    try {
      await fs.access(configPath);
      if (!force) {
        throw new Error('Config file already exists. Use --force to overwrite.');
      }
    } catch (error) {
      // File doesn't exist, proceed
    }

    await fs.writeFile(
      configPath,
      JSON.stringify(DEFAULT_CONFIG, null, 2),
      'utf8'
    );

    return configPath;
  }

  /**
   * Get default configuration
   */
  getDefaults() {
    return DEFAULT_CONFIG;
  }

  /**
   * Reset cached configuration
   */
  reset() {
    this.config = null;
  }
}

module.exports = new ConfigManager();
module.exports.ConfigManager = ConfigManager;
module.exports.DEFAULT_CONFIG = DEFAULT_CONFIG;
