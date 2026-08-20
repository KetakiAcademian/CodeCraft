import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  CheckCircle2,
  Target,
  Flame,
  Trophy,
  Calendar,
  Code2,
  BookOpen,
  ArrowRight,
  Sparkles,
  BarChart2
} from 'lucide-react';
import {
  SectionHeading,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardBody,
  Badge,
  Button,
  Skeleton,
  DifficultyPieChart
} from '../components';
import { useAuth } from '../context/AuthContext';
import { getUserProgressApi } from '../services';

export function ProgressPage() {
  const { progressData: contextProgress } = useAuth();
  const [loading, setLoading] = useState(!contextProgress);
  const [progressData, setProgressData] = useState(contextProgress || null);

  useEffect(() => {
    let isMounted = true;

    if (contextProgress && !progressData) {
      setProgressData(contextProgress);
      setLoading(false);
    }

    const loadProgress = async () => {
      try {
        if (!contextProgress && !progressData) {
          setLoading(true);
        }
        const res = await getUserProgressApi();
        if (isMounted && res?.success && res?.progress) {
          setProgressData(res.progress);
        }
      } catch (err) {
        console.warn('[ProgressPage] Error fetching user analytics:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProgress();

    return () => {
      isMounted = false;
    };
  }, []);

  // Metrics extracted from backend API with 174 database fallback
  const totalSolved = progressData?.totalSolved ?? 0;
  const totalQuestionsInDb = progressData?.totalQuestionsInDb || 174;
  const totalAttempted = progressData?.totalAttempted ?? 0;
  const totalSubmissions = progressData?.totalSubmissions ?? 0;
  const accuracy = progressData?.accuracy ?? 0;
  const currentStreak = progressData?.currentStreak ?? 0;
  const longestStreak = progressData?.longestStreak ?? 0;
  const activeDatesCount = (progressData?.activeDates || []).length;

  const totalByDifficulty = progressData?.totalByDifficulty || { easy: 58, medium: 58, hard: 58 };
  const solvedByDifficulty = progressData?.difficultyBreakdown || { easy: 0, medium: 0, hard: 0 };

  const totalByLanguage = progressData?.totalByLanguage || {
    java: totalQuestionsInDb,
    python: totalQuestionsInDb,
    javascript: totalQuestionsInDb,
  };
  const solvedByLanguage = progressData?.solvedByLanguage || { java: 0, python: 0, javascript: 0 };

  const recentSubmissions = progressData?.recentSubmissions || [];

  return (
    <div className="space-y-8 pb-12">
      <SectionHeading
        title="Platform Analytics & Progress"
        subtitle="Detailed metrics across your solved problems, accuracy rate, daily streaks, and submission records."
        badge={<Badge variant="success">Live Analysis</Badge>}
      />

      {/* Top 6 KPI Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton variant="card" count={6} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Total Solved */}
          <Card variant="default">
            <CardBody className="p-5 flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-slate-400">Total Questions Solved</div>
                <div className="text-2xl font-black text-slate-100 mt-1">
                  {totalSolved} <span className="text-xs text-slate-500 font-normal">/ {totalQuestionsInDb}</span>
                </div>
                <div className="text-[11px] text-emerald-400 mt-1 font-medium">
                  {totalQuestionsInDb > 0 ? Math.round((totalSolved / totalQuestionsInDb) * 100) : 0}% Progress
                </div>
              </div>
              <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </CardBody>
          </Card>

          {/* Accuracy Rate */}
          <Card variant="default">
            <CardBody className="p-5 flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-slate-400">Accuracy Rate</div>
                <div className="text-2xl font-black text-slate-100 mt-1">{accuracy}%</div>
                <div className="text-[11px] text-cyan-400 mt-1 font-medium">Overall Pass Ratio</div>
              </div>
              <div className="p-3 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-xl">
                <Target className="w-6 h-6" />
              </div>
            </CardBody>
          </Card>

          {/* Total Submissions */}
          <Card variant="default">
            <CardBody className="p-5 flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-slate-400">Total Code Submissions</div>
                <div className="text-2xl font-black text-slate-100 mt-1">{totalSubmissions}</div>
                <div className="text-[11px] text-indigo-400 mt-1 font-medium">{totalAttempted} Unique Attempted</div>
              </div>
              <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl">
                <BarChart2 className="w-6 h-6" />
              </div>
            </CardBody>
          </Card>

          {/* Current Streak */}
          <Card variant="default">
            <CardBody className="p-5 flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-slate-400">Current Streak</div>
                <div className="text-2xl font-black text-amber-400 mt-1 flex items-center gap-1.5">
                  <Flame className="w-5 h-5 fill-amber-400" /> {currentStreak} Days
                </div>
                <div className="text-[11px] text-amber-400 mt-1 font-medium">Active Consecutive Practice</div>
              </div>
              <div className="p-3 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-xl">
                <Flame className="w-6 h-6" />
              </div>
            </CardBody>
          </Card>

          {/* Longest Streak */}
          <Card variant="default">
            <CardBody className="p-5 flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-slate-400">Longest Record Streak</div>
                <div className="text-2xl font-black text-indigo-300 mt-1 flex items-center gap-1.5">
                  <Trophy className="w-5 h-5" /> {longestStreak} Days
                </div>
                <div className="text-[11px] text-indigo-400 mt-1 font-medium">Personal Best Record</div>
              </div>
              <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl">
                <Trophy className="w-6 h-6" />
              </div>
            </CardBody>
          </Card>

          {/* Total Active Days */}
          <Card variant="default">
            <CardBody className="p-5 flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-slate-400">Active Coding Days</div>
                <div className="text-2xl font-black text-slate-100 mt-1 flex items-center gap-1.5">
                  <Calendar className="w-5 h-5 text-emerald-400" /> {activeDatesCount} Days
                </div>
                <div className="text-[11px] text-emerald-400 mt-1 font-medium">Days Solved</div>
              </div>
              <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
                <Calendar className="w-6 h-6" />
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Difficulty & Language Mastery Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Difficulty Tier Analysis */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <div>
              <CardTitle>Difficulty Breakdown</CardTitle>
              <CardDescription>Problems solved per difficulty level in MongoDB</CardDescription>
            </div>
          </CardHeader>

          <CardBody className="space-y-5">
            <DifficultyPieChart
              easy={solvedByDifficulty.easy || 0}
              medium={solvedByDifficulty.medium || 0}
              hard={solvedByDifficulty.hard || 0}
            />
          </CardBody>
        </Card>

        {/* Language Proficiency Analysis */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <div>
              <CardTitle>Language Breakdown</CardTitle>
              <CardDescription>Progress across supported programming languages</CardDescription>
            </div>
          </CardHeader>

          <CardBody className="space-y-5">
            {[
              { name: 'Java', solved: solvedByLanguage.java || 0, total: totalByLanguage.java || totalQuestionsInDb || 0, variant: 'java' },
              { name: 'Python', solved: solvedByLanguage.python || 0, total: totalByLanguage.python || totalQuestionsInDb || 0, variant: 'python' },
              { name: 'JavaScript', solved: solvedByLanguage.javascript || 0, total: totalByLanguage.javascript || totalQuestionsInDb || 0, variant: 'javascript' },
            ].map((lang) => {
              const pct = lang.total > 0 ? Math.round((lang.solved / lang.total) * 100) : 0;
              return (
                <div key={lang.name} className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Badge variant={lang.variant}>{lang.name}</Badge>
                      <span className="text-slate-300 font-medium">{lang.solved} of {lang.total} solved</span>
                    </div>
                    <span className="text-indigo-400 font-semibold">{pct}%</span>
                  </div>

                  <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </CardBody>
        </Card>

      </div>

      {/* Submission Log Table */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Submission History Log</CardTitle>
            <CardDescription>Your complete code execution and verdict history</CardDescription>
          </div>
        </CardHeader>

        <CardBody className="p-0">
          {recentSubmissions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/60 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3.5 font-semibold">Question Title</th>
                    <th className="px-6 py-3.5 font-semibold">Language</th>
                    <th className="px-6 py-3.5 font-semibold">Status</th>
                    <th className="px-6 py-3.5 font-semibold">Runtime</th>
                    <th className="px-6 py-3.5 font-semibold">Submitted At</th>
                    <th className="px-6 py-3.5 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {recentSubmissions.map((sub) => {
                    const qTitle = sub.questionId?.title || 'Coding Question';
                    const targetId = sub.questionId?.slug || sub.questionId?._id || 'java-two-sum';
                    const lang = sub.language || 'java';
                    const status = sub.status || 'Passed';

                    let badgeVariant = 'success';
                    const sLower = (status || '').toLowerCase();
                    if (sLower.includes('fail') || sLower.includes('error') || sLower.includes('timeout') || sLower.includes('wrong')) {
                      badgeVariant = 'danger';
                    } else if (sLower.includes('progress')) {
                      badgeVariant = 'warning';
                    }

                    const dateStr = sub.createdAt ? new Date(sub.createdAt).toLocaleString() : 'N/A';

                    return (
                      <tr key={sub._id || Math.random()} className="hover:bg-slate-900/50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-slate-100">
                          <Link to={`/ide/${targetId}`} className="hover:text-indigo-400 transition-colors flex items-center gap-2">
                            <Code2 className="w-4 h-4 text-slate-400" />
                            {qTitle}
                          </Link>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={lang}>{lang}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={badgeVariant}>{status}</Badge>
                        </td>
                        <td className="px-6 py-4 font-mono text-slate-400">
                          {sub.runtime ? `${sub.runtime} ms` : 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-slate-400">
                          {dateStr}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link to={`/ide/${targetId}`}>
                            <Button size="sm" variant="outline">
                              Retry
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400">
              No code submissions recorded yet. Solve problems in the IDE to view analysis here.
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
