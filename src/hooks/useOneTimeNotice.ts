import { useCallback, useEffect, useState } from 'react';
import { storage } from '@/utils/storage';

/** Shows a notice once per install: `visible` turns true until `dismiss` is called. */
export function useOneTimeNotice(id: string) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let alive = true;
    storage.isNoticeSeen(id).then(seen => alive && setVisible(!seen));
    return () => {
      alive = false;
    };
  }, [id]);

  const dismiss = useCallback(() => {
    setVisible(false);
    storage.setNoticeSeen(id);
  }, [id]);

  return { visible, dismiss };
}
