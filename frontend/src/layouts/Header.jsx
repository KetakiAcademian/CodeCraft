import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Code2,
  Search,
  Flame,
  Menu,
  User as UserIcon,
  ChevronDown,
  LogOut,
  Settings as SettingsIcon,
  X,
  ArrowRight,
  Loader2,
  BookOpen,
  Shield
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchQuestions, getUserProgressApi } from '../services';
import { Badge, StreakPopover } from '../components';

export function Header({ onToggleMobileSidebar, isMobileSidebarOpen }) {
  const { user, logout, isAuthenticated, progressData: globalProgress, streakCount: globalStreak, fetchProgress } = useAuth();
  const navigate = useNavigate();

  // User Dropdown State
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Streak State
  const [isStreakOpen, setIsStreakOpen] = useState(false);
  const [localProgressData, setLocalProgressData] = useState(null);
  const [loadingStreak, setLoadingStreak] = useState(false);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const searchInputRef = useRef(null);
  const searchContainerRef = useRef(null);

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';
  const progressData = globalProgress || localProgressData;

  // Fetch streak statistics from backend API on mount / login if global not available yet
  useEffect(() => {
    let isMounted = true;
    if (!isAuthenticated) return;

    const loadStreakData = async () => {
      try {
        setLoadingStreak(true);
        if (fetchProgress) {
          const p = await fetchProgress();
          if (isMounted && p) setLocalProgressData(p);
        } else {
          const data = await getUserProgressApi();
          if (isMounted && data?.success && data?.progress) {
            setLocalProgressData(data.progress);
          }
        }
      } catch (err) {
        console.warn('[Header] Failed to fetch user progress streak:', err);
      } finally {
        if (isMounted) setLoadingStreak(false);
      }
    };

    loadStreakData();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, fetchProgress]);

  // Keyboard shortcut listener (Ctrl+K or Cmd+K to focus search)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchOpen(true);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsUserMenuOpen(false);
        setIsStreakOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Debounced real-time question search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      setSelectedIndex(-1);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const response = await fetchQuestions({ search: searchQuery.trim(), limit: 6 });
        if (response?.questions) {
          setSearchResults(response.questions);
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        console.error('[Header] Search error:', err);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Handle Search Input Keydown (ArrowUp, ArrowDown, Enter)
  const handleSearchKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < searchResults.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : searchResults.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && searchResults[selectedIndex]) {
        handleSelectQuestion(searchResults[selectedIndex]);
      } else if (searchQuery.trim()) {
        navigate(`/problems?search=${encodeURIComponent(searchQuery.trim())}`);
        setIsSearchOpen(false);
      }
    }
  };

  const handleSelectQuestion = (question) => {
    const targetId = question.slug || question._id;
    setSearchQuery('');
    setIsSearchOpen(false);
    navigate(`/ide/${targetId}`);
  };

  const handleSignOut = () => {
    setIsUserMenuOpen(false);
    logout();
  };

  const streakCount = progressData?.currentStreak ?? 0;

  return (
    <header className="sticky top-0 z-30 h-16 bg-slate-900/80 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile Toggle & Brand Logo */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-slate-700"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link to="/dashboard" className="flex items-center gap-2.5 group">
          <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-lg border border-indigo-500/30 group-hover:border-indigo-500/60 transition-colors">
            <Code2 className="w-5 h-5" />
          </div>
          <span className="font-bold text-base bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent hidden sm:inline-block">
            CodeCraft
          </span>
        </Link>
      </div>

      {/* Center: Live Interactive Search Bar */}
      <div className="flex-1 max-w-md mx-2 sm:mx-4 relative" ref={searchContainerRef}>
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />

          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            onFocus={() => setIsSearchOpen(true)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search problems, topics, languages... (Ctrl+K)"
            className="w-full bg-slate-950/70 border border-slate-800/80 rounded-lg pl-9 pr-16 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/50 transition-all shadow-inner"
          />

          <div className="absolute right-2.5 flex items-center gap-1">
            {isSearching ? (
              <Loader2 className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
            ) : searchQuery ? (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                }}
                className="text-slate-400 hover:text-slate-200 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-800/80 border border-slate-700/60 rounded">
                ⌘K
              </kbd>
            )}
          </div>
        </div>

        {/* Live Search Results Dropdown Overlay */}
        {isSearchOpen && searchQuery.trim().length > 0 && (
          <>
            <div
              className="fixed inset-0 z-30"
              onClick={() => setIsSearchOpen(false)}
            />

            <div className="absolute top-full left-0 right-0 mt-2 z-40 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden py-2 text-xs">
              <div className="px-3 py-1.5 border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider flex justify-between">
                <span>Matching Problems</span>
                <span>Press Enter to view all</span>
              </div>

              {isSearching ? (
                <div className="px-4 py-6 text-center text-slate-400 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-400" /> Searching problem catalog...
                </div>
              ) : searchResults.length > 0 ? (
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60">
                  {searchResults.map((q, idx) => {
                    const isSelected = idx === selectedIndex;
                    return (
                      <div
                        key={q._id || q.slug}
                        onClick={() => handleSelectQuestion(q)}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`px-3 py-2.5 cursor-pointer flex items-center justify-between transition-colors ${isSelected ? 'bg-indigo-600/20 text-indigo-200' : 'hover:bg-slate-800/60 text-slate-300'
                          }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
                          <span className="font-semibold text-slate-100 truncate">{q.title}</span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 ml-2">
                          <Badge variant={q.language}>{q.language}</Badge>
                          <Badge variant={q.difficulty}>{q.difficulty}</Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="px-4 py-6 text-center text-slate-400 space-y-1">
                  <div>No questions matching "<span className="text-slate-200 font-semibold">{searchQuery}</span>"</div>
                  <div className="text-[11px] text-slate-500">Try searching for a question</div>
                </div>
              )}

              {/* View All Search Action Footer */}
              <div className="px-3 pt-2 border-t border-slate-800/80 mt-1">
                <button
                  onClick={() => {
                    navigate(`/problems?search=${encodeURIComponent(searchQuery.trim())}`);
                    setIsSearchOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded-lg bg-slate-950/60 hover:bg-slate-800 border border-slate-800/80 text-indigo-400 font-semibold flex items-center justify-between transition-colors"
                >
                  <span>See all matching results in Problem Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Right: LeetCode Streak Icon & User Menu */}
      <div className="flex items-center gap-2 sm:gap-3">

        {/* LeetCode-style Streak Icon Button & Popover */}
        <div className="relative">
          <button
            onClick={() => setIsStreakOpen(!isStreakOpen)}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-[#19161c] hover:bg-[#211d26] border border-amber-500/50 hover:border-amber-500/80 rounded-full transition-all text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/40 group shadow-md"
            title="Daily Practice Streak"
          >
            <Flame
              className={`w-4 h-4 transition-transform group-hover:scale-110 ${streakCount > 0 ? 'text-amber-400 fill-amber-400/80' : 'text-slate-500 fill-none'
                }`}
            />
            <span className="font-mono font-extrabold text-slate-100 text-xs sm:text-sm">{streakCount}</span>
          </button>

          {/* LeetCode Streak Popover */}
          <StreakPopover
            isOpen={isStreakOpen}
            onClose={() => setIsStreakOpen(false)}
            progressData={progressData}
            loading={loadingStreak}
          />
        </div>

        {/* User Dropdown Pill */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800/80 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          >
            <div className="w-7 h-7 rounded-lg bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 flex items-center justify-center font-semibold text-xs shrink-0">
              {initial}
            </div>
            <div className="text-left hidden md:block">
              <div className="text-xs font-semibold text-slate-200 leading-tight">
                {user?.name || 'Developer'}
              </div>
              <div className="text-[10px] text-slate-400">Pro Member</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {/* User Menu Dropdown */}
          {isUserMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsUserMenuOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-52 bg-slate-900 border border-slate-800 rounded-xl shadow-xl z-50 py-1 text-xs">
                <div className="px-3 py-2 border-b border-slate-800/80">
                  <div className="font-semibold text-slate-200">{user?.name || 'Developer'}</div>
                  <div className="text-[10px] text-slate-400 truncate">{user?.email || 'user@example.com'}</div>
                </div>

                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 px-3 py-2 text-amber-400 font-semibold hover:bg-amber-950/30 transition-colors"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <Shield className="w-4 h-4 text-amber-400" />
                    Admin Control Panel
                  </Link>
                )}

                <div className="border-t border-slate-800/80 my-1" />

                <button
                  className="w-full flex items-center gap-2 px-3 py-2 text-rose-400 hover:bg-rose-950/30 transition-colors text-left font-semibold"
                  onClick={handleSignOut}
                >
                  <LogOut className="w-4 h-4 text-rose-400" />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
