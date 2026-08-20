import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileCode, Users, History, Shield, LogOut, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function AdminSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Question Bank', path: '/admin/questions', icon: FileCode },
    { label: 'User Management', path: '/admin/users', icon: Users },
    { label: 'Submission Logs', path: '/admin/submissions', icon: History },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 min-h-screen flex flex-col justify-between p-4 select-none">
      <div>
        {/* Header Branding */}
        <div className="flex items-center gap-3 px-3 py-4 mb-6 border-b border-slate-800/80">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wider uppercase">Admin Control</h2>
            <p className="text-xs text-blue-400 font-medium">LeetCode Studio</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Info & Back to Practice Platform */}
      <div className="space-y-3 pt-4 border-t border-slate-800/80">
        <NavLink
          to="/dashboard"
          className="flex items-center justify-center gap-2 w-full py-2 px-3 bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-medium border border-slate-700/50 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Practice Mode</span>
        </NavLink>

        <div className="flex items-center justify-between px-2 pt-2 text-xs">
          <div className="truncate max-w-[130px]">
            <p className="font-semibold text-slate-200 truncate">{user?.name || 'Administrator'}</p>
            <p className="text-slate-500 truncate text-[10px]">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-1.5 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-md transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default AdminSidebar;
