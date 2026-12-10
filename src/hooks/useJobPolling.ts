import { useEffect, useState } from 'react';

/**
 * Poll an RTK Query while a server job runs (plan parsing, analysis), and stop
 * as soon as it finishes:
 *
 *   const poll = useJobPolling();
 *   const q = useGetXQuery(id, { pollingInterval: poll.interval });
 *   useRunningEffect(poll, q.data?.status === 'processing');
 */
export function useJobPolling(intervalMs = 2000) {
  const [running, setRunning] = useState(false);
  return { interval: running ? intervalMs : 0, setRunning };
}

export function useRunningEffect(
  poll: ReturnType<typeof useJobPolling>,
  running: boolean,
) {
  const { setRunning } = poll;
  useEffect(() => setRunning(running), [running, setRunning]);
}
