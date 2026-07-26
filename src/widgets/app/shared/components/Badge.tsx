import React from 'react';

export interface BadgeProps {
  label: string;
  variant?: 'indigo' | 'emerald' | 'amber' | 'violet';
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'indigo' }) => {
  const styles = {
    indigo: 'bg-indigo-950/80 text-indigo-300 border-indigo-700/50',
    emerald: 'bg-emerald-950/80 text-emerald-300 border-emerald-700/50',
    amber: 'bg-amber-950/80 text-amber-300 border-amber-700/50',
    violet: 'bg-violet-950/80 text-violet-300 border-violet-700/50',
  };

  return (
    <span className={`text-[11px] px-2.5 py-0.5 rounded-full border font-medium ${styles[variant as keyof typeof styles]}`}>
      {label}
    </span>
  );
};

export default Badge;
