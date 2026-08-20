import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit3, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import QuestionFormModal from '../../components/admin/QuestionFormModal';
import { Spinner, Badge, Input, Button, Modal } from '../../components';
import {
  fetchAdminQuestions,
  createQuestionApi,
  updateQuestionApi,
  deleteQuestionApi,
} from '../../services/adminService';

const TOPIC_LIST = [
  'All Topics', 'Arrays', 'Strings', 'Linked Lists', 'Stack', 'Queue', 'Hashing',
  'Binary Search', 'Trees', 'Graphs', 'Dynamic Programming', 'Greedy', 'Recursion & Backtracking'
];

export function AdminQuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('All Topics');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(0);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 15,
        search: searchTerm,
        topic: selectedTopic === 'All Topics' ? 'all' : selectedTopic,
        difficulty: selectedDifficulty,
        status: selectedStatus,
      };
      const data = await fetchAdminQuestions(params);
      if (data.success) {
        setQuestions(data.questions);
        setTotalPages(data.totalPages);
        setTotalQuestions(data.totalQuestions);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch question bank.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, [page, selectedTopic, selectedDifficulty, selectedStatus]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadQuestions();
  };

  const handleCreateSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingQuestion) {
        await updateQuestionApi(editingQuestion._id, formData);
      } else {
        await createQuestionApi(formData);
      }
      setIsFormOpen(false);
      setEditingQuestion(null);
      loadQuestions();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save question.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteQuestionApi(deleteTarget._id);
      setDeleteTarget(null);
      loadQuestions();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete question.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <AdminSidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Question Bank Management</h1>
            <p className="text-sm text-slate-400 mt-1">
              Create, edit, inspect test cases, and publish coding problems ({totalQuestions} total)
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingQuestion(null);
              setIsFormOpen(true);
            }}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add New Problem
          </Button>
        </header>

        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs">
            {error}
          </div>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-6 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex gap-3">
            <div className="flex-1">
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search problems by title, description, or tags..."
                icon={Search}
              />
            </div>
            <Button type="submit" variant="secondary">
              Search
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800/80 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-400">Topic:</span>
              <select
                value={selectedTopic}
                onChange={(e) => {
                  setSelectedTopic(e.target.value);
                  setPage(1);
                }}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-blue-500"
              >
                {TOPIC_LIST.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-400">Difficulty:</span>
              <select
                value={selectedDifficulty}
                onChange={(e) => {
                  setSelectedDifficulty(e.target.value);
                  setPage(1);
                }}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-blue-500 capitalize"
              >
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-400">Status:</span>
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setPage(1);
                }}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-blue-500 capitalize"
              >
                <option value="all">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-12 flex justify-center">
              <Spinner size="lg" />
            </div>
          ) : questions.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              No questions found matching your filter criteria.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Problem</th>
                  <th className="py-3.5 px-4">Topic</th>
                  <th className="py-3.5 px-4">Difficulty</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Test Cases</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {questions.map((q) => (
                  <tr key={q._id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-sm">{q.title}</div>
                      <div className="text-[11px] text-slate-500 font-mono">/ide/{q._id}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded-md font-medium border border-slate-700/50">
                        {q.topic || 'Arrays'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          q.difficulty === 'easy'
                            ? 'success'
                            : q.difficulty === 'medium'
                            ? 'warning'
                            : 'error'
                        }
                      >
                        {q.difficulty}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          q.status === 'draft'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        }`}
                      >
                        {q.status === 'draft' ? 'Draft' : 'Published'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-mono">
                      {q.testCases?.length || 0} cases
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditingQuestion(q);
                            setIsFormOpen(true);
                          }}
                          className="p-1.5 text-blue-400 hover:text-white hover:bg-blue-600/20 rounded-lg transition"
                          title="Edit Problem"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(q)}
                          className="p-1.5 text-rose-400 hover:text-white hover:bg-rose-600/20 rounded-lg transition"
                          title="Delete Problem"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 text-xs">
              <span className="text-slate-400 font-medium">
                Page <strong className="text-white">{page}</strong> of <strong className="text-white">{totalPages}</strong>
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </div>

        <QuestionFormModal
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleCreateSubmit}
          question={editingQuestion}
          isSubmitting={isSubmitting}
        />

        <Modal
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Confirm Question Deletion"
        >
          <div className="p-4 space-y-4 text-slate-300 text-sm">
            <p>
              Are you sure you want to permanently delete{' '}
              <strong className="text-white">"{deleteTarget?.title}"</strong>?
            </p>
            <p className="text-xs text-rose-400 bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">
              Warning: This action cannot be undone. Any existing user submission records referencing this question ID will remain in the database logs.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleDeleteConfirm} disabled={isDeleting}>
                {isDeleting ? 'Deleting...' : 'Delete Question'}
              </Button>
            </div>
          </div>
        </Modal>
      </main>
    </div>
  );
}

export default AdminQuestionsPage;
