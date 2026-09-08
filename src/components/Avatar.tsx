import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  name: string;
  role?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
};

const getInitials = (name: string): string => {
  if (!name) return 'HR';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getGradientForName = (name: string): string => {
  const colors = [
    'from-indigo-600 to-blue-700',
    'from-teal-600 to-emerald-700',
    'from-violet-600 to-purple-700',
    'from-rose-600 to-pink-700',
    'from-cyan-600 to-sky-700',
    'from-amber-600 to-orange-700',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  size = 'md',
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);
  const initials = getInitials(name);
  const gradient = getGradientForName(name);

  if (!src || hasError) {
    return (
      <div
        className={`shrink-0 rounded-full flex items-center justify-center font-semibold text-white bg-gradient-to-br ${gradient} shadow-xs ring-1 ring-black/5 dark:ring-white/10 ${sizeClasses[size]} ${className}`}
        title={name}
        aria-label={name}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt="" // empty alt to avoid raw alt text display if loading delays
      onError={() => setHasError(true)}
      className={`shrink-0 rounded-full object-cover ring-1 ring-surface-container ${sizeClasses[size]} ${className}`}
      title={name}
      loading="lazy"
    />
  );
};
