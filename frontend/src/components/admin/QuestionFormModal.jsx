import React, { useState, useEffect } from 'react';
import { X, Save, Plus, Trash2 } from 'lucide-react';
import { Button, Input } from '../';

const TOPIC_OPTIONS = [
  'Arrays', 'Strings', 'Linked Lists', 'Stack', 'Queue', 'Hashing',
  'Binary Search', 'Trees', 'Graphs', 'Dynamic Programming', 'Greedy', 'Recursion & Backtracking'
];

export function QuestionFormModal({ isOpen, onClose, onSubmit, question = null, isSubmitting = false }) {
  const [formData, setFormData] = useState({
    title: '',
    topic: 'Arrays',
    difficulty: 'easy',
    status: 'published',
    language: 'javascript',
    description: '',
    constraints: '',
    starterCode: '',
    solution: '',
    testCases: [{ id: 1, input: 'nums = [1, 2, 3];', expectedOutput: '6' }],
  });

  useEffect(() => {
    if (question) {
      setFormData({
        title: question.title || '',
        topic: question.topic || 'Arrays',
        difficulty: question.difficulty || 'easy',
        status: question.status || 'published',
        language: question.language || 'javascript',
        description: question.description || '',
        constraints: Array.isArray(question.constraints) ? question.constraints.join('\n') : question.constraints || '',
        starterCode: question.starterCode || '',
        solution: question.solution || '',
        testCases: question.testCases && question.testCases.length > 0 ? question.testCases : [{ id: 1, input: 'nums = [1, 2, 3];', expectedOutput: '6' }],
      });
    } else {
      setFormData({
        title: '',
        topic: 'Arrays',
        difficulty: 'easy',
        status: 'published',
        language: 'javascript',
        description: '',
        constraints: '1 <= nums.length <= 10^4',
        starterCode: 'function solution(nums) {\n  // Write code here\n  return 0;\n}',
        solution: 'function solution(nums) {\n  return nums.reduce((a, b) => a + b, 0);\n}',
        testCases: [{ id: 1, input: 'nums = [1, 2, 3];', expectedOutput: '6' }],
      });
    }
  }, [question, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTestCaseChange = (index, field, value) => {
    const updatedTC = [...formData.testCases];
    updatedTC[index] = { ...updatedTC[index], [field]: value };
    setFormData((prev) => ({ ...prev, testCases: updatedTC }));
  };

  const addTestCase = () => {
    setFormData((prev) => ({
      ...prev,
      testCases: [...prev.testCases, { id: prev.testCases.length + 1, input: '', expectedOutput: '' }],
    }));
  };

  const removeTestCase = (index) => {
    if (formData.testCases.length <= 1) return;
    setFormData((prev) => ({
      ...prev,
      testCases: prev.testCases.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      constraints: formData.constraints.split('\n').filter((c) => c.trim()),
    };
    onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h2 className="text-lg font-bold text-white">
            {question ? 'Edit Problem Definition' : 'Create New Practice Problem'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1 text-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Problem Title</label>
              <Input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Two Sum Variant"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Topic / Category</label>
              <select
                name="topic"
                value={formData.topic}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                {TOPIC_OPTIONS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Difficulty</label>
              <select
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 capitalize"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 capitalize"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Primary Language</label>
              <select
                name="language"
                value={formData.language}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 capitalize"
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 font-sans"
              placeholder="Detailed description of the problem statement and rules..."
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Constraints (1 per line)</label>
            <textarea
              name="constraints"
              value={formData.constraints}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 font-mono text-xs"
              placeholder="1 <= nums.length <= 10^4&#10;Only one valid answer exists."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Starter Code Template</label>
            <textarea
              name="starterCode"
              value={formData.starterCode}
              onChange={handleChange}
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-emerald-400 focus:outline-none focus:border-blue-500 font-mono text-xs"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Solution Code (Internal Validation)</label>
            <textarea
              name="solution"
              value={formData.solution}
              onChange={handleChange}
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-blue-300 focus:outline-none focus:border-blue-500 font-mono text-xs"
            />
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Evaluation Test Cases</label>
              <button
                type="button"
                onClick={addTestCase}
                className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 font-medium"
              >
                <Plus className="w-3.5 h-3.5" /> Add Test Case
              </button>
            </div>
            <div className="space-y-3">
              {formData.testCases.map((tc, index) => (
                <div key={index} className="flex gap-2 items-start bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={tc.input}
                      onChange={(e) => handleTestCaseChange(index, 'input', e.target.value)}
                      placeholder="Input (JS scope evaluation, e.g. nums = [2,7]; target = 9;)"
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-white font-mono focus:border-blue-500"
                      required
                    />
                    <input
                      type="text"
                      value={tc.expectedOutput}
                      onChange={(e) => handleTestCaseChange(index, 'expectedOutput', e.target.value)}
                      placeholder="Expected Output stringified (e.g. [0,1])"
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-emerald-400 font-mono focus:border-blue-500"
                      required
                    />
                  </div>
                  {formData.testCases.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTestCase(index)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              <Save className="w-4 h-4 mr-2" />
              {question ? 'Update Question' : 'Create Question'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default QuestionFormModal;
