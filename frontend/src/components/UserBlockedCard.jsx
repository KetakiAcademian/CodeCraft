import React from 'react';
import { ShieldAlert, LogOut, Mail, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './Button';
import { Badge } from './Badge';

export function UserBlockedCard() {
  const { user, logout } = useAuth();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-4 sm:p-6">
      <div className="w-full max-w-lg bg-slate-900/90 border border-rose-500/30 rounded-3xl p-8 sm:p-10 text-center space-y-6 shadow-2xl relative overflow-hidden animate-fadeIn">
        {/* Subtle background glow accent */}
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Shield Icon Header */}
        <div className="mx-auto w-20 h-20 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-3xl flex items-center justify-center shadow-inner relative">
          <ShieldAlert className="w-10 h-10 animate-pulse" />
        </div>

        {/* Badge & Title */}
        <div className="space-y-2">
          <Badge variant="danger" size="md">
            ACCOUNT SUSPENDED
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
            Access Restricted
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed max-w-sm mx-auto">
            Your account has been suspended by a platform administrator. You can no longer solve practice questions, execute code, or submit solutions.
          </p>
        </div>

        {/* Account Details */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 text-left space-y-2.5 text-xs text-slate-300">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-2 font-medium">
              <UserIcon className="w-3.5 h-3.5 text-slate-500" /> Account Name:
            </span>
            <span className="font-bold text-slate-100">{user?.name || 'Student Account'}</span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-800/80 pt-2">
            <span className="text-slate-400 flex items-center gap-2 font-medium">
              <Mail className="w-3.5 h-3.5 text-slate-500" /> Email:
            </span>
            <span className="font-semibold text-slate-300">{user?.email || 'N/A'}</span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-800/80 pt-2">
            <span className="text-slate-400 font-medium">Status:</span>
            <span className="text-rose-400 font-bold flex items-center gap-1">
              ● Blocked / Suspended
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <Button
            variant="danger"
            size="lg"
            className="w-full py-3.5 font-bold shadow-lg shadow-rose-600/20"
            icon={LogOut}
            onClick={logout}
          >
            Log Out & Return to Login
          </Button>
        </div>
      </div>
    </div>
  );
}

export default UserBlockedCard;
