import dotenv from 'dotenv';
import vm from 'vm';

dotenv.config();

/**
 * Native JavaScript Harness for Node.js execution
 */
function buildJSNativeCode(studentCode, testCases = []) {
  return `
${studentCode}

;(function() {
  const _testCases = ${JSON.stringify(testCases)};
  let _targetFn = null;

  const _candidateNames = ['solution', 'twoSum', 'two_sum', 'isPalindrome', 'is_palindrome', 'maxSubArray', 'max_sub_array', 'isValid', 'is_valid', 'search', 'climbStairs', 'rotateArray', 'moveZeroes', 'maxProfit', 'productExceptSelf', 'maxArea', 'reverse'];
  for (const name of _candidateNames) {
    try {
      if (typeof eval(name) === 'function') {
        _targetFn = eval(name);
        break;
      }
    } catch(e) {}
  }

  if (!_targetFn) {
    try {
      const match = ${JSON.stringify(studentCode)}.match(/function\\s+([a-zA-Z0-9_$]+)/);
      if (match && match[1] && typeof eval(match[1]) === 'function') {
        _targetFn = eval(match[1]);
      }
    } catch(e) {}
  }

  for (const _tc of _testCases) {
    try {
      const _args = [];
      const _scopeTarget = {};
      const _scopeProxy = new Proxy(_scopeTarget, {
        has(t, p) { return true; },
        get(t, p) {
          if (p === Symbol.unscopables) return undefined;
          if (p in t) return t[p];
          if (typeof globalThis !== 'undefined' && p in globalThis) return globalThis[p];
          return undefined;
        },
        set(t, p, v) {
          _args.push(v);
          t[p] = v;
          return true;
        }
      });
      
      const _evaluator = new Function('scope', 'with(scope) { ' + _tc.input + ' }');
      _evaluator(_scopeProxy);

      const _res = _targetFn ? _targetFn(..._args) : null;
      console.log("___TC_OUTPUT___:" + JSON.stringify(_res !== undefined ? _res : null));
    } catch(err) {
      console.log("___TC_OUTPUT___:ERROR:" + (err.message || String(err)));
    }
  }
})();
`;
}

/**
 * Native Python Harness for execution
 */
function buildPythonNativeCode(studentCode, testCases = []) {
  return `
import json

${studentCode}

_test_cases = ${JSON.stringify(testCases)}

def _run_native_python_tests():
    _target_fn = None
    if 'Solution' in globals() and isinstance(globals()['Solution'], type):
        _sol_inst = globals()['Solution']()
        for _m_name in dir(_sol_inst):
            if not _m_name.startswith('_') and callable(getattr(_sol_inst, _m_name)):
                _target_fn = getattr(_sol_inst, _m_name)
                break
    if not _target_fn:
        for _name, _obj in list(globals().items()):
            if callable(_obj) and not _name.startswith('_') and _name not in ['_run_native_python_tests']:
                _target_fn = _obj
                break

    for _tc in _test_cases:
        try:
            _scope = {}
            exec(_tc['input'], _scope)
            if _target_fn and hasattr(_target_fn, '__code__'):
                _arg_names = list(_target_fn.__code__.co_varnames[:_target_fn.__code__.co_argcount])
                _params = [p for p in _arg_names if p != 'self']
                if _params and all(p in _scope for p in _params):
                    _args = [_scope[p] for p in _params]
                else:
                    _args = [v for k, v in _scope.items() if not k.startswith('_')]
            else:
                _args = [v for k, v in _scope.items() if not k.startswith('_')]

            if _target_fn:
                _res = _target_fn(*_args)
                print("___TC_OUTPUT___:" + json.dumps(_res))
            else:
                print("___TC_OUTPUT___:ERROR:No function found")
        except Exception as _e:
            print("___TC_OUTPUT___:ERROR:" + str(_e))

if __name__ == '__main__':
    _run_native_python_tests()
`;
}

/**
 * Native Java Harness for OpenJDK execution
 */
