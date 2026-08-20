import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Play, 
  Eye, 
  Terminal, 
  CheckCircle2, 
  XCircle,
  AlertCircle, 
  Sparkles,
  FileCode,
  Check,
  X,
  Clock,
  Send,
  ShieldAlert,
  Code2
} from 'lucide-react';
import { 
  Badge, 
  Button, 
  Card, 
  CardHeader, 
  CardTitle, 
  CardBody, 
  Modal, 
  Spinner,
  ErrorState,
  CodeEditor
} from '../components';
import { useQuestionDetail } from '../hooks';
import { executeCode, createSubmissionApi } from '../services';
import { useAuth } from '../context/AuthContext';
import { getStarterCode, getSolutionCode } from '../utils/languageTemplates';

export function IDEPage() {
  const { questionId } = useParams();
  const { refreshUser } = useAuth();

  // Fetch Single Question Detail from Backend API
  const { question: fetchedQuestion, loading, error } = useQuestionDetail(questionId);

  // Local Question State
  const [question, setQuestion] = useState(null);

  // Local IDE State
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [activeTab, setActiveTab] = useState('testcases');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [submissionSuccessMsg, setSubmissionSuccessMsg] = useState(null);
  const [isSolutionModalOpen, setIsSolutionModalOpen] = useState(false);

  // Copy/Paste Restriction Warning Toast State
  const [copyWarning, setCopyWarning] = useState(null);

  // Sync fetched question to local question state & set target language
  useEffect(() => {
    if (fetchedQuestion) {
      setQuestion(fetchedQuestion);
      const targetLang = (fetchedQuestion.language || 'javascript').toLowerCase();
      setSelectedLanguage(targetLang);

      const qKey = fetchedQuestion.slug || fetchedQuestion.id || fetchedQuestion._id;
      const savedDraft = sessionStorage.getItem(`code_draft_${qKey}_${targetLang}`);

      if (savedDraft) {
        setCode(savedDraft);
      } else {
        setCode(getStarterCode(fetchedQuestion, targetLang));
      }

      setExecutionResult(null);
      setSubmissionSuccessMsg(null);
      setActiveTab('testcases');
    }
  }, [fetchedQuestion]);

  // Handle Language Change (JavaScript, Python, Java)
  const handleLanguageChange = (newLang) => {
    setSelectedLanguage(newLang);
    if (question) {
      const qKey = question.slug || question.id || question._id;
      const savedDraft = sessionStorage.getItem(`code_draft_${qKey}_${newLang}`);
      if (savedDraft) {
        setCode(savedDraft);
      } else {
        setCode(getStarterCode(question, newLang));
      }
    }
    setExecutionResult(null);
    setSubmissionSuccessMsg(null);
  };

  // Restricted copy/cut/paste or context menu actions notice
  const showRestrictionNotice = (actionName = 'Copy/paste') => {
    setCopyWarning(`${actionName} is disabled in practice mode.`);
    setTimeout(() => {
      setCopyWarning(null);
    }, 3500);
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
    showRestrictionNotice('Right-click context menu');
  };

  const handleKeyDown = (e) => {
    const isControlOrCmd = e.ctrlKey || e.metaKey;
    if (isControlOrCmd) {
      const key = e.key.toLowerCase();
      if (key === 'c' || key === 'v' || key === 'x') {
        e.preventDefault();
        showRestrictionNotice(key === 'v' ? 'Paste' : key === 'c' ? 'Copy' : 'Cut');
      }
    }
  };

  const handleClipboardEvent = (e) => {
    e.preventDefault();
    showRestrictionNotice('Clipboard operation');
  };

  // Code Change Handler
  const handleCodeChange = (newCode) => {
    setCode(newCode);
    if (question) {
      const qKey = question.slug || question.id || question._id;
      sessionStorage.setItem(`code_draft_${qKey}_${selectedLanguage}`, newCode);
    }
  };

  // Reset Code Handler
  const handleResetCode = () => {
    if (window.confirm(`Reset ${selectedLanguage.toUpperCase()} code to default starter template?`)) {
      if (question) {
        const qKey = question.slug || question.id || question._id;
        sessionStorage.removeItem(`code_draft_${qKey}_${selectedLanguage}`);
      }
      setCode(getStarterCode(question, selectedLanguage));
      setExecutionResult(null);
      setSubmissionSuccessMsg(null);
    }
  };

  // Run Code Handler
  const handleRunCode = async () => {
    if (!question) return;
    setIsRunning(true);
    setSubmissionSuccessMsg(null);
    setActiveTab('output');

    try {
      const result = await executeCode({
        questionId: question.slug || question.id || question._id,
        language: selectedLanguage,
        code,
      });
      setExecutionResult(result);
    } catch (err) {
      setExecutionResult({
        success: false,
        status: 'SERVER_ERROR',
        passedAll: false,
        message: err.message || 'Failed to trigger code runner backend API.',
        error: err.message,
      });
    } finally {
      setIsRunning(false);
    }
  };

  // Submit Solution Handler
  const handleSubmitCode = async () => {
    if (!question) return;
    setIsSubmitting(true);
    setSubmissionSuccessMsg(null);
    setActiveTab('output');

    try {
      const execResult = await executeCode({
        questionId: question.slug || question.id || question._id,
        language: selectedLanguage,
        code,
      });
      setExecutionResult(execResult);

      let subStatus = 'Failed';
      if (execResult.status === 'COMPILATION_ERROR' || execResult.status === 'RUNTIME_ERROR' || execResult.status === 'SERVER_ERROR') {
        subStatus = 'Error';
      } else if (execResult.passedAll) {
        subStatus = 'Passed';
      }

      await createSubmissionApi({
        questionId: question.slug || question.id || question._id,
        language: selectedLanguage,
        code,
        status: subStatus,
        runtime: execResult.executionTimeMs || 0,
      });

      if (subStatus === 'Passed') {
        setQuestion((prev) => (prev ? { ...prev, isSolved: true } : prev));
        setSubmissionSuccessMsg(`Accepted! 🎉 ${selectedLanguage.toUpperCase()} solution passed all test cases.`);
        if (refreshUser) {
          refreshUser();
        }
      } else {
        setSubmissionSuccessMsg(`Submission Recorded (${subStatus}). Fix errors to earn the green checkmark.`);
      }
    } catch (err) {
      setExecutionResult({
        success: false,
        status: 'SERVER_ERROR',
        passedAll: false,
        message: err.message || 'Failed to record submission.',
        error: err.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center flex flex-col items-center justify-center">
        <Spinner size="lg" color="blue" label="Loading problem details..." />
      </div>
    );
  }

  if (error || !question) {
    return (
      <div className="p-8">
        <ErrorState
          title="Question Not Found"
          message={error || `No question matches identifier "${questionId}".`}
          onRetry={() => window.location.reload()}
        />
        <div className="mt-4">
          <Link to="/problems">
            <Button variant="outline" icon={ArrowLeft}>
              Back to Problems Catalog
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const currentSolutionCode = getSolutionCode(question, selectedLanguage);

  return (
    <div
      onContextMenu={handleContextMenu}
      onKeyDown={handleKeyDown}
      onCopy={handleClipboardEvent}
      onCut={handleClipboardEvent}
      onPaste={handleClipboardEvent}
      className="space-y-4 pb-8 min-h-[calc(100vh-6rem)] flex flex-col justify-between select-none"
    >
      {/* Copy/Paste Restriction Notification Toast */}
      {copyWarning && (
        <div className="fixed top-20 right-6 z-50 bg-amber-500/90 text-slate-950 font-bold px-4 py-3 rounded-xl border border-amber-300 shadow-2xl flex items-center gap-3 text-xs animate-bounce">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span>{copyWarning}</span>
        </div>
      )}

      {/* Top Header Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-900/80 border border-slate-800 rounded-xl backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Link to="/problems">
            <Button variant="ghost" size="sm" icon={ArrowLeft}>
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-lg font-bold text-slate-100 flex items-center gap-2.5">
              {question.title}
              <Badge variant={question.difficulty}>{question.difficulty}</Badge>
              {question.topic && (
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-500/10 text-blue-400 rounded border border-blue-500/20">
                  {question.topic}
                </span>
              )}
              {question.isSolved && <Badge variant="success" icon={CheckCircle2}>Solved</Badge>}
            </h1>
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
              <span>ID: <code className="text-slate-300 font-mono">{question.slug || question._id}</code></span>
              <span>&bull;</span>
              <span>Active Language: <strong className="capitalize text-blue-400 font-semibold">{selectedLanguage}</strong></span>
              <span>&bull;</span>
              <span className="text-amber-400 font-medium flex items-center gap-1">
                <ShieldAlert className="w-3 h-3 inline" /> Multi-Language Engine Active
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button 
            variant="outline" 
            size="sm" 
            icon={Eye} 
            onClick={() => setIsSolutionModalOpen(true)}
          >
            View Solution
          </Button>

          <Button 
            variant="secondary" 
            size="md" 
            icon={Play} 
            isLoading={isRunning} 
            onClick={handleRunCode}
          >
            Run Code
          </Button>

          <Button 
            variant="primary" 
            size="md" 
            icon={Send} 
            isLoading={isSubmitting} 
            onClick={handleSubmitCode}
            className="shadow-lg shadow-blue-600/30 font-bold"
          >
            Submit Solution
          </Button>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        
        {/* LEFT COLUMN: Problem Details */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <Card className="flex-1 flex flex-col justify-start overflow-hidden">
            <CardHeader>
              <div className="flex items-center justify-between w-full">
                <CardTitle className="flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-blue-400" /> Description
                </CardTitle>
                <Badge variant={selectedLanguage}>{selectedLanguage}</Badge>
              </div>
            </CardHeader>

            <CardBody className="flex-1 space-y-5 overflow-y-auto max-h-[550px] text-xs text-slate-300">
              
              {/* Tags */}
              <div className="flex flex-wrap gap-1.5">
                {question.topic && (
                  <span className="px-2 py-0.5 text-[10px] rounded bg-blue-500/10 text-blue-300 border border-blue-500/20 font-semibold">
                    {question.topic}
                  </span>
                )}
                {question.tags && question.tags.map((tag) => (
                  <span key={tag} className="px-2 py-0.5 text-[10px] rounded bg-slate-800 text-slate-300 border border-slate-700">
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Description */}
              <div className="text-slate-200 leading-relaxed font-sans text-xs">
                {question.description}
              </div>

              {/* Examples */}
              {question.examples && question.examples.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-slate-800/80">
                  <div className="font-semibold text-slate-200">Examples:</div>
                  {question.examples.map((ex, idx) => (
                    <div key={idx} className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1.5 font-mono text-[11px]">
                      <div className="text-slate-400">
                        <strong className="text-slate-300">Example {idx + 1}:</strong>
                      </div>
                      <div><span className="text-slate-500">Input: </span><span className="text-slate-200">{ex.input}</span></div>
                      <div><span className="text-slate-500">Output: </span><span className="text-emerald-400">{ex.output}</span></div>
                      {ex.explanation && (
                        <div className="text-slate-400 pt-1 font-sans text-[11px] border-t border-slate-900 mt-1">
                          <span className="text-slate-500 font-semibold">Explanation: </span>{ex.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Constraints */}
              {question.constraints && question.constraints.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <div className="font-semibold text-slate-200">Constraints:</div>
                  <ul className="list-disc list-inside space-y-1 text-slate-400 font-mono text-[11px]">
                    {question.constraints.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* RIGHT COLUMN: Multi-Language Monaco Code Editor */}
        <div className="lg:col-span-7 flex flex-col">
          <CodeEditor
            language={selectedLanguage}
            value={code}
            onChange={handleCodeChange}
            onLanguageChange={handleLanguageChange}
            onResetCode={handleResetCode}
            height="440px"
            className="flex-1"
          />
        </div>
      </div>

      {/* BOTTOM PANEL: Execution Console & Test Cases */}
      <Card>
        <div className="px-6 py-3 border-b border-slate-800/80 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab('testcases')}
              className={`text-xs font-semibold transition-colors flex items-center gap-1.5 pb-0.5 border-b-2 ${
                activeTab === 'testcases' 
                  ? 'text-blue-400 border-blue-500' 
                  : 'text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" /> Test Cases ({question.testCases?.length || 0})
            </button>

            <button
              onClick={() => setActiveTab('output')}
              className={`text-xs font-semibold transition-colors flex items-center gap-1.5 pb-0.5 border-b-2 ${
                activeTab === 'output' 
                  ? 'text-blue-400 border-blue-500' 
                  : 'text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" /> Live Execution Console ({selectedLanguage})
              {executionResult && (
                <span className={`w-2 h-2 rounded-full ${executionResult.passedAll ? 'bg-emerald-400' : 'bg-rose-400'} animate-pulse`} />
              )}
            </button>
          </div>
        </div>

        <CardBody className="p-4 bg-slate-950 font-mono text-xs">
          {activeTab === 'testcases' ? (
            <div className="space-y-3">
              {question.testCases && question.testCases.map((tc, index) => (
                <div key={index} className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1.5">
                  <div className="text-[11px] font-semibold text-blue-400">Test Case {index + 1}:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300">
                    <div>
                      <span className="text-slate-500">Input: </span>
                      <code className="text-slate-200 font-mono">{tc.input}</code>
                    </div>
                    <div>
                      <span className="text-slate-500">Expected Output: </span>
                      <code className="text-emerald-400 font-mono">{tc.expectedOutput}</code>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div>
              {isRunning ? (
                <div className="p-4 text-slate-400 flex items-center gap-3">
                  <Sparkles className="w-5 h-5 animate-spin text-blue-400" />
                  <span>Executing code via sandbox container ({selectedLanguage.toUpperCase()})...</span>
                </div>
              ) : executionResult ? (
                <div className="space-y-4">
                  {submissionSuccessMsg && (
                    <div className={`p-3.5 rounded-xl border flex items-center gap-3 font-sans text-xs font-semibold ${
                      submissionSuccessMsg.startsWith('Accepted')
                        ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
                        : 'bg-amber-950/80 border-amber-500/50 text-amber-200'
                    }`}>
                      {submissionSuccessMsg.startsWith('Accepted') ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
                      )}
                      <div>{submissionSuccessMsg}</div>
                    </div>
                  )}

                  <div className={`p-4 rounded-xl border flex items-center justify-between ${
                    executionResult.passedAll 
                      ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200' 
                      : executionResult.status === 'COMPILATION_ERROR' || executionResult.status === 'RUNTIME_ERROR'
                      ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                      : executionResult.status === 'TIMEOUT'
                      ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                      : 'bg-rose-950/30 border-rose-500/30 text-rose-200'
                  }`}>
                    <div className="flex items-center gap-3">
                      {executionResult.passedAll ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                      ) : executionResult.status === 'TIMEOUT' ? (
                        <Clock className="w-6 h-6 text-amber-400 shrink-0" />
                      ) : (
                        <XCircle className="w-6 h-6 text-rose-400 shrink-0" />
                      )}
                      <div>
                        <div className="font-bold text-sm">
                          {executionResult.passedAll ? 'Accepted 🎉' : 
                           executionResult.status === 'COMPILATION_ERROR' ? 'Compilation Error ❌' :
                           executionResult.status === 'RUNTIME_ERROR' ? 'Runtime Error ❌' :
                           executionResult.status === 'TIMEOUT' ? 'Time Limit Exceeded ⏱️' :
                           'Wrong Answer ❌'}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-right font-mono opacity-80">
                      <div>Execution Time: {executionResult.executionTimeMs || 0}ms</div>
                      <div className="capitalize">Language: {selectedLanguage}</div>
                    </div>
                  </div>

                  {(executionResult.error || executionResult.stderr) && (
                    <div className="p-3.5 bg-rose-950/50 border border-rose-500/40 rounded-xl text-rose-300 text-xs font-mono space-y-1.5">
                      <pre className="whitespace-pre-wrap text-[11px] leading-relaxed text-rose-200 bg-slate-950/80 p-3 rounded-lg border border-rose-900/50 overflow-x-auto max-h-60">
                        {executionResult.error || executionResult.stderr}
                      </pre>
                    </div>
                  )}

                  {executionResult.testResults && executionResult.testResults.length > 0 && (
                    <div className="space-y-2.5">
                      {executionResult.testResults.map((tr) => (
                        <div key={tr.testCaseIndex} className={`p-3 rounded-xl border ${
                          tr.passed ? 'bg-slate-900/60 border-emerald-500/30' : 'bg-slate-900/60 border-rose-500/30'
                        }`}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold text-slate-200">Test Case #{tr.testCaseIndex}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 ${
                              tr.passed ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            }`}>
                              {tr.passed ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                              {tr.passed ? 'PASSED' : 'FAILED'}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
                            <div><span className="text-slate-500">Input: </span><span className="text-slate-300">{tr.input}</span></div>
                            <div><span className="text-slate-500">Expected: </span><span className="text-emerald-400">{tr.expected}</span></div>
                            <div><span className="text-slate-500">Actual: </span><span className={tr.passed ? 'text-emerald-400' : 'text-rose-400'}>{tr.actual}</span></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 text-slate-500 text-center font-sans text-xs">
                  No execution output available. Click &quot;Run Code&quot; to test or &quot;Submit Solution&quot; to submit live in {selectedLanguage.toUpperCase()}.
                </div>
              )}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Multi-Language Dynamic Reference Solution Modal */}
      <Modal
        isOpen={isSolutionModalOpen}
        onClose={() => setIsSolutionModalOpen(false)}
        title={`Reference Solution (${selectedLanguage.toUpperCase()}): ${question.title}`}
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between p-3 bg-slate-900/60 rounded-xl border border-slate-800">
            <div className="text-slate-300 font-sans flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{question.solutionExplanation || 'Optimal algorithmic approach.'}</span>
            </div>
            <Badge variant={selectedLanguage}>{selectedLanguage}</Badge>
          </div>

          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
            <CodeEditor
              language={selectedLanguage}
              value={currentSolutionCode}
              readOnly={true}
              height="260px"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default IDEPage;
