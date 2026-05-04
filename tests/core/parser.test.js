const parser = require('../../src/core/parser');

describe('Parser', () => {
  describe('parseCommit', () => {
    test('should parse valid conventional commit', () => {
      const result = parser.parseCommit('feat(auth): add login functionality');
      
      expect(result).toEqual({
        type: 'feat',
        scope: 'auth',
        breaking: false,
        subject: 'add login functionality',
        raw: 'feat(auth): add login functionality',
      });
    });

    test('should parse commit without scope', () => {
      const result = parser.parseCommit('fix: resolve bug');
      
      expect(result).toEqual({
        type: 'fix',
        scope: null,
        breaking: false,
        subject: 'resolve bug',
        raw: 'fix: resolve bug',
      });
    });

    test('should parse breaking change with !', () => {
      const result = parser.parseCommit('feat!: breaking change');
      
      expect(result).toEqual({
        type: 'feat',
        scope: null,
        breaking: true,
        subject: 'breaking change',
        raw: 'feat!: breaking change',
      });
    });

    test('should parse breaking change with scope', () => {
      const result = parser.parseCommit('feat(api)!: breaking change');
      
      expect(result).toEqual({
        type: 'feat',
        scope: 'api',
        breaking: true,
        subject: 'breaking change',
        raw: 'feat(api)!: breaking change',
      });
    });

    test('should return null for invalid format', () => {
      const result = parser.parseCommit('invalid commit message');
      expect(result).toBeNull();
    });

    test('should return null for empty message', () => {
      const result = parser.parseCommit('');
      expect(result).toBeNull();
    });
  });

  describe('formatCommit', () => {
    test('should format basic commit', () => {
      const result = parser.formatCommit({
        type: 'feat',
        subject: 'add feature',
      });
      
      expect(result).toBe('feat: add feature');
    });

    test('should format commit with scope', () => {
      const result = parser.formatCommit({
        type: 'fix',
        scope: 'auth',
        subject: 'fix bug',
      });
      
      expect(result).toBe('fix(auth): fix bug');
    });

    test('should format breaking change', () => {
      const result = parser.formatCommit({
        type: 'feat',
        subject: 'breaking change',
        breaking: true,
      });
      
      expect(result).toBe('feat!: breaking change');
    });

    test('should format commit with body', () => {
      const result = parser.formatCommit({
        type: 'feat',
        subject: 'add feature',
        body: 'This is the body',
      });
      
      expect(result).toBe('feat: add feature\n\nThis is the body');
    });

    test('should format commit with breaking change footer', () => {
      const result = parser.formatCommit({
        type: 'feat',
        subject: 'breaking change',
        breaking: true,
        footer: 'API changed',
      });
      
      expect(result).toBe('feat!: breaking change\n\nBREAKING CHANGE: API changed');
    });
  });

  describe('validateCommitMessage', () => {
    test('should validate correct commit', () => {
      const result = parser.validateCommitMessage('feat: add feature');
      expect(result.valid).toBe(true);
    });

    test('should reject invalid format', () => {
      const result = parser.validateCommitMessage('invalid message');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Invalid commit format');
    });

    test('should reject short subject', () => {
      const result = parser.validateCommitMessage('feat: ab');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('at least 3 characters');
    });

    test('should reject long subject', () => {
      const longSubject = 'a'.repeat(101);
      const result = parser.validateCommitMessage(`feat: ${longSubject}`);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('must not exceed 100 characters');
    });

    test('should reject uppercase start', () => {
      const result = parser.validateCommitMessage('feat: Add feature');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('lowercase');
    });

    test('should reject period at end', () => {
      const result = parser.validateCommitMessage('feat: add feature.');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('must not end with period');
    });
  });

  describe('groupCommitsByType', () => {
    test('should group commits by type', () => {
      const commits = [
        { message: 'feat: feature 1', hash: 'abc123', date: '2024-01-01', author: 'John' },
        { message: 'fix: bug fix', hash: 'def456', date: '2024-01-02', author: 'Jane' },
        { message: 'feat: feature 2', hash: 'ghi789', date: '2024-01-03', author: 'John' },
      ];

      const result = parser.groupCommitsByType(commits);

      expect(result.feat).toHaveLength(2);
      expect(result.fix).toHaveLength(1);
      expect(result.feat[0].subject).toBe('feature 1');
      expect(result.fix[0].subject).toBe('bug fix');
    });

    test('should skip invalid commits', () => {
      const commits = [
        { message: 'feat: valid', hash: 'abc123', date: '2024-01-01', author: 'John' },
        { message: 'invalid message', hash: 'def456', date: '2024-01-02', author: 'Jane' },
      ];

      const result = parser.groupCommitsByType(commits);

      expect(result.feat).toHaveLength(1);
      expect(Object.keys(result)).toHaveLength(1);
    });
  });

  describe('isBreakingChange', () => {
    test('should detect breaking change with !', () => {
      const commit = { message: 'feat!: breaking' };
      expect(parser.isBreakingChange(commit)).toBe(true);
    });

    test('should detect non-breaking change', () => {
      const commit = { message: 'feat: normal' };
      expect(parser.isBreakingChange(commit)).toBe(false);
    });
  });

  describe('extractScope', () => {
    test('should extract scope', () => {
      const result = parser.extractScope('feat(auth): add login');
      expect(result).toBe('auth');
    });

    test('should return null for no scope', () => {
      const result = parser.extractScope('feat: add feature');
      expect(result).toBeNull();
    });
  });
});
