const helpers = require('../../src/utils/helpers');

describe('Helpers', () => {
  describe('chunk', () => {
    test('should chunk array into smaller arrays', () => {
      const result = helpers.chunk([1, 2, 3, 4, 5], 2);
      expect(result).toEqual([[1, 2], [3, 4], [5]]);
    });

    test('should handle empty array', () => {
      const result = helpers.chunk([], 2);
      expect(result).toEqual([]);
    });
  });

  describe('groupBy', () => {
    test('should group by key', () => {
      const items = [
        { type: 'feat', name: 'a' },
        { type: 'fix', name: 'b' },
        { type: 'feat', name: 'c' },
      ];
      const result = helpers.groupBy(items, 'type');
      expect(result.feat).toHaveLength(2);
      expect(result.fix).toHaveLength(1);
    });

    test('should group by function', () => {
      const items = [1, 2, 3, 4, 5];
      const result = helpers.groupBy(items, n => n % 2 === 0 ? 'even' : 'odd');
      expect(result.even).toEqual([2, 4]);
      expect(result.odd).toEqual([1, 3, 5]);
    });
  });

  describe('unique', () => {
    test('should remove duplicates', () => {
      const result = helpers.unique([1, 2, 2, 3, 3, 3]);
      expect(result).toEqual([1, 2, 3]);
    });

    test('should remove duplicates by key', () => {
      const items = [
        { id: 1, name: 'a' },
        { id: 2, name: 'b' },
        { id: 1, name: 'c' },
      ];
      const result = helpers.unique(items, 'id');
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe(1);
      expect(result[1].id).toBe(2);
    });
  });

  describe('sortBy', () => {
    test('should sort by single key', () => {
      const items = [{ age: 30 }, { age: 20 }, { age: 25 }];
      const result = helpers.sortBy(items, 'age');
      expect(result[0].age).toBe(20);
      expect(result[2].age).toBe(30);
    });

    test('should sort by multiple keys', () => {
      const items = [
        { age: 30, name: 'b' },
        { age: 20, name: 'a' },
        { age: 30, name: 'a' },
      ];
      const result = helpers.sortBy(items, 'age', 'name');
      expect(result[0]).toEqual({ age: 20, name: 'a' });
      expect(result[1]).toEqual({ age: 30, name: 'a' });
      expect(result[2]).toEqual({ age: 30, name: 'b' });
    });
  });

  describe('deepClone', () => {
    test('should clone object', () => {
      const obj = { a: 1, b: { c: 2 } };
      const clone = helpers.deepClone(obj);
      expect(clone).toEqual(obj);
      expect(clone).not.toBe(obj);
      expect(clone.b).not.toBe(obj.b);
    });

    test('should clone array', () => {
      const arr = [1, [2, 3], { a: 4 }];
      const clone = helpers.deepClone(arr);
      expect(clone).toEqual(arr);
      expect(clone).not.toBe(arr);
      expect(clone[1]).not.toBe(arr[1]);
    });

    test('should clone date', () => {
      const date = new Date('2024-01-01');
      const clone = helpers.deepClone(date);
      expect(clone).toEqual(date);
      expect(clone).not.toBe(date);
    });
  });

  describe('deepMerge', () => {
    test('should merge objects', () => {
      const target = { a: 1, b: { c: 2 } };
      const source = { b: { d: 3 }, e: 4 };
      const result = helpers.deepMerge(target, source);
      expect(result).toEqual({ a: 1, b: { c: 2, d: 3 }, e: 4 });
    });

    test('should merge multiple sources', () => {
      const result = helpers.deepMerge(
        { a: 1 },
        { b: 2 },
        { c: 3 }
      );
      expect(result).toEqual({ a: 1, b: 2, c: 3 });
    });
  });

  describe('pick', () => {
    test('should pick properties', () => {
      const obj = { a: 1, b: 2, c: 3 };
      const result = helpers.pick(obj, ['a', 'c']);
      expect(result).toEqual({ a: 1, c: 3 });
    });
  });

  describe('omit', () => {
    test('should omit properties', () => {
      const obj = { a: 1, b: 2, c: 3 };
      const result = helpers.omit(obj, ['b']);
      expect(result).toEqual({ a: 1, c: 3 });
    });
  });

  describe('flatten', () => {
    test('should flatten nested array', () => {
      const result = helpers.flatten([1, [2, [3, [4]]]]);
      expect(result).toEqual([1, 2, 3, 4]);
    });

    test('should flatten with depth limit', () => {
      const result = helpers.flatten([1, [2, [3, [4]]]], 2);
      expect(result).toEqual([1, 2, 3, [4]]);
    });
  });

  describe('range', () => {
    test('should create range', () => {
      const result = helpers.range(0, 5);
      expect(result).toEqual([0, 1, 2, 3, 4]);
    });

    test('should create range with step', () => {
      const result = helpers.range(0, 10, 2);
      expect(result).toEqual([0, 2, 4, 6, 8]);
    });
  });

  describe('capitalize', () => {
    test('should capitalize first letter', () => {
      expect(helpers.capitalize('hello')).toBe('Hello');
      expect(helpers.capitalize('HELLO')).toBe('HELLO');
    });
  });

  describe('camelCase', () => {
    test('should convert to camelCase', () => {
      expect(helpers.camelCase('hello-world')).toBe('helloWorld');
      expect(helpers.camelCase('hello_world')).toBe('helloWorld');
      expect(helpers.camelCase('hello world')).toBe('helloWorld');
    });
  });

  describe('kebabCase', () => {
    test('should convert to kebab-case', () => {
      expect(helpers.kebabCase('helloWorld')).toBe('hello-world');
      expect(helpers.kebabCase('hello_world')).toBe('hello-world');
      expect(helpers.kebabCase('hello world')).toBe('hello-world');
    });
  });

  describe('snakeCase', () => {
    test('should convert to snake_case', () => {
      expect(helpers.snakeCase('helloWorld')).toBe('hello_world');
      expect(helpers.snakeCase('hello-world')).toBe('hello_world');
      expect(helpers.snakeCase('hello world')).toBe('hello_world');
    });
  });

  describe('sleep', () => {
    test('should sleep for specified time', async () => {
      const start = Date.now();
      await helpers.sleep(100);
      const elapsed = Date.now() - start;
      expect(elapsed).toBeGreaterThanOrEqual(90);
    });
  });

  describe('retry', () => {
    test('should retry on failure', async () => {
      let attempts = 0;
      const fn = async () => {
        attempts++;
        if (attempts < 3) {
          throw new Error('Failed');
        }
        return 'success';
      };

      const result = await helpers.retry(fn, { retries: 3, delay: 10 });
      expect(result).toBe('success');
      expect(attempts).toBe(3);
    });

    test('should throw after max retries', async () => {
      const fn = async () => {
        throw new Error('Always fails');
      };

      await expect(
        helpers.retry(fn, { retries: 2, delay: 10 })
      ).rejects.toThrow('Always fails');
    });
  });
});
