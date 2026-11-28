import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, LucideIcon } from 'lucide-react';

export interface StatsCardProps {
  title: string;
  value: string | number;
  change: string | number;
  changeLabel?: string;
  subtitle?: string;
  actionLabel?: string;
  icon: LucideIcon;
  gradient: string;
  onClick?: () => void;
  className?: string;
  index?: number;
}

export function StatsCard({
  title,
  value,
  change,
  changeLabel,
  subtitle,
  actionLabel,
  icon: Icon,
  gradient,
  onClick,
  className = '',
  index = 0,
}: StatsCardProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (onClick && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      transition={{
        duration: 0.2,
        delay: Math.min(index * 0.04, 0.16),
        ease: [0.16, 1, 0.3, 1],
      }}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={`glass-card group p-4 sm:p-6 rounded-2xl flex flex-col justify-between gap-3 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs sm:text-sm font-semibold text-secondary leading-snug">
          {title}
        </p>
        <motion.div
          whileHover={{ scale: 1.08, rotate: -4 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white shadow-sm shrink-0`}
        >
          <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
        </motion.div>
      </div>

      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface tabular-nums leading-tight">
          {value}
        </h2>
        {subtitle && (
          <p className="text-[11px] sm:text-xs text-secondary mt-1 leading-snug line-clamp-2">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-surface-container/80">
        <p className="flex items-center gap-1 text-xs sm:text-sm font-bold text-leaf-green tabular-nums">
          <ArrowUpRight size={16} className="shrink-0" />
          <span>{change}%</span>
          {changeLabel && (
            <span className="text-secondary font-medium text-[11px] hidden sm:inline">
              · {changeLabel}
            </span>
          )}
        </p>
        {actionLabel && (
          <span className="text-[11px] sm:text-xs font-bold text-primary group-hover:text-primary-container transition-colors">
            {actionLabel}
          </span>
        )}
      </div>
    </motion.div>
  );
}
