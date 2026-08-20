import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  CheckCircle2,
  Zap,
  ArrowRight,
  BookOpen,
  Play
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardBody,
  CardFooter,
  Badge,
  Button,
  Skeleton
} from '../components';
import { useAuth } from '../context/AuthContext';
import { getUserProgressApi } from '../services';

export function DashboardPage() {
  const { user: authUser, progressData: contextProgress } = useAuth();

  const [progressData, setProgressData] = useState(contextProgress || null);
  const [loading, setLoading] = useState(!contextProgress);

  useEffect(() => {
    let isMounted = true;

    // Sync with AuthContext progress data if updated
    if (contextProgress) {
      setProgressData(contextProgress);
      setLoading(false);
      return;
    }

    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const res = await getUserProgressApi();
        if (isMounted && res?.success && res?.progress) {
          setProgressData(res.progress);
        }
      } catch (err) {
        console.warn('[DashboardPage] Failed to fetch user progress analytics:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, [authUser?.solvedQuestions?.length, contextProgress]);

  const displayName = authUser?.name || 'Developer';

  // Metrics extracted from backend API with 174 questions database fallback
  const totalSolved = progressData?.totalSolved ?? 0;
  const totalQuestionsInDb = progressData?.totalQuestionsInDb || 174;
  const totalAttempted = progressData?.totalAttempted ?? 0;
  const totalSubmissions = progressData?.totalSubmissions ?? 0;

  // Language Breakdown Data (Synced with MongoDB)
  const totalByLanguage = progressData?.totalByLanguage || {
    java: totalQuestionsInDb,
    python: totalQuestionsInDb,
    javascript: totalQuestionsInDb,
  };
  const solvedByLanguage = progressData?.solvedByLanguage || { java: 0, python: 0, javascript: 0 };

  const languageConfigs = [
    {
      id: 'java',
      name: 'Java',
      slug: 'java',
      badgeVariant: 'java',
      tagline: 'Master object-oriented programming, data structures, and algorithm complexity in Java.',
      solvedCount: solvedByLanguage.java || 0,
      totalQuestions: totalByLanguage.java !== undefined ? totalByLanguage.java : 10,
    },
    {
      id: 'python',
      name: 'Python',
      slug: 'python',
      badgeVariant: 'python',
      tagline: 'Build clean, high-performance solution algorithms using Python syntax and standard libraries.',
      solvedCount: solvedByLanguage.python || 0,
      totalQuestions: totalByLanguage.python !== undefined ? totalByLanguage.python : 10,
    },
    {
      id: 'javascript',
      name: 'JavaScript',
      slug: 'javascript',
      badgeVariant: 'javascript',
      tagline: 'Practice modern ES6+, array manipulation, recursion, and dynamic programming in JS.',
      solvedCount: solvedByLanguage.javascript || 0,
      totalQuestions: totalByLanguage.javascript !== undefined ? totalByLanguage.javascript : 10,
    },
  ];



  // Recent Submissions List
  const recentSubmissions = progressData?.recentSubmissions || [];

  return (
    <div className="space-y-8 pb-10">

      {/* 1. Welcome Banner Section */}
      <section className="relative overflow-hidden p-6 md:p-8 bg-gradient-to-r from-indigo-950/60 via-slate-900 to-slate-900 border border-indigo-500/20 rounded-2xl shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/30 rounded-full text-xs font-semibold text-indigo-300">
              CodeCraft Real-Time Analytics
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">
              Welcome back, <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">{displayName}</span> 👋
            </h1>
            <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
              {totalSolved > 0
                ? `You have successfully solved ${totalSolved} out of ${totalQuestionsInDb} coding challenges!`
                : 'Ready to level up your programming skills? Pick a challenge below to get started!'}
            </p>
          </div>
        </div>

        {/* Background glow element */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      </section>

      {/* 2. Platform Overall Progress Section */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400" /> Platform Progress & Analysis
        </h2>

        {loading ? (
          <Skeleton variant="card" className="h-28" />
        ) : (
          <Card className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/30 border-slate-800 shadow-xl overflow-hidden">
            <CardBody className="p-6 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800/80 gap-6 md:gap-0">
              
              {/* Stat 1: Total Solved */}
              <div className="md:pr-8 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Solved</div>
                      <div className="text-2xl font-extrabold text-slate-100 mt-0.5">
                        {totalSolved} <span className="text-xs text-slate-500 font-medium">/ {totalQuestionsInDb} Questions</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full shrink-0">
                    {totalQuestionsInDb > 0 ? Math.round((totalSolved / totalQuestionsInDb) * 100) : 0}% Completed
                  </span>
                </div>

                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                    style={{ width: `${totalQuestionsInDb > 0 ? Math.round((totalSolved / totalQuestionsInDb) * 100) : 0}%` }}
                  />
                </div>
              </div>

              {/* Stat 2: Questions Attempted */}
              <div className="md:pl-8 pt-4 md:pt-0 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Questions Attempted</div>
                      <div className="text-2xl font-extrabold text-slate-100 mt-0.5">
                        {totalAttempted} <span className="text-xs text-slate-500 font-medium">Unique Tried</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 rounded-full shrink-0">
                    Active Practice
                  </span>
                </div>

                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-blue-400 rounded-full transition-all duration-500"
                    style={{ width: `${totalQuestionsInDb > 0 ? Math.min(100, Math.round((totalAttempted / totalQuestionsInDb) * 100)) : 0}%` }}
                  />
                </div>
              </div>

            </CardBody>
          </Card>
        )}
      </section>

      {/* 3. Programming Language Cards (Enhanced Larger Layout) */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-400" /> Programming Languages
          </h2>
          <Link to="/problems" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-semibold flex items-center gap-1">
            View All Problems &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {languageConfigs.map((lang) => {
            const pct = lang.totalQuestions > 0 ? Math.round((lang.solvedCount / lang.totalQuestions) * 100) : 0;
            return (
              <Card key={lang.id} variant="interactive" className="flex flex-col justify-between p-6 sm:p-7 min-h-[340px] shadow-2xl border-slate-800/90 hover:border-indigo-500/40 transition-all">
                <CardHeader className="p-0 pb-4">
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3.5">
                      <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-2xl text-slate-200 shadow-inner">
                        <Code2 className="w-7 h-7 text-indigo-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-100 tracking-tight">{lang.name}</h3>
                        <p className="text-xs text-slate-400 font-medium mt-0.5">{lang.solvedCount} / {lang.totalQuestions} Solved</p>
                      </div>
                    </div>
                    <Badge variant={lang.badgeVariant}>{lang.name}</Badge>
                  </div>
                </CardHeader>

                <CardBody className="p-0 py-4 space-y-6 flex-1">
                  <p className="text-sm text-slate-300 leading-relaxed font-sans">
                    {lang.tagline}
                  </p>

                  {/* Visual Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-400">Mastery Progress</span>
                      <span className="text-indigo-400 font-extrabold text-sm">{pct}%</span>
                    </div>
                    <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 rounded-full transition-all duration-500 shadow-sm"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </CardBody>

                <CardFooter className="p-0 pt-4">
                  <Link to={`/problems/${lang.slug}`} className="w-full">
                    <Button variant="primary" size="lg" className="w-full py-3.5 text-sm font-bold shadow-lg shadow-indigo-600/25" icon={ArrowRight} iconPosition="right">
                      Practice {lang.name}
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </section>


      {/* 5. Real Recent Submissions Section */}
      <section className="space-y-4">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Recent Activity & Submissions</CardTitle>
              <CardDescription>Real-time submission logs from backend API database</CardDescription>
            </div>
            <Link to="/progress">
              <Button variant="ghost" size="sm">
                View Full Analytics
              </Button>
            </Link>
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
                      <th className="px-6 py-3.5 font-semibold">Date & Time</th>
                      <th className="px-6 py-3.5 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {recentSubmissions.map((sub) => {
                      const qTitle = sub.questionId?.title || 'Coding Problem';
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

                      const dateStr = sub.createdAt ? new Date(sub.createdAt).toLocaleString() : 'Just now';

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
              <div className="p-8 text-center text-slate-400 space-y-2">
                <p className="text-xs">No recent submissions found in backend API.</p>
                <Link to="/problems">
                  <Button variant="primary" size="sm" icon={Play} className="mt-2">
                    Start Solving Problems
                  </Button>
                </Link>
              </div>
            )}
          </CardBody>
        </Card>
      </section>

    </div>
  );
}
