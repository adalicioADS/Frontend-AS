import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

/**
 * Página 404 para rotas inexistentes (*).
 */
export function NotFound() {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-12 text-center max-w-lg mx-auto my-10 shadow-sm">
      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-sky-100 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
        <Compass className="w-8 h-8" aria-hidden="true" />
      </div>
      <p className="text-sm font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400 mb-1">
        Erro 404
      </p>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
        Página não encontrada
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
        O endereço acessado não existe nesta loja virtual. Verifique a URL ou retorne para o início.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Voltar para a Home
      </Link>
    </div>
  );
}

export default NotFound;
