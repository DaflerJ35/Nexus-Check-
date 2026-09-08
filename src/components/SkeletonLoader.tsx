import React from 'react';

interface SkeletonLoaderProps {
  type?: 'table' | 'cards' | 'metrics' | 'form';
  count?: number;
  className?: string;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  type = 'table',
  count = 5,
  className = '',
}) => {
  if (type === 'metrics') {
    return (
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse ${className}`}>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-surface-container/60 border border-surface-container" />
        ))}
      </div>
    );
  }

  if (type === 'cards') {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse ${className}`}>
        {[...Array(count)].map((_, i) => (
          <div key={i} className="h-48 rounded-2xl bg-surface-container/60 border border-surface-container p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-container-high" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-28 bg-surface-container-high rounded" />
                <div className="h-3 w-20 bg-surface-container-high/60 rounded" />
              </div>
            </div>
            <div className="h-16 bg-surface-container-high/40 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  // Default: Table skeleton
  return (
    <div className={`rounded-2xl border border-surface-container overflow-hidden animate-pulse bg-surface-container-lowest ${className}`}>
      <div className="h-12 bg-surface-container-low/50 border-b border-surface-container" />
      <div className="divide-y divide-surface-container">
        {[...Array(count)].map((_, i) => (
          <div key={i} className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-9 h-9 rounded-full bg-surface-container" />
              <div className="space-y-1.5 flex-1 max-w-xs">
                <div className="h-3.5 bg-surface-container rounded w-3/4" />
                <div className="h-2.5 bg-surface-container/60 rounded w-1/2" />
              </div>
            </div>
            <div className="h-3.5 bg-surface-container rounded w-24 hidden sm:block" />
            <div className="h-3.5 bg-surface-container rounded w-20 hidden md:block" />
            <div className="h-6 bg-surface-container rounded-full w-16" />
          </div>
        ))}
      </div>
    </div>
  );
};
