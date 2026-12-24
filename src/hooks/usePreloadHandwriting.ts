import { useEffect } from 'react';
import { digitRecognitionPort } from '../services/digit-recognition';
import { useResolvedAnswerInputMode } from './useAnswerInputMode';

export const usePreloadHandwriting = (): void => {
  const inputMode = useResolvedAnswerInputMode();

  useEffect(() => {
    if (inputMode === 'handwriting') digitRecognitionPort.preload().catch(() => {});
  }, [inputMode]);
};
