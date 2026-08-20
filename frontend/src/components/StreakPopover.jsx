import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Flame, 
  Trophy, 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  Zap, 
  ArrowRight, 
  ShieldCheck, 
  X,
  Sparkles
} from 'lucide-react';
import { Badge, Button } from './index';

export function StreakPopover({ isOpen, onClose, progressData, loading }) {
  const navigate = useNavigate();

  // Extract progress metrics or fallback to defaults
  const currentStreak = progressData?.currentStreak ?? 0;
  const longestStreak = progressData?.longestStreak ?? Math.max(currentStreak, 1);
  const activeDates = useMemo(() => new Set(progressData?.activeDates || []), [progressData]);
  const todayCompleted = progressData?.todayCompleted ?? false;
  const dailyChallenge = progressData?.dailyChallenge ?? null;

  // Calendar generation for current month
  const calendarDays = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sun, 1 = Mon ...
    const totalDays = lastDayOfMonth.getDate();

    const daysArray = [];

    // Empty padding slots for days before 1st of month
    for (let i = 0; i < startingDayOfWeek; i++) {
      daysArray.push({ type: 'empty', id: `empty-${i}` });
    }

    // Days of current month
    for (let day = 1; day <= totalDays; day++) {
      const monthStr = String(month + 1).padStart(2, '0');
      const dayStr = String(day).padStart(2, '0');
      const dateStr = `${year}-${monthStr}-${dayStr}`;

      const isToday = day === now.getDate();
      const isPast = day < now.getDate();
      const isFuture = day > now.getDate();
      const isActive = activeDates.has(dateStr);

      daysArray.push({
        type: 'day',
        dayNumber: day,
        dateStr,
        isToday,
        isPast,
        isFuture,
        isActive,
        id: dateStr,
      });
    }

    return daysArray;
  }, [activeDates]);

  if (!isOpen) return null;

  const currentMonthName = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });

  const handleSolveChallenge = () => {
    onClose();
    if (dailyChallenge) {
      const targetId = dailyChallenge.slug || dailyChallenge._id;
      navigate(`/ide/${targetId}`);
    } else {
      navigate('/problems');
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-xs" 
        onClick={onClose} 
      />

      {/* Popover Dropdown Container */}
      <div className="absolute right-0 top-full mt-2 z-50 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100 animate-in fade-in zoom-in-95 duration-150">
        {/* Header Banner */}
        <div className="p-4 bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-slate-900 border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl shadow-lg shadow-amber-500/30 text-slate-950 font-extrabold flex items-center justify-center">
              <Flame className="w-6 h-6 fill-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-slate-100 tracking-tight">
                  {currentStreak} Day Streak
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  {todayCompleted ? 'Active 🔥' : 'Pending ⏳'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {todayCompleted
                  ? 'Awesome! You solved a problem today.'
                  : 'Solve 1 problem today to extend your streak!'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Key Metrics */}
          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 bg-slate-950/70 border border-slate-800/80 rounded-xl text-center">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Current</div>
              <div className="text-lg font-black text-amber-400 flex items-center justify-center gap-1 mt-0.5">
                <Flame className="w-4 h-4 fill-amber-400" /> {currentStreak}
              </div>
            </div>

            <div className="p-2.5 bg-slate-950/70 border border-slate-800/80 rounded-xl text-center">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Longest</div>
              <div className="text-lg font-black text-indigo-400 flex items-center justify-center gap-1 mt-0.5">
                <Trophy className="w-4 h-4" /> {longestStreak}
              </div>
            </div>

            <div className="p-2.5 bg-slate-950/70 border border-slate-800/80 rounded-xl text-center">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Active Days</div>
              <div className="text-lg font-black text-emerald-400 flex items-center justify-center gap-1 mt-0.5">
                <CalendarIcon className="w-4 h-4" /> {activeDates.size}
              </div>
            </div>
          </div>

          {/* Monthly Activity Heatmap Grid */}
          <div className="space-y-2.5 bg-slate-950/50 border border-slate-800/80 p-3 rounded-xl">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                <CalendarIcon className="w-3.5 h-3.5 text-amber-400" /> {currentMonthName}
              </span>
              <span className="text-[11px] text-slate-400">
                {activeDates.size} days solved
              </span>
            </div>

            {/* Day Header Labels */}
            <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-500 tracking-wider uppercase">
              <span>S</span>
              <span>M</span>
              <span>T</span>
              <span>W</span>
              <span>T</span>
              <span>F</span>
              <span>S</span>
            </div>

            {/* Calendar Tile Days */}
            <div className="grid grid-cols-7 gap-1.5 pt-1">
              {calendarDays.map((item) => {
                if (item.type === 'empty') {
                  return <div key={item.id} className="h-7 rounded-lg" />;
                }

                const { dayNumber, isToday, isActive, isFuture } = item;

                let tileStyle = 'bg-slate-900 border-slate-800/80 text-slate-400';
                if (isActive) {
                  tileStyle = 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-bold shadow-sm shadow-emerald-950';
                }
                if (isToday) {
                  if (isActive) {
                    tileStyle = 'bg-emerald-500 text-slate-950 font-black ring-2 ring-emerald-400 shadow-md shadow-emerald-500/30';
                  } else {
                    tileStyle = 'bg-amber-500/20 border-2 border-amber-400 text-amber-300 font-extrabold animate-pulse';
                  }
                } else if (isFuture) {
                  tileStyle = 'bg-slate-950/40 border-slate-900 text-slate-700 opacity-60';
                }

                return (
                  <div
                    key={item.id}
                    title={isToday ? `Today (${item.dateStr}) - ${isActive ? 'Solved' : 'Pending'}` : item.dateStr}
                    className={`h-7 rounded-lg border flex items-center justify-center text-xs transition-all ${tileStyle}`}
                  >
                    {isActive ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      dayNumber
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Daily Challenge Action */}
          <div className="p-3 bg-gradient-to-r from-indigo-950/70 to-slate-950 border border-indigo-500/30 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-indigo-300 font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Daily Problem Challenge
              </div>
              {dailyChallenge && (
                <Badge variant={dailyChallenge.difficulty}>{dailyChallenge.difficulty}</Badge>
              )}
            </div>

            <div className="text-xs font-bold text-slate-100 truncate">
              {dailyChallenge?.title || 'Solve Today\'s Featured Question'}
            </div>

            <Button
              variant="primary"
              size="sm"
              className="w-full justify-center shadow-md shadow-indigo-600/30"
              icon={ArrowRight}
              iconPosition="right"
              onClick={handleSolveChallenge}
            >
              {todayCompleted ? 'Practice Another Question' : 'Solve Daily Challenge'}
            </Button>
          </div>

          {/* LeetCode Streak Freeze Badge Footer */}
          <div className="flex items-center justify-between px-2 pt-1 text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-cyan-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" /> Streak Saver Protected
            </span>
            <span className="text-slate-500">LeetCode Streak System</span>
          </div>
        </div>
      </div>
    </>
  );
}
