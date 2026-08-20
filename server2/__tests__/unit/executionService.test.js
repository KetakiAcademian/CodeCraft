import { describe, it, expect, vi } from 'vitest';
import { executeCode } from '../../services/executionService.js';

describe('Multi-Language Code Execution Unit Tests', () => {
  it('should format and send native JavaScript code to execution service', async () => {
    const globalFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        run: {
          stdout: '___TC_OUTPUT___:[0,1]',
          stderr: '',
          code: 0,
        },
      }),
    });
    vi.stubGlobal('fetch', globalFetch);

    const jsCode = `function twoSum(nums, target) { return [0, 1]; }`;
    const testCases = [{ id: 1, input: 'nums = [2,7]; target = 9;', expectedOutput: '[0,1]' }];
    const result = await executeCode({ language: 'javascript', code: jsCode, testCases });

    expect(globalFetch).toHaveBeenCalled();
    expect(result.run).toBeDefined();
    expect(result.run.stdout).toContain('___TC_OUTPUT___:[0,1]');
  });

  it('should format and send native Python code to execution service', async () => {
    const globalFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        run: {
          stdout: '___TC_OUTPUT___:[0,1]',
          stderr: '',
          code: 0,
        },
      }),
    });
    vi.stubGlobal('fetch', globalFetch);

    const pyCode = `def two_sum(nums, target):\n    return [0, 1]`;
    const testCases = [{ id: 1, input: 'nums = [2,7]; target = 9;', expectedOutput: '[0,1]' }];
    const result = await executeCode({ language: 'python', code: pyCode, testCases });

    expect(globalFetch).toHaveBeenCalled();
    const fetchBody = JSON.parse(globalFetch.mock.calls[0][1].body);
    expect(fetchBody.language).toBe('python');
    expect(fetchBody.files[0].content).toContain('_run_native_python_tests');
  });

  it('should format and send native Java code to execution service', async () => {
    const globalFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        run: {
          stdout: '___TC_OUTPUT___:[0,1]',
          stderr: '',
          code: 0,
        },
      }),
    });
    vi.stubGlobal('fetch', globalFetch);

    const javaCode = `public class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        return new int[]{0, 1};\n    }\n}`;
    const testCases = [{ id: 1, input: 'nums = [2,7]; target = 9;', expectedOutput: '[0,1]' }];
    const result = await executeCode({ language: 'java', code: javaCode, testCases });

    expect(globalFetch).toHaveBeenCalled();
    const fetchBody = JSON.parse(globalFetch.mock.calls[0][1].body);
    expect(fetchBody.language).toBe('java');
    expect(fetchBody.files[0].content).toContain('class Main');
  });
});
