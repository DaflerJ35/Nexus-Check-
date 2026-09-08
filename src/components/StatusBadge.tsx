import React from 'react';

export type StandardStatus = 
  | 'Draft'
  | 'In Review'
  | 'Pending Review'
  | 'Pending Approval'
  | 'Ready'
  | 'Ready to File'
  | 'Processing'
  | 'Submitted'
  | 'Accepted'
  | 'Completed'
  | 'Settled'
  | 'Active'
  | 'Inactive'
  | 'On Leave'
  | 'Terminated'
  | 'Pending'
  | 'Approved'
  | 'Denied'
  | 'Rejected'
  | 'Paid'
  | 'Queued'
  | 'Partially Paid'
  | 'Overdue'
  | 'Flagged'
  | 'Filing Due'
  | 'Compliant'
  | 'Review Required'
  | string;

interface StatusBadgeProps {
  status: StandardStatus;
  size?: 'sm' | 'md';
  pulse?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  pulse = false,
  className = '',
}) => {
  const normalized = (status || '').toLowerCase().trim();

  // Color mapping logic
  let styles = 'bg-surface-container text-on-surface-variant border-surface-container-high';
  let dotColor = 'bg-slate-400';

  if (
    normalized.includes('active') ||
    normalized.includes('approved') ||
    normalized.includes('completed') ||
    normalized.includes('settled') ||
    normalized.includes('accepted') ||
    normalized.includes('compliant') ||
    normalized.includes('paid')
  ) {
    // Green / Emerald / Success
    styles = 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20';
    dotColor = 'bg-emerald-500';
  } else if (
    normalized.includes('pending') ||
    normalized.includes('review') ||
    normalized.includes('draft') ||
    normalized.includes('queued') ||
    normalized.includes('due') ||
    normalized.includes('partially')
  ) {
    // Amber / Yellow / Pending
    styles = 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20';
    dotColor = 'bg-amber-500';
  } else if (
    normalized.includes('processing') ||
    normalized.includes('ready') ||
    normalized.includes('submitted')
  ) {
    // Blue / Info / Progress
    styles = 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20';
    dotColor = 'bg-blue-500';
  } else if (
    normalized.includes('denied') ||
    normalized.includes('rejected') ||
    normalized.includes('terminated') ||
    normalized.includes('overdue') ||
    normalized.includes('flagged') ||
    normalized.includes('inactive')
  ) {
    // Red / Danger / Inactive
    styles = 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20';
    dotColor = 'bg-rose-500';
  }

  const sizeClasses = size === 'sm' 
    ? 'text-[11px] px-2 py-0.5 gap-1.5' 
    : 'text-xs px-2.5 py-1 gap-1.5';

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${styles} ${sizeClasses} ${className}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor} ${pulse ? 'animate-pulse' : ''}`}
      />
      <span className="truncate">{status}</span>
    </span>
  );
};
