const formatters = require('../../src/utils/formatters');

describe('Formatters', () => {
  describe('success', () => {
    test('should format success message', () => {
      const result = formatters.success('Operation completed');
      expect(result).toContain('✓');
      expect(result).toContain('Operation completed');
    });
  });

  describe('error', () => {
    test('should format error message', () => {
      const result = formatters.error('Operation failed');
      expect(result).toContain('✗');
      expect(result).toContain('Operation failed');
    });
  });

  describe('warning', () => {
    test('should format warning message', () => {
      const result = formatters.warning('Be careful');
      expect(result).toContain('⚠');
      expect(result).toContain('Be careful');
    });
  });

  describe('info', () => {
    test('should format info message', () => {
      const result = formatters.info('Information');
      expect(result).toContain('ℹ');
      expect(result).toContain('Information');
    });
  });

  describe('formatCommitDisplay', () => {
    test('should format basic commit', () => {
      const commit = {
        type: 'feat',
        subject: 'add feature',
        breaking: false,
      };
      const result = formatters.formatCommitDisplay(commit);
      expect(result).toContain('feat');
      expect(result).toContain('add feature');
    });

    test('should format commit with scope', () => {
      const commit = {
        type: 'fix',
        scope: 'auth',
        subject: 'fix bug',
        breaking: false,
      };
      const result = formatters.formatCommitDisplay(commit);
      expect(result).toContain('fix');
      expect(result).toContain('(auth)');
      expect(result).toContain('fix bug');
    });

    test('should format breaking change', () => {
      const commit = {
        type: 'feat',
        subject: 'breaking change',
        breaking: true,
      };
      const result = formatters.formatCommitDisplay(commit);
      expect(result).toContain('!');
    });
  });

  describe('formatBranchDisplay', () => {
    test('should format non-current branch', () => {
      const result = formatters.formatBranchDisplay('feature/test', false);
      expect(result).toContain('feature/test');
      expect(result).not.toContain('*');
    });

    test('should format current branch', () => {
      const result = formatters.formatBranchDisplay('main', true);
      expect(result).toContain('main');
      expect(result).toContain('*');
    });
  });

  describe('formatChangelogSection', () => {
    test('should format section with commits', () => {
      const commits = [
        { subject: 'add feature', hash: 'abc123', breaking: false },
        { subject: 'fix bug', scope: 'auth', hash: 'def456', breaking: false },
      ];
      const result = formatters.formatChangelogSection('Features', commits);
      expect(result).toContain('### Features');
      expect(result).toContain('add feature');
      expect(result).toContain('**auth:** fix bug');
      expect(result).toContain('(abc123)');
    });

    test('should return empty for no commits', () => {
      const result = formatters.formatChangelogSection('Features', []);
      expect(result).toBe('');
    });

    test('should mark breaking changes', () => {
      const commits = [
        { subject: 'breaking change', hash: 'abc123', breaking: true },
      ];
      const result = formatters.formatChangelogSection('Features', commits);
      expect(result).toContain('⚠️ BREAKING CHANGE');
    });
  });

  describe('formatDate', () => {
    test('should format date', () => {
      const result = formatters.formatDate('2024-01-15T10:30:00Z');
      expect(result).toBe('2024-01-15');
    });
  });

  describe('truncate', () => {
    test('should not truncate short string', () => {
      const result = formatters.truncate('short', 50);
      expect(result).toBe('short');
    });

    test('should truncate long string', () => {
      const result = formatters.truncate('a'.repeat(100), 50);
      expect(result).toHaveLength(50);
      expect(result).toContain('...');
    });
  });

  describe('pluralize', () => {
    test('should return singular for 1', () => {
      const result = formatters.pluralize('commit', 1);
      expect(result).toBe('commit');
    });

    test('should return plural for 0', () => {
      const result = formatters.pluralize('commit', 0);
      expect(result).toBe('commits');
    });

    test('should return plural for multiple', () => {
      const result = formatters.pluralize('commit', 5);
      expect(result).toBe('commits');
    });
  });
});
