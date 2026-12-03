import React from 'react';

/**
 * Indicador visual acessível de carregamento.
 */
export function LoadingSpinner({ message = 'Carregando dados...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
    >
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 border-4 border-slate-200 dark:border-slate-800 rounded-full" />
        <div className="absolute inset-0 border-4 border-sky-600 dark:border-sky-400 rounded-full border-t-transparent animate-spin" />
      </div>
      <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-400">
        {message}
      </p>
    </div>
  );
}

export default LoadingSpinner;
