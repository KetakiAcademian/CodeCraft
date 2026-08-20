/**
 * Utility to generate language-specific starter code and reference solutions
 * for JavaScript, Python, and Java for any coding question on the platform.
 */

const STANDARD_SOLUTIONS = {
  'two-sum': {
    javascript: `function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const diff = target - nums[i];\n    if (map.has(diff)) {\n      return [map.get(diff), i];\n    }\n    map.set(nums[i], i);\n  }\n  return [];\n}`,
    python: `def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        diff = target - num\n        if diff in seen:\n            return [seen[diff], i]\n        seen[num] = i\n    return []`,
    java: `public class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int diff = target - nums[i];\n            if (map.containsKey(diff)) {\n                return new int[] { map.get(diff), i };\n            }\n            map.put(nums[i], i);\n        }\n        return new int[0];\n    }\n}`
  },
  'valid-palindrome': {
    javascript: `function isPalindrome(s) {\n  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');\n  return clean === clean.split('').reverse().join('');\n}`,
    python: `def is_palindrome(s):\n    cleaned = "".join(ch.lower() for ch in s if ch.isalnum())\n    return cleaned == cleaned[::-1]`,
    java: `public class Solution {\n    public boolean isPalindrome(String s) {\n        String clean = s.toLowerCase().replaceAll("[^a-z0-9]", "");\n        String rev = new StringBuilder(clean).reverse().toString();\n        return clean.equals(rev);\n    }\n}`
  },
  'maximum-subarray': {
    javascript: `function maxSubArray(nums) {\n  let maxSum = nums[0];\n  let currentSum = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    currentSum = Math.max(nums[i], currentSum + nums[i]);\n    maxSum = Math.max(maxSum, currentSum);\n  }\n  return maxSum;\n}`,
    python: `def max_sub_array(nums):\n    max_sum = current_sum = nums[0]\n    for num in nums[1:]:\n        current_sum = max(num, current_sum + num)\n        max_sum = max(max_sum, current_sum)\n    return max_sum`,
    java: `public class Solution {\n    public int maxSubArray(int[] nums) {\n        int maxSum = nums[0];\n        int currentSum = nums[0];\n        for (int i = 1; i < nums.length; i++) {\n            currentSum = Math.max(nums[i], currentSum + nums[i]);\n            maxSum = Math.max(maxSum, currentSum);\n        }\n        return maxSum;\n    }\n}`
  },
  'valid-parentheses': {
    javascript: `function isValid(s) {\n  const stack = [];\n  const pairs = { ')': '(', '}': '{', ']': '[' };\n  for (let char of s) {\n    if (char in pairs) {\n      if (stack.pop() !== pairs[char]) return false;\n    } else {\n      stack.push(char);\n    }\n  }\n  return stack.length === 0;\n}`,
    python: `def is_valid(s):\n    stack = []\n    mapping = {")": "(", "}": "{", "]": "["}\n    for char in s:\n        if char in mapping:\n            top = stack.pop() if stack else "#"\n            if mapping[char] != top:\n                return False\n        else:\n            stack.append(char)\n    return not stack`,
    java: `public class Solution {\n    public boolean isValid(String s) {\n        Stack<Character> stack = new Stack<>();\n        for (char c : s.toCharArray()) {\n            if (c == '(') stack.push(')');\n            else if (c == '{') stack.push('}');\n            else if (c == '[') stack.push(']');\n            else if (stack.isEmpty() || stack.pop() != c) return false;\n        }\n        return stack.isEmpty();\n    }\n}`
  },
  'binary-search': {
    javascript: `function search(nums, target) {\n  let left = 0, right = nums.length - 1;\n  while (left <= right) {\n    const mid = Math.floor((left + right) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) left = mid + 1;\n    else right = mid - 1;\n  }\n  return -1;\n}`,
    python: `def search(nums, target):\n    left, right = 0, len(nums) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1`,
    java: `public class Solution {\n    public int search(int[] nums, int target) {\n        int left = 0, right = nums.length - 1;\n        while (left <= right) {\n            int mid = left + (right - left) / 2;\n            if (nums[mid] == target) return mid;\n            if (nums[mid] < target) left = mid + 1;\n            else right = mid - 1;\n        }\n        return -1;\n    }\n}`
  },
  'group-anagrams': {
    javascript: `function groupAnagrams(strs) {\n  const map = {};\n  for (let s of strs) {\n    const key = s.split('').sort().join('');\n    if (!map[key]) map[key] = [];\n    map[key].push(s);\n  }\n  return Object.values(map);\n}`,
    python: `def group_anagrams(strs):\n    from collections import defaultdict\n    ans = defaultdict(list)\n    for s in strs:\n        ans[tuple(sorted(s))].append(s)\n    return list(ans.values())`,
    java: `public class Solution {\n    public List<List<String>> groupAnagrams(String[] strs) {\n        Map<String, List<String>> map = new HashMap<>();\n        for (String s : strs) {\n            char[] ca = s.toCharArray();\n            Arrays.sort(ca);\n            String key = String.valueOf(ca);\n            if (!map.containsKey(key)) map.put(key, new ArrayList<>());\n            map.get(key).add(s);\n        }\n        return new ArrayList<>(map.values());\n    }\n}`
  }
};

