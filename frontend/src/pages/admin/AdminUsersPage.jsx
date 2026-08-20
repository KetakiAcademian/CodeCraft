import React, { useState, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Spinner, Input, Button, Modal } from '../../components';
import { fetchAdminUsers, updateUserRoleApi, toggleBlockUserApi } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const [targetUserRole, setTargetUserRole] = useState(null);
  const [newRole, setNewRole] = useState('');
  const [isUpdatingRole, setIsUpdatingRole] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 15,
        search: searchTerm,
        role: roleFilter,
      };
      const data = await fetchAdminUsers(params);
      if (data.success) {
        setUsers(data.users);
        setTotalPages(data.totalPages);
        setTotalUsers(data.totalUsers);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch user directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [page, roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadUsers();
  };

  const handleRoleChangeRequest = (u, role) => {
    if (u._id === currentUser?._id && role !== 'admin') {
      alert('Safety Lock: You cannot remove administrator privileges from your own active session.');
      return;
    }
    setTargetUserRole(u);
    setNewRole(role);
  };

  const confirmRoleUpdate = async () => {
    if (!targetUserRole || !newRole) return;
    setIsUpdatingRole(true);
    try {
      await updateUserRoleApi(targetUserRole._id, newRole);
      setTargetUserRole(null);
      loadUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user role.');
    } finally {
      setIsUpdatingRole(false);
    }
  };

  const handleToggleBlock = async (u) => {
    if (u._id === currentUser?._id) {
      alert('Safety Lock: You cannot suspend your own admin account.');
      return;
    }
    if (!window.confirm(`Are you sure you want to ${u.isBlocked ? 'unblock' : 'block'} user ${u.email}?`)) {
      return;
    }
    try {
      await toggleBlockUserApi(u._id);
      loadUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle user block status.');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <AdminSidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-white tracking-tight">User Management Directory</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage user roles, check practice progress metrics, and enforce security policies ({totalUsers} total registered)
          </p>
        </header>

        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs">
            {error}
          </div>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-3">
            <div className="flex-1">
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search user by name or email..."
                icon={Search}
              />
            </div>
            <Button type="submit" variant="secondary">
              Search
            </Button>
          </form>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 capitalize"
          >
            <option value="all">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-12 flex justify-center">
              <Spinner size="lg" />
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              No registered users found matching query.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Solved Questions</th>
                  <th className="py-3.5 px-4">Total Submissions</th>
                  <th className="py-3.5 px-4">Joined Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold">
                          {u.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <div className="font-bold text-white text-sm">{u.name}</div>
                          <div className="text-slate-400 text-[11px]">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChangeRequest(u, e.target.value)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-md border focus:outline-none ${
                          u.role === 'admin'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        }`}
                      >
                        <option value="user" className="bg-slate-900 text-white">
                          user
                        </option>
                        <option value="admin" className="bg-slate-900 text-white">
                          admin
                        </option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-mono">
                      <span className="text-emerald-400 font-bold">{u.solvedCount || 0}</span> solved
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-mono">
                      {u.submissionCount || 0} submissions
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleToggleBlock(u)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium border transition ${
                          u.isBlocked
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20'
                        }`}
                      >
                        {u.isBlocked ? 'Unblock User' : 'Block User'}
                      </button>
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

        <Modal
          isOpen={Boolean(targetUserRole)}
          onClose={() => setTargetUserRole(null)}
          title="Confirm Role Change"
        >
          <div className="p-4 space-y-4 text-slate-300 text-sm">
            <p>
              Are you sure you want to change the access role for user{' '}
              <strong className="text-white">{targetUserRole?.email}</strong> from{' '}
              <span className="text-amber-400 font-mono">{targetUserRole?.role}</span> to{' '}
              <span className="text-blue-400 font-mono">{newRole}</span>?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setTargetUserRole(null)}>
                Cancel
              </Button>
              <Button onClick={confirmRoleUpdate} disabled={isUpdatingRole}>
                {isUpdatingRole ? 'Updating Role...' : 'Confirm Role Update'}
              </Button>
            </div>
          </div>
        </Modal>
      </main>
    </div>
  );
}

export default AdminUsersPage;
