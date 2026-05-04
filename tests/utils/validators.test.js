const validators = require('../../src/utils/validators');
const { DEFAULT_CONFIG } = require('../../src/core/config');

describe('Validators', () => {
  describe('validateType', () => {
    const validTypes = DEFAULT_CONFIG.commit.types;

    test('should validate correct type', () => {
      const result = validators.validateType('feat', validTypes);
      expect(result.valid).toBe(true);
    });

    test('should reject invalid type', () => {
      const result = validators.validateType('invalid', validTypes);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Invalid commit type');
    });

    test('should reject empty type', () => {
      const result = validators.validateType('', validTypes);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });

    test('should reject null type', () => {
      const result = validators.validateType(null, validTypes);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });
  });

  describe('validateScope', () => {
    test('should validate correct scope', () => {
      const result = validators.validateScope('auth');
      expect(result.valid).toBe(true);
    });

    test('should allow null scope', () => {
      const result = validators.validateScope(null);
      expect(result.valid).toBe(true);
    });

    test('should allow empty scope', () => {
      const result = validators.validateScope('');
      expect(result.valid).toBe(true);
    });

    test('should reject uppercase scope', () => {
      const result = validators.validateScope('Auth');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('lowercase');
    });

    test('should reject scope with spaces', () => {
      const result = validators.validateScope('auth module');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('lowercase letters, numbers, and hyphens');
    });

    test('should reject long scope', () => {
      const result = validators.validateScope('a'.repeat(21));
      expect(result.valid).toBe(false);
      expect(result.error).toContain('must not exceed 20 characters');
    });

    test('should allow scope with hyphens', () => {
      const result = validators.validateScope('auth-module');
      expect(result.valid).toBe(true);
    });

    test('should allow scope with numbers', () => {
      const result = validators.validateScope('auth2');
      expect(result.valid).toBe(true);
    });
  });

  describe('validateSubject', () => {
    test('should validate correct subject', () => {
      const result = validators.validateSubject('add login feature');
      expect(result.valid).toBe(true);
    });

    test('should reject empty subject', () => {
      const result = validators.validateSubject('');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });

    test('should reject short subject', () => {
      const result = validators.validateSubject('ab');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('at least 3 characters');
    });

    test('should reject long subject', () => {
      const result = validators.validateSubject('a'.repeat(101));
      expect(result.valid).toBe(false);
      expect(result.error).toContain('must not exceed 100 characters');
    });

    test('should reject uppercase start', () => {
      const result = validators.validateSubject('Add feature');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('lowercase');
    });

    test('should reject period at end', () => {
      const result = validators.validateSubject('add feature.');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('must not end with period');
    });
  });

  describe('validateBranchName', () => {
    test('should validate correct branch name', () => {
      const result = validators.validateBranchName('feature/add-login');
      expect(result.valid).toBe(true);
    });

    test('should reject empty name', () => {
      const result = validators.validateBranchName('');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });

    test('should reject uppercase', () => {
      const result = validators.validateBranchName('Feature/login');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('lowercase');
    });

    test('should reject spaces', () => {
      const result = validators.validateBranchName('feature/add login');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('lowercase letters, numbers, hyphens, and slashes');
    });

    test('should reject leading slash', () => {
      const result = validators.validateBranchName('/feature/login');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('cannot start or end with slash');
    });

    test('should reject trailing slash', () => {
      const result = validators.validateBranchName('feature/login/');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('cannot start or end with slash');
    });

    test('should reject consecutive slashes', () => {
      const result = validators.validateBranchName('feature//login');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('consecutive slashes');
    });

    test('should reject long name', () => {
      const result = validators.validateBranchName('a'.repeat(101));
      expect(result.valid).toBe(false);
      expect(result.error).toContain('must not exceed 100 characters');
    });
  });

  describe('validateFilePath', () => {
    test('should validate correct path', () => {
      const result = validators.validateFilePath('src/index.js');
      expect(result.valid).toBe(true);
    });

    test('should reject empty path', () => {
      const result = validators.validateFilePath('');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });

    test('should reject parent directory reference', () => {
      const result = validators.validateFilePath('../etc/passwd');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('parent directory');
    });
  });

  describe('validateTagName', () => {
    test('should validate semantic version', () => {
      const result = validators.validateTagName('v1.0.0');
      expect(result.valid).toBe(true);
    });

    test('should validate version without v prefix', () => {
      const result = validators.validateTagName('1.0.0');
      expect(result.valid).toBe(true);
    });

    test('should reject invalid format', () => {
      const result = validators.validateTagName('release-1');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('semantic versioning');
    });

    test('should reject empty tag', () => {
      const result = validators.validateTagName('');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });
  });
});
