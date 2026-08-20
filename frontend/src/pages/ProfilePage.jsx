import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  User as UserIcon, 
  Mail, 
  CheckCircle2, 
  Flame, 
  Target, 
  Code2, 
  ArrowRight,
  ShieldCheck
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
  Skeleton 
} from '../components';
import { useAuth } from '../context/AuthContext';
import { getUserProgressApi } from '../services';

export function ProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [progressData, setProgressData] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadProfileProgress = async () => {
      try {
        setLoading(true);
        const res = await getUserProgressApi();
        if (isMounted && res?.success && res?.progress) {
          setProgressData(res.progress);
        }
      } catch (err) {
        console.warn('[ProfilePage] Error fetching user analytics:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProfileProgress();

    return () => {
      isMounted = false;
    };
  }, []);

  const displayName = user?.name || 'Developer';
  const displayEmail = user?.email || 'developer@codecraft.com';
  const initial = displayName.charAt(0).toUpperCase();

  const totalSolved = progressData?.totalSolved ?? 0;
  const accuracy = progressData?.accuracy ?? 0;
  const currentStreak = progressData?.currentStreak ?? 0;
  const solvedQuestions = progressData?.solvedQuestions || [];

  return (
    <div className="space-y-8 pb-12">
      <SectionHeading
        title="User Profile & Record"
        subtitle="Manage your profile information and review solved problem statistics."
        badge={<Badge variant="info">User Profile</Badge>}
      />

      {/* User Info Header Card */}
      <Card>
        <CardBody className="p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-600 border-2 border-indigo-400 text-slate-100 flex items-center justify-center font-extrabold text-3xl shadow-xl shadow-indigo-600/30 shrink-0">
              {initial}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-xl font-bold text-slate-100">{displayName}</h2>
                <Badge variant="success">Pro Developer</Badge>
              </div>
              <div className="text-xs text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
                <Mail className="w-3.5 h-3.5" /> {displayEmail}
              </div>
              <div className="text-[11px] text-slate-500 flex items-center justify-center sm:justify-start gap-1.5 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" /> Authenticated CodeCraft Member
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/settings">
              <Button variant="outline" size="sm">
                Account Settings
              </Button>
            </Link>
          </div>
        </CardBody>
      </Card>

      {/* Statistics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card variant="default">
          <CardBody className="p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-slate-400">Solved Questions</div>
              <div className="text-2xl font-black text-slate-100 mt-1">{totalSolved}</div>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </CardBody>
        </Card>

        <Card variant="default">
          <CardBody className="p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-slate-400">Accuracy Rate</div>
              <div className="text-2xl font-black text-slate-100 mt-1">{accuracy}%</div>
            </div>
            <div className="p-3 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-xl">
              <Target className="w-6 h-6" />
            </div>
          </CardBody>
        </Card>

        <Card variant="default">
          <CardBody className="p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-slate-400">Current Streak</div>
              <div className="text-2xl font-black text-amber-400 mt-1 flex items-center gap-1">
                <Flame className="w-5 h-5 fill-amber-400" /> {currentStreak} Days
              </div>
            </div>
            <div className="p-3 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-xl">
              <Flame className="w-6 h-6" />
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Solved Questions List */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Solved Questions Catalog</CardTitle>
            <CardDescription>Questions you have completed and mastered</CardDescription>
          </div>
        </CardHeader>

        <CardBody className="p-0">
          {loading ? (
            <div className="p-6">
              <Skeleton variant="tableRow" count={3} />
            </div>
          ) : solvedQuestions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/60 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3.5 font-semibold">Title</th>
                    <th className="px-6 py-3.5 font-semibold">Language</th>
                    <th className="px-6 py-3.5 font-semibold">Difficulty</th>
                    <th className="px-6 py-3.5 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {solvedQuestions.map((q) => {
                    const targetId = q.slug || q._id;
                    return (
                      <tr key={q._id || q.slug} className="hover:bg-slate-900/50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-slate-100">
                          <Link to={`/ide/${targetId}`} className="hover:text-indigo-400 transition-colors flex items-center gap-2">
                            <Code2 className="w-4 h-4 text-emerald-400" />
                            {q.title}
                          </Link>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={q.language}>{q.language}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={q.difficulty}>{q.difficulty}</Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link to={`/ide/${targetId}`}>
                            <Button size="sm" variant="outline" icon={ArrowRight} iconPosition="right">
                              Review Solution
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
              <p className="text-xs">You haven't solved any questions yet.</p>
              <Link to="/problems">
                <Button variant="primary" size="sm" className="mt-2">
                  Solve Your First Problem
                </Button>
              </Link>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
