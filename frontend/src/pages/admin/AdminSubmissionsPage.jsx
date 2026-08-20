import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Spinner, Badge, Button } from '../../components';
import { fetchAdminSubmissions } from '../../services/adminService';

export function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalSubmissions, setTotalSubmissions] = useState(0);

  const loadSubmissions = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 20,
        status: statusFilter,
        language: languageFilter,
      };
      const data = await fetchAdminSubmissions(params);
      if (data.success) {
        setSubmissions(data.submissions);
        setTotalPages(data.totalPages);
        setTotalSubmissions(data.totalSubmissions);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch platform submission logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubmissions();
  }, [page, statusFilter, languageFilter]);

  const getStatusBadge = (status) => {
    const sLower = (status || '').toLowerCase();
    if (sLower === 'passed' || sLower === 'accepted') {
      return <Badge variant="success">{status}</Badge>;
    }
    if (sLower.includes('fail') || sLower.includes('error') || sLower.includes('timeout') || sLower.includes('wrong')) {
      return <Badge variant="danger">{status}</Badge>;
    }
    if (sLower.includes('progress')) {
      return <Badge variant="warning">{status}</Badge>;
    }
    return <Badge variant="danger">{status}</Badge>;
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <AdminSidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-white tracking-tight">Real-Time Submission Monitoring</h1>
          <p className="text-sm text-slate-400 mt-1">
            Audit live code executions across all platform users ({totalSubmissions} recorded)
          </p>
        </header>

        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs">
            {error}
          </div>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-6 flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-400">Execution Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-blue-500 capitalize"
            >
              <option value="all">All Statuses</option>
              <option value="Passed">Passed</option>
              <option value="Failed">Failed</option>
              <option value="Error">Error</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-400">Language:</span>
            <select
              value={languageFilter}
              onChange={(e) => {
                setLanguageFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-blue-500 capitalize"
            >
              <option value="all">All Languages</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
            </select>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-12 flex justify-center">
              <Spinner size="lg" />
            </div>
          ) : submissions.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              No submission records found.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Problem</th>
                  <th className="py-3.5 px-4">Language</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Runtime</th>
                  <th className="py-3.5 px-4">Submitted At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {submissions.map((sub) => (
                  <tr key={sub._id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4 font-sans">
                      <div className="font-semibold text-white">{sub.userId?.name || 'Anonymous User'}</div>
                      <div className="text-slate-500 text-[10px]">{sub.userId?.email || 'N/A'}</div>
                    </td>
                    <td className="py-3.5 px-4 font-sans">
                      <div className="font-semibold text-blue-400">{sub.questionId?.title || 'Unknown Question'}</div>
                    </td>
                    <td className="py-3.5 px-4 capitalize text-slate-300">
                      {sub.language}
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(sub.status)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {sub.runtime ? `${sub.runtime} ms` : 'N/A'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-sans text-xs">
                      {new Date(sub.createdAt).toLocaleString()}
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
      </main>
    </div>
  );
}

export default AdminSubmissionsPage;
