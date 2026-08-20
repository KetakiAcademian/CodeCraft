import { useState, useEffect } from 'react';
import { fetchQuestionByIdOrSlug } from '../services/questionService';

/**
 * Custom hook to fetch a single question by id or slug from backend API
 */
export function useQuestionDetail(questionId) {
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!questionId) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    const loadQuestion = async () => {
      try {
        const data = await fetchQuestionByIdOrSlug(questionId);
        if (isMounted) {
          setQuestion(data);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || err.message || `Question not found with ID "${questionId}"`);
          setLoading(false);
        }
      }
    };

    loadQuestion();

    return () => {
      isMounted = false;
    };
  }, [questionId]);

  return { question, loading, error };
}
