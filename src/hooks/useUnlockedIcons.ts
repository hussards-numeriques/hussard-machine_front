import { useCallback, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { PlayerIcon } from '../services/icons';
import { MY_ICONS_QUERY_KEY } from './useIcons';

export const useUnlockedIcons = () => {
  const queryClient = useQueryClient();
  const [unlockedIcons, setUnlockedIcons] = useState<PlayerIcon[]>([]);

  const handleIconUnlocked = useCallback(
    (icon: PlayerIcon) => {
      setUnlockedIcons((current) =>
        current.some(({ id }) => id === icon.id) ? current : [...current, icon]
      );
      void queryClient.invalidateQueries({ queryKey: MY_ICONS_QUERY_KEY });
    },
    [queryClient]
  );

  return { unlockedIcons, handleIconUnlocked };
};
