import React, { useState, useEffect } from 'react';
import { Users, FileCode, CheckCircle, BarChart3, Tag } from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminStatsCard from '../../components/admin/AdminStatsCard';
import { Spinner, Badge, DifficultyPieChart } from '../../components';
import { fetchAdminDashboardStats } from '../../services/adminService';

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await fetchAdminDashboardStats();
        if (data.success) {
          setStats(data.stats);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-950">
        <AdminSidebar />
        <main className="flex-1 flex items-center justify-center">
          <Spinner size="lg" />
        </main>
      </div>
    );
  }

  const acceptanceRate = stats?.totalSubmissions > 0
    ? Math.round((stats.acceptedSubmissions / stats.totalSubmissions) * 100)
    : 0;

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <AdminSidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-white tracking-tight">Platform Analytics & Command Center</h1>
          <p className="text-sm text-slate-400 mt-1">Real-time overview of users, question bank, and submission metrics</p>
        </header>

        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <AdminStatsCard
            title="Total Users"
            value={stats?.totalUsers-1 || 0}
            icon={Users}
            color="blue"
            subtext="Registered practice accounts"
          />
          <AdminStatsCard
            title="Question Bank"
            value={stats?.totalQuestions || 0}
            icon={FileCode}
            color="purple"
            subtext={`${stats?.publishedQuestions || 0} published • ${stats?.draftQuestions || 0} draft`}
          />
          <AdminStatsCard
            title="Total Submissions"
            value={stats?.totalSubmissions || 0}
            icon={BarChart3}
            color="amber"
            subtext={`${stats?.acceptedSubmissions || 0} accepted`}
          />
          <AdminStatsCard
            title="Acceptance Rate"
            value={`${acceptanceRate}%`}
            icon={CheckCircle}
            color="green"
            subtext="Overall submission pass rate"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm overflow-hidden">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-400" />
              Questions by Difficulty
            </h2>
            <DifficultyPieChart
              easy={stats?.questionsByDifficulty?.easy || 0}
              medium={stats?.questionsByDifficulty?.medium || 0}
              hard={stats?.questionsByDifficulty?.hard || 0}
              total={stats?.totalQuestions || 0}
            />
          </div>

          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Tag className="w-4 h-4 text-purple-400" />
              Topic Distribution
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {stats?.questionsByTopic?.map((t) => (
                <div key={t.topic} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300 truncate mr-2">{t.topic}</span>
                  <span className="text-xs font-bold px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded border border-blue-500/20">
                    {t.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-400" />
            Recently Registered Users
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {stats?.recentUsers?.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4 font-semibold text-white">{u.name}</td>
                    <td className="py-3 px-4 text-slate-300">{u.email}</td>
                    <td className="py-3 px-4">
                      <Badge variant={u.role === 'admin' ? 'warning' : 'info'}>
                        {u.role}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboardPage;