function buildJavaNativeCode(studentCode, testCases = []) {
  let code = studentCode.trim().replace(/public\s+class\s+Solution/, 'class Solution');

  const inputsArrayString = `new String[] { ${testCases.map((tc) => JSON.stringify(tc.input)).join(', ')} }`;

  const mainRunner = `
class Main {
    public static void main(String[] args) {
        Solution _sol = new Solution();
        java.lang.reflect.Method _targetMethod = null;
        for (java.lang.reflect.Method m : Solution.class.getDeclaredMethods()) {
            if (!m.getName().equals("main")) {
                _targetMethod = m;
                break;
            }
        }

        String[] _inputs = ${inputsArrayString};
        for (String _inp : _inputs) {
            try {
                Object[] _args = parseJavaArgs(_targetMethod, _inp);
                Object _res = _targetMethod.invoke(_sol, _args);
                System.out.println("___TC_OUTPUT___:" + formatJavaOutput(_res));
            } catch (Exception e) {
                Throwable cause = e.getCause() != null ? e.getCause() : e;
                System.out.println("___TC_OUTPUT___:ERROR:" + cause.getMessage());
            }
        }
    }

    private static Object[] parseJavaArgs(java.lang.reflect.Method method, String input) {
        Class<?>[] paramTypes = method.getParameterTypes();
        Object[] args = new Object[paramTypes.length];
        String[] assignments = input.split(";");
        int argIdx = 0;
        for (String assign : assignments) {
            if (argIdx >= paramTypes.length) break;
            if (!assign.contains("=")) continue;
            String valStr = assign.split("=", 2)[1].trim();
            Class<?> pType = paramTypes[argIdx];
            args[argIdx] = parseJavaVal(pType, valStr);
            argIdx++;
        }
        return args;
    }

    private static Object parseJavaVal(Class<?> pType, String valStr) {
        if (pType == int[].class) {
            String clean = valStr.replaceAll("[\\\\[\\\\]]", "").trim();
            if (clean.isEmpty()) return new int[0];
            String[] parts = clean.split(",");
            int[] arr = new int[parts.length];
            for (int i = 0; i < parts.length; i++) arr[i] = Integer.parseInt(parts[i].trim());
            return arr;
        } else if (pType == int.class || pType == Integer.class) {
            return Integer.parseInt(valStr.trim());
        } else if (pType == String.class) {
            return valStr.replaceAll("^\\\"|\\\"$", "");
        } else if (pType == boolean.class || pType == Boolean.class) {
            return Boolean.parseBoolean(valStr.trim());
        }
        return valStr;
    }

    private static String formatJavaOutput(Object res) {
        if (res == null) return "null";
        if (res instanceof int[]) return java.util.Arrays.toString((int[]) res).replaceAll("\\\\s+", "");
        if (res instanceof boolean[]) return java.util.Arrays.toString((boolean[]) res).replaceAll("\\\\s+", "");
        if (res instanceof Object[]) return java.util.Arrays.toString((Object[]) res).replaceAll("\\\\s+", "");
        return String.valueOf(res);
    }
}
`;

  return code + '\n' + mainRunner;
}

/**
 * Direct execution via Paiza IO online sandbox
 */
async function executeOnPaiza(lang, fullSourceCode) {
  const paizaLang = lang === 'javascript' || lang === 'js' ? 'javascript' : lang === 'python' || lang === 'py' ? 'python' : 'java';

  const createRes = await fetch('https://api.paiza.io/runners/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: paizaLang,
      source_code: fullSourceCode,
      files: [{ content: fullSourceCode }],
      api_key: 'guest',
    }),
  });

  const createData = await createRes.json();
  if (createData && createData.run) {
    return createData;
  }

  const id = createData ? createData.id : null;
  if (!id) {
    throw new Error('Runner creation failed');
  }

  let details = null;
  for (let i = 0; i < 15; i++) {
    await new Promise((r) => setTimeout(r, 400));
    const getRes = await fetch(`https://api.paiza.io/runners/get_details?id=${id}&api_key=guest`);
    details = await getRes.json();
    if (details && details.status === 'completed') break;
  }

  const isBuildErr = details && details.build_result === 'failure';
  if (isBuildErr) {
    return {
      language: paizaLang,
      compile: {
        code: 1,
        stderr: details.build_stderr || 'Compilation Failed',
      },
    };
  }

  return {
    language: paizaLang,
    run: {
      stdout: details ? details.stdout || '' : '',
      stderr: details ? details.stderr || '' : '',
      code: details && details.exit_code === '0' ? 0 : 1,
    },
  };
}

/**
 * Execute locally in Node VM (fast fallback for JavaScript)
 */
export function executeLocallyInVM(language, code, testCases = []) {
  const lang = (language || 'javascript').toLowerCase();
  const logs = [];
  const harness = buildJSNativeCode(code, testCases);

  try {
    const sandbox = {
      console: {
        log: (...args) => logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ')),
      },
      Math,
      Array,
      Object,
      String,
      Number,
      Boolean,
      Map,
      Set,
      JSON,
      Proxy,
      Symbol,
      globalThis: {},
    };
    sandbox.globalThis = sandbox;

    vm.createContext(sandbox);
    vm.runInContext(harness, sandbox, { timeout: 4000 });

    return {
      language: lang,
      run: {
        stdout: logs.join('\n'),
        stderr: '',
        code: 0,
      },
    };
  } catch (err) {
    return {
      language: lang,
      compile: {
        code: 1,
        stderr: `ExecutionError: ${err.message}`,
      },
    };
  }
}

/**
 * Main execution interface
 */
export const executeCode = async ({ language, code, testCases = [] }) => {
  const lang = (language || 'javascript').toLowerCase();
  const cleanLang = lang === 'js' ? 'javascript' : lang === 'py' ? 'python' : lang;

  let fullCode = code;
  if (cleanLang === 'python') {
    fullCode = buildPythonNativeCode(code, testCases);
  } else if (cleanLang === 'java') {
    fullCode = buildJavaNativeCode(code, testCases);
  } else {
    fullCode = buildJSNativeCode(code, testCases);
  }

  try {
    return await executeOnPaiza(cleanLang, fullCode);
  } catch (err) {
    console.warn(`[ExecutionService] Remote execution error: ${err.message}. Falling back to local VM.`);
    return executeLocallyInVM(cleanLang, code, testCases);
  }
};
