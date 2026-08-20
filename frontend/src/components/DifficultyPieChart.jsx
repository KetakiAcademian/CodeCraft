import React from 'react';

/**
 * Interactive SVG Donut / Pie Chart Component
 * 
 * Displays student problem-solving stats by difficulty level (Easy, Medium, Hard).
 * 
 * @param {Object} props
 * @param {number} props.easy - Number of Easy questions solved
 * @param {number} props.medium - Number of Medium questions solved
 * @param {number} props.hard - Number of Hard questions solved
 * @param {number} [props.total] - Optional explicit total count (defaults to easy + medium + hard)
 * @param {string} [props.title] - Card section title
 * @param {'vertical' | 'horizontal'} [props.layout] - Layout orientation
 */
export function DifficultyPieChart({ easy = 0, medium = 0, hard = 0, total, title = 'Difficulty Breakdown', layout = 'vertical' }) {
  // Step 1: Normalize input props to numbers
  const easyCount = Number(easy) || 0;
  const mediumCount = Number(medium) || 0;
  const hardCount = Number(hard) || 0;
  const totalCalculated = easyCount + mediumCount + hardCount;
  const totalQuestions = total !== undefined ? Number(total) : totalCalculated;

  // Step 2: SVG Circle geometry calculation (r = 40 => circumference = 2 * PI * 40 ~ 251.327)
  const radius = 40;
  const circumference = 2 * Math.PI * radius; // ~251.327

  // Step 3: Compute difficulty ratios
  const easyRatio = totalCalculated > 0 ? easyCount / totalCalculated : 0;
  const mediumRatio = totalCalculated > 0 ? mediumCount / totalCalculated : 0;
  const hardRatio = totalCalculated > 0 ? hardCount / totalCalculated : 0;

  // Small visual gap separation between slices
  const gap = totalCalculated > 0 && (easyCount > 0 ? 1 : 0) + (mediumCount > 0 ? 1 : 0) + (hardCount > 0 ? 1 : 0) > 1 ? 2 : 0;

  // Step 4: Compute SVG strokeDasharray slice lengths
  const easyLen = Math.max(0, easyRatio * circumference - gap);
  const mediumLen = Math.max(0, mediumRatio * circumference - gap);
  const hardLen = Math.max(0, hardRatio * circumference - gap);

  // Step 5: Compute SVG strokeDashoffset starting positions
  const easyOffset = 0;
  const mediumOffset = -(easyRatio * circumference);
  const hardOffset = -((easyRatio + mediumRatio) * circumference);

  const isHorizontal = layout === 'horizontal';

  return (
    <div className={`flex ${isHorizontal ? 'flex-col sm:flex-row items-center gap-6' : 'flex-col items-center gap-5'} py-2 w-full overflow-hidden`}>
      {/* SVG Donut Chart */}
      <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90 transform overflow-visible">
          {/* Background Ring */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            className="stroke-slate-800/80"
            strokeWidth="12"
            fill="none"
          />

          {/* Easy Slice (Green) */}
          {easyCount > 0 && (
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="#10b981"
              strokeWidth="12"
              strokeDasharray={`${easyLen} ${circumference - easyLen}`}
              strokeDashoffset={easyOffset}
              strokeLinecap="round"
              fill="none"
              className="transition-all duration-700 ease-out hover:opacity-80"
            />
          )}

          {/* Medium Slice (Amber/Yellow) */}
          {mediumCount > 0 && (
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="#f59e0b"
              strokeWidth="12"
              strokeDasharray={`${mediumLen} ${circumference - mediumLen}`}
              strokeDashoffset={mediumOffset}
              strokeLinecap="round"
              fill="none"
              className="transition-all duration-700 ease-out hover:opacity-80"
            />
          )}

          {/* Hard Slice (Rose/Red) */}
          {hardCount > 0 && (
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="#f43f5e"
              strokeWidth="12"
              strokeDasharray={`${hardLen} ${circumference - hardLen}`}
              strokeDashoffset={hardOffset}
              strokeLinecap="round"
              fill="none"
              className="transition-all duration-700 ease-out hover:opacity-80"
            />
          )}
        </svg>

        {/* Center Total Solved Counter */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-black text-slate-100 leading-none">{totalQuestions}</span>
          <span className="text-[10px] uppercase font-bold text-slate-400 mt-1 tracking-wider">Questions</span>
        </div>
      </div>

      {/* Legend Stats Breakdown */}
      <div className="w-full space-y-2.5">
        {/* Easy Legend */}
        <div className="flex items-center justify-between p-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl hover:border-emerald-500/30 transition-colors text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50 shrink-0" />
            <span className="font-semibold text-emerald-400">Easy</span>
          </div>
          <div className="text-right font-medium">
            <span className="text-slate-100 font-bold">{easyCount}</span>
            <span className="text-slate-400 text-[11px] ml-1">questions</span>
          </div>
        </div>

        {/* Medium Legend */}
        <div className="flex items-center justify-between p-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl hover:border-amber-500/30 transition-colors text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50 shrink-0" />
            <span className="font-semibold text-amber-400">Medium</span>
          </div>
          <div className="text-right font-medium">
            <span className="text-slate-100 font-bold">{mediumCount}</span>
            <span className="text-slate-400 text-[11px] ml-1">questions</span>
          </div>
        </div>

        {/* Hard Legend */}
        <div className="flex items-center justify-between p-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl hover:border-rose-500/30 transition-colors text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50 shrink-0" />
            <span className="font-semibold text-rose-400">Hard</span>
          </div>
          <div className="text-right font-medium">
            <span className="text-slate-100 font-bold">{hardCount}</span>
            <span className="text-slate-400 text-[11px] ml-1">questions</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DifficultyPieChart;
