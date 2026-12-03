import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

/**
 * Componente reutilizável para exibição de erro de comunicação com a API.
 */
export function ErrorState({
  title = 'Erro de comunicação com a API',
  message = 'Não foi possível carregar os dados. Verifique se o JSON Server está ativo.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 rounded-2xl p-6 sm:p-8 text-center max-w-lg mx-auto my-8 shadow-sm"
    >
      <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 mx-auto mb-3 flex items-center justify-center">
        <AlertTriangle className="w-6 h-6" aria-hidden="true" />
      </div>
      <h2 className="text-base sm:text-lg font-bold text-rose-900 dark:text-rose-200 mb-1.5">
        {title}
      </h2>
      <p className="text-sm text-rose-700 dark:text-rose-300/90 mb-5">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 text-white rounded-xl text-sm font-semibold transition-colors"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Tentar novamente
        </button>
      )}
    </div>
  );
}

export default ErrorState;
