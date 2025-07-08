// Unit test example to verify Jest is working with TypeScript

describe('Example Unit Tests', () => {
  it('should run basic arithmetic test', () => {
    const sum = (a: number, b: number): number => a + b;
    expect(sum(2, 3)).toBe(5);
  });

  it('should handle string operations', () => {
    const greeting = (name: string): string => `Hello, ${name}!`;
    expect(greeting('World')).toBe('Hello, World!');
  });

  it('should work with arrays', () => {
    const numbers: number[] = [1, 2, 3, 4, 5];
    const doubled = numbers.map((n) => n * 2);
    expect(doubled).toEqual([2, 4, 6, 8, 10]);
  });

  it('should handle async operations', async () => {
    const asyncFunction = async (): Promise<string> => {
      return new Promise((resolve) => {
        setTimeout(() => resolve('async result'), 10);
      });
    };

    const result = await asyncFunction();
    expect(result).toBe('async result');
  });
});
