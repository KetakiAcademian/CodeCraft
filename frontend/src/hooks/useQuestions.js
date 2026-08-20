import { useState, useEffect } from 'react';
import { fetchQuestions } from '../services/questionService';
import { useAuth } from '../context/AuthContext';

/**
 * Custom hook to fetch and filter questions from backend MongoDB API
 */
export function useQuestions(filters = {}) {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { language, topic, difficulty, status, search, sort, page, limit } = filters;

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    const loadQuestions = async () => {
      try {
        const data = await fetchQuestions({
          language: language && language !== 'all' ? language : undefined,
          topic: topic && topic !== 'all' && topic !== 'All Topics' ? topic : undefined,
          difficulty: difficulty && difficulty !== 'all' ? difficulty : undefined,
          status: status && status !== 'all' ? status : undefined,
          search: search?.trim() || undefined,
          sort: sort && sort !== 'default' ? sort : undefined,
          page,
          limit,
        });

        if (isMounted) {
          setQuestions(data.questions || []);
          setTotalQuestions(data.totalQuestions || 0);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || err.message || 'Failed to fetch questions from API');
          setLoading(false);
        }
      }
    };

    // Only debounce search queries to avoid artificial delay on tab/filter clicks
    const delay = search?.trim() ? 250 : 0;
    const timer = setTimeout(loadQuestions, delay);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [language, topic, difficulty, status, search, sort, page, limit, user?.solvedQuestions?.length]);

  return { questions, totalQuestions, loading, error };
}
