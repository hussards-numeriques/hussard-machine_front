import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/useAuth';
import type { Level } from '../lib/grades';
import type { Notion } from '../lib/notions';
import { completeLesson, fetchCompletedLessons, type CompletedLesson } from '../services/lessons';

export const COMPLETED_LESSONS_QUERY_KEY = ['completed-lessons'];

export const useIsLessonCompleted = (): ((level: Level, notion: Notion) => boolean) => {
  const { client, isAuthenticated, isLoading } = useAuth();
  const { data = [] } = useQuery({
    queryKey: COMPLETED_LESSONS_QUERY_KEY,
    queryFn: () => fetchCompletedLessons((input, init) => client.authorizedFetch(input, init)),
    enabled: isAuthenticated && !isLoading,
  });
  return (level, notion) =>
    data.some((completed) => completed.level === level && completed.notion === notion);
};

export const useCompleteLesson = () => {
  const { client } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (lesson: CompletedLesson) =>
      completeLesson((input, init) => client.authorizedFetch(input, init), lesson),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: COMPLETED_LESSONS_QUERY_KEY });
    },
  });
};
