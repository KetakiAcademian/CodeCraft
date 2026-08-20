import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Code2, 
  TrendingUp, 
  ChevronRight,
  Sparkles,
  X
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Problems', path: '/problems', icon: Code2, badge: 'Java, Python, JS' },
  { name: 'Progress', path: '/progress', icon: TrendingUp },
];

export function Sidebar({ isMobileOpen, onCloseMobile }) {
  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`
          fixed lg:sticky top-0 lg:top-16 z-50 lg:z-20
          h-screen lg:h-[calc(100vh-4rem)] w-64
          bg-slate-900/90 lg:bg-slate-900/50 backdrop-blur-md
          border-r border-slate-800/80
          flex flex-col justify-between
          transition-transform duration-200 ease-in-out
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="p-4 space-y-6 flex-1 overflow-y-auto">
          {/* Mobile Header Inside Drawer */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 lg:hidden">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-indigo-600/20 text-indigo-400 rounded-lg border border-indigo-500/30">
                <Code2 className="w-4 h-4" />
              </div>
              <span className="font-bold text-sm bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                CodeCraft Navigation
              </span>
            </div>

            <button
              onClick={onCloseMobile}
              className="p-1 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Platform Menu
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onCloseMobile}
                  className={({ isActive }) => `
                    group flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium
                    transition-all duration-150
                    ${isActive
                      ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 shadow-sm font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                    <span>{item.name}</span>
                  </div>

                  {item.badge ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
                      {item.badge}
                    </span>
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-slate-500" />
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Card */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/30">
          <div className="p-3 bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-500/20 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Practice Platform</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Solve Java, Python, and JS problems with instant code execution.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
