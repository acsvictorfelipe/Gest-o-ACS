import React from 'react';

export const CAMPO_INPUT_CLASS =
  'mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-principal/25 focus:border-principal disabled:opacity-60 disabled:bg-slate-100 dark:disabled:bg-slate-800/60 transition-colors';

export const CAMPO_LABEL_CLASS =
  'text-sm font-medium text-slate-700 dark:text-slate-200';

export interface CampoProps {
  label: string;
  badge?: React.ReactNode;
  headerAction?: React.ReactNode;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}

export function Campo({
  label,
  badge,
  headerAction,
  hint,
  className = '',
  children,
}: CampoProps) {
  if (headerAction) {
    return (
      <div className={`block text-left ${className}`.trim()}>
        <div className="flex items-center justify-between gap-2">
          <span className={CAMPO_LABEL_CLASS}>{label}</span>
          <div className="flex items-center gap-2 shrink-0">
            {badge}
            {headerAction}
          </div>
        </div>
        {children}
        {hint && (
          <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
            {hint}
          </span>
        )}
      </div>
    );
  }

  return (
    <label className={`block text-left ${className}`.trim()}>
      <span className="flex items-center justify-between gap-2">
        <span className={CAMPO_LABEL_CLASS}>{label}</span>
        {badge}
      </span>
      {children}
      {hint && (
        <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
          {hint}
        </span>
      )}
    </label>
  );
}
