import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { Language, setLanguage } from '@/redux/slices/appSlice';

/** The app language and its setter; every kundali screen shares one choice. */
export function useLanguage(): [Language, (l: Language) => void] {
  const lang = useAppSelector(s => s.app.language);
  const dispatch = useAppDispatch();
  const setLang = useCallback(
    (l: Language) => {
      dispatch(setLanguage(l));
    },
    [dispatch],
  );
  return [lang, setLang];
}
