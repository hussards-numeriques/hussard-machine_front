import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/useAuth';
import type { Level } from '../lib/grades';
import { isDue, lessonIdOf, lowestGrade, type MasteryGrade } from '../lib/mastery';
import type { Notion } from '../lib/notions';
import { fetchMasteries, practiseLesson, type Masteries } from '../services/lessons';
import { usePracticeTimesTables } from './usePractice';

export const MASTERIES_QUERY_KEY = ['lesson-masteries'];

export const useMasteries = (): Masteries => {
  const { client, isAuthenticated, isLoading } = useAuth();
  const { data = {} } = useQuery({
    queryKey: MASTERIES_QUERY_KEY,
    queryFn: () => fetchMasteries((input, init) => client.authorizedFetch(input, init)),
    enabled: isAuthenticated && !isLoading,
  });
  return data;
};

export interface MedalState {
  grade: MasteryGrade | undefined;
  due: boolean;
}

export const useNotionMedal = (): ((level: Level, notion: Notion) => MedalState) => {
  const masteries = useMasteries();
  const { data: tables = [] } = usePracticeTimesTables();
  return (level, notion) => {
    const ids =
      notion === 'multiplication_tables'
        ? tables.map((table) => lessonIdOf({ kind: 'timesTables', tables: [table] }))
        : [lessonIdOf({ kind: 'notion', level, notion })];
    const found = ids.map((id) => (id ? masteries[id] : undefined));
    return { grade: lowestGrade(found), due: found.some((mastery) => isDue(mastery)) };
  };
};

export const usePractiseLesson = () => {
  const { client } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (lessonId: string) =>
      practiseLesson((input, init) => client.authorizedFetch(input, init), lessonId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MASTERIES_QUERY_KEY });
    },
  });
};