// Helper to extract clean function name from question
function extractFunctionName(question) {
  if (question?.starterCode) {
    const match = question.starterCode.match(/(?:function|def)\s+([a-zA-Z0-9_]+)/);
    if (match) return match[1];
  }
  if (question?.slug) {
    const cleanSlug = question.slug.replace(/^(?:js|py|java)-/, '');
    const camel = cleanSlug
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .replace(/-([a-z])/g, (_, g) => g.toUpperCase());
    if (camel) return camel;
  }
  return 'solution';
}

// Helper to extract function parameter names
function extractParameters(question) {
  if (question?.starterCode) {
    const match = question.starterCode.match(/(?:function|def)\s+[a-zA-Z0-9_]+\s*\(([^)]*)\)/);
    if (match && match[1].trim()) {
      return match[1]
        .split(',')
        .map((s) => s.replace(/:\s*[\w\[\]]+/g, '').trim())
        .filter(Boolean);
    }
  }
  if (question?.testCases && question.testCases.length > 0) {
    const tcInput = question.testCases[0].input || '';
    const varMatches = tcInput.match(/([a-zA-Z0-9_]+)\s*=/g);
    if (varMatches) {
      return varMatches.map((v) => v.replace('=', '').trim());
    }
  }
  return ['nums', 'target'];
}

function getProblemKey(question) {
  if (!question) return '';
  const raw = (question.slug || question.title || '').toLowerCase();
  return raw.replace(/^(?:js|py|java)-/, '').replace(/^\[(?:javascript|js|python|java)\]\s*/, '').trim();
}

/**
 * Returns starter code template for the given language.
 */
export function getStarterCode(question, language = 'javascript') {
  if (!question) return '';
  const lang = (language || 'javascript').toLowerCase();
  const targetLang = lang === 'py' ? 'python' : lang === 'js' ? 'javascript' : lang;

  // 1. Explicit starter code map on question
  if (question.starterCodes && question.starterCodes[targetLang]) {
    return question.starterCodes[targetLang];
  }

  // 2. Primary language match
  if (question.language && question.language.toLowerCase() === targetLang && question.starterCode) {
    return question.starterCode;
  }

  const fnName = extractFunctionName(question);
  const params = extractParameters(question);

  if (targetLang === 'python') {
    const pyFnName = fnName.replace(/([A-Z])/g, '_$1').toLowerCase().replace(/^_/, '');
    return `def ${pyFnName}(${params.join(', ')}):\n    # Write your Python 3 solution here\n    pass\n`;
  }

  if (targetLang === 'java') {
    const javaParams = params.map((p) => `int[] ${p}`).join(', ');
    return `public class Solution {\n    public Object ${fnName}(${javaParams}) {\n        // Write your Java solution here\n        return null;\n    }\n}\n`;
  }

  // JavaScript default
  if (question.starterCode && question.language?.toLowerCase() === 'javascript') {
    return question.starterCode;
  }

  return `function ${fnName}(${params.join(', ')}) {\n  // Write your JavaScript solution here\n  return null;\n}\n`;
}

/**
 * Returns optimal reference solution code for the given language.
 */
export function getSolutionCode(question, language = 'javascript') {
  if (!question) return '';
  const lang = (language || 'javascript').toLowerCase();
  const targetLang = lang === 'py' ? 'python' : lang === 'js' ? 'javascript' : lang;

  // 1. Explicit solution map on question
  if (question.solutions && question.solutions[targetLang]) {
    return question.solutions[targetLang];
  }

  // 2. Standard problem lookup map
  const problemKey = getProblemKey(question);
  if (STANDARD_SOLUTIONS[problemKey] && STANDARD_SOLUTIONS[problemKey][targetLang]) {
    return STANDARD_SOLUTIONS[problemKey][targetLang];
  }

  // 3. Primary language match
  if (question.language && question.language.toLowerCase() === targetLang && question.solution) {
    return question.solution;
  }

  const fnName = extractFunctionName(question);
  const params = extractParameters(question);
  const rawJsSolution = question.solution || '';

  if (targetLang === 'python') {
    if (question.solutionPython) return question.solutionPython;
    const pyFnName = fnName.replace(/([A-Z])/g, '_$1').toLowerCase().replace(/^_/, '');
    return `def ${pyFnName}(${params.join(', ')}):\n    # Python solution\n    return []\n`;
  }

  if (targetLang === 'java') {
    if (question.solutionJava) return question.solutionJava;
    const javaParams = params.map((p) => `Object ${p}`).join(', ');
    return `public class Solution {\n    public Object ${fnName}(${javaParams}) {\n        // Java solution\n        return null;\n    }\n}\n`;
  }

  return rawJsSolution || `function ${fnName}(${params.join(', ')}) {\n  return null;\n}`;
}
