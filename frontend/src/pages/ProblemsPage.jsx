import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Search, 
  Code2, 
  CheckCircle2, 
  Clock, 
  Circle, 
  ArrowRight,
  RotateCcw,
  Tag,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { 
  SectionHeading, 
  Card, 
  CardBody, 
  Badge, 
  Button, 
  Input, 
  Skeleton,
  EmptyState,
  ErrorState 
} from '../components';
import { useQuestions } from '../hooks';

const TOPICS = [
  'All Topics',
  'Arrays',
  'Strings',
  'Linked Lists',
  'Stack',
  'Queue',
  'Hashing',
  'Binary Search',
  'Trees',
  'Graphs',
  'Dynamic Programming',
  'Greedy',
  'Recursion & Backtracking'
];

export function ProblemsPage() {
  const { language: urlLanguage } = useParams();
  const navigate = useNavigate();

  // Active Filter States
  const activeLanguage = urlLanguage ? urlLanguage.toLowerCase() : 'all';
  const [activeTopic, setActiveTopic] = useState('All Topics');
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [page, setPage] = useState(1);

  // Fetch Questions from Backend API
  const { questions, totalQuestions, loading, error } = useQuestions({
    language: activeLanguage,
    topic: activeTopic,
    difficulty: difficultyFilter,
    status: statusFilter,
    search: searchQuery,
    sort: sortBy,
    page,
    limit: 20,
  });

  const handleLanguageTabChange = (lang) => {
    setPage(1);
    if (lang === 'all') {
      navigate('/problems');
    } else {
      navigate(`/problems/${lang}`);
    }
  };

  const resetFilters = () => {
    setActiveTopic('All Topics');
    setSearchQuery('');
    setDifficultyFilter('all');
    setStatusFilter('all');
    setSortBy('default');
    setPage(1);
    if (urlLanguage) {
      navigate('/problems');
    }
  };

  const totalPages = Math.ceil(totalQuestions / 20) || 1;

  const languageTabs = [
    { id: 'all', label: 'All Languages' },
    { id: 'java', label: 'Java' },
    { id: 'python', label: 'Python' },
    { id: 'javascript', label: 'JavaScript' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <SectionHeading
        title="Coding Practice Problems"
        subtitle="Master algorithms, data structures, and competitive programming challenges."
        badge={<Badge variant="info">{totalQuestions} Questions Available</Badge>}
      />



      {/* Topic Filter Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none text-xs">
        <span className="text-slate-400 font-semibold flex items-center gap-1 shrink-0 pr-2 border-r border-slate-800">
          <Tag className="w-3.5 h-3.5 text-blue-400" /> Topic:
        </span>
        {TOPICS.map((topic) => {
          const isSelected = activeTopic === topic;
          return (
            <button
              key={topic}
              onClick={() => {
                setActiveTopic(topic);
                setPage(1);
              }}
              className={`
                px-3 py-1.5 rounded-lg border font-medium whitespace-nowrap transition-all duration-150 shrink-0
                ${isSelected
                  ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20 font-bold'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
                }
              `}
            >
              {topic}
            </button>
          );
        })}
      </div>

      {/* Search & Filter Toolbar */}
      <Card>
        <CardBody className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          {/* Search Input */}
          <div className="lg:col-span-5">
            <Input
              icon={Search}
              placeholder="Search problem title, topic, or keyword..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {/* Difficulty Filter */}
          <div className="lg:col-span-2">
            <select
              value={difficultyFilter}
              onChange={(e) => {
                setDifficultyFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 capitalize"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="lg:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 capitalize"
            >
              <option value="all">All Statuses</option>
              <option value="solved">Solved</option>
              <option value="unsolved">Unsolved</option>
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="lg:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            >
              <option value="default">Sort: Default</option>
              <option value="title-asc">Title (A &rarr; Z)</option>
              <option value="difficulty-asc">Difficulty (Easy &rarr; Hard)</option>
              <option value="difficulty-desc">Difficulty (Hard &rarr; Easy)</option>
            </select>
          </div>

          {/* Reset Button */}
          <div className="lg:col-span-1">
            <Button
              variant="outline"
              size="sm"
              icon={RotateCcw}
              onClick={resetFilters}
              title="Reset all filters"
              className="w-full justify-center"
            />
          </div>
        </CardBody>
      </Card>

      {/* Results Header Count */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <div>
          Showing <span className="font-semibold text-slate-200">{questions.length}</span> of <span className="font-semibold text-slate-200">{totalQuestions}</span> practice problems
        </div>
        {(searchQuery || activeTopic !== 'All Topics' || difficultyFilter !== 'all' || statusFilter !== 'all' || activeLanguage !== 'all') && (
          <button onClick={resetFilters} className="text-blue-400 hover:underline">
            Clear active filters
          </button>
        )}
      </div>

      {/* LeetCode-Style Problems Table */}
      {loading ? (
        <Card>
          <CardBody className="p-6 space-y-4">
            <Skeleton variant="tableRow" count={6} />
          </CardBody>
        </Card>
      ) : error ? (
        <ErrorState
          title="Failed to Load Questions"
          message={error}
          onRetry={resetFilters}
        />
      ) : questions.length > 0 ? (
        <Card>
          <CardBody className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300 border-collapse">
                <thead className="bg-slate-950/80 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3.5 font-semibold w-16 text-center">Status</th>
                    <th className="px-6 py-3.5 font-semibold">Problem Title</th>
                    <th className="px-6 py-3.5 font-semibold">Topic</th>
                    <th className="px-6 py-3.5 font-semibold">Difficulty</th>
                    <th className="px-6 py-3.5 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {questions.map((q, idx) => {
                    const targetId = q.slug || q._id;
                    const problemNumber = (page - 1) * 20 + idx + 1;
                    return (
                      <tr key={q._id || q.slug} className="hover:bg-slate-900/60 transition-colors group">
                        {/* Status Icon */}
                        <td className="px-6 py-4 text-center">
                          {q.isSolved ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" title="Solved" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-700 mx-auto" title="Unsolved" />
                          )}
                        </td>

                        {/* Problem Number & Title */}
                        <td className="px-6 py-4">
                          <Link 
                            to={`/ide/${targetId}`} 
                            className="font-bold text-slate-100 group-hover:text-blue-400 transition-colors flex items-center gap-2 text-sm"
                          >
                            <span className="text-slate-500 font-mono text-xs w-6">{problemNumber}.</span>
                            <span>{q.title}</span>
                          </Link>
                        </td>

                        {/* Topic Tag */}
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded-md font-medium border border-slate-700/60">
                            {q.topic || 'Arrays'}
                          </span>
                        </td>

                        {/* Difficulty Badge */}
                        <td className="px-6 py-4">
                          <Badge
                            variant={
                              q.difficulty === 'easy'
                                ? 'success'
                                : q.difficulty === 'medium'
                                ? 'warning'
                                : 'error'
                            }
                          >
                            {q.difficulty}
                          </Badge>
                        </td>

                        {/* Solve Button */}
                        <td className="px-6 py-4 text-right">
                          <Link to={`/ide/${targetId}`}>
                            <Button size="sm" variant={q.isSolved ? 'outline' : 'primary'} icon={ArrowRight} iconPosition="right">
                              {q.isSolved ? 'Review' : 'Solve'}
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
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
          </CardBody>
        </Card>
      ) : (
        <EmptyState
          title="No Matching Questions Found"
          description="No coding questions match your active topic, difficulty, or search keywords."
          action={
            <Button variant="secondary" size="sm" onClick={resetFilters} icon={RotateCcw}>
              Reset All Filters
            </Button>
          }
        />
      )}
    </div>
  );
}

export default ProblemsPage;
