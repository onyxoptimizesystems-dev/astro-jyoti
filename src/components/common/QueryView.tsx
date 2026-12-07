import React from 'react';
import { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { SerializedError } from '@reduxjs/toolkit';
import { EmptyState, ErrorState } from './StateViews';
import { SkeletonList } from './Skeleton';

/** The subset of an RTK Query hook result this component needs. */
interface QueryLike<T> {
  data?: T;
  isLoading: boolean;
  isError: boolean;
  error?: FetchBaseQueryError | SerializedError;
  refetch: () => unknown;
}

interface QueryViewProps<T> {
  query: QueryLike<T>;
  /** Shown on the first load. Defaults to a list skeleton. */
  skeleton?: React.ReactNode;
  /** Return true when data is "empty" to show the empty state. */
  isEmpty?: (data: T) => boolean;
  empty?: React.ReactNode;
  children: (data: T) => React.ReactNode;
}

export const errorMessage = (error?: FetchBaseQueryError | SerializedError): string | undefined => {
  if (!error) return undefined;
  if ('status' in error) {
    const body = error.data as { error?: { message?: string } } | undefined;
    return body?.error?.message ?? (typeof error.status === 'number' ? `Error ${error.status}` : undefined);
  }
  return error.message;
};

/**
 * One place for loading → skeleton, error → retry, empty → message, data → content.
 * Screens never hand-roll these states.
 */
export function QueryView<T>({ query, skeleton, isEmpty, empty, children }: QueryViewProps<T>) {
  if (query.isLoading) return <>{skeleton ?? <SkeletonList />}</>;
  if (query.isError || query.data === undefined) {
    return <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />;
  }
  if (isEmpty?.(query.data)) return <>{empty ?? <EmptyState title="Nothing here yet" />}</>;
  return <>{children(query.data)}</>;
}
