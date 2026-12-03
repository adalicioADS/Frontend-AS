import React, { useEffect } from 'react';
import { AlertCircle, Trash2, X } from 'lucide-react';

/**
 * Modal acessível para confirmação antes de excluir um produto.
 */
export function DeleteConfirmModal({
  produto,
  excluindo = false,
  erro = null,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!produto) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !excluindo) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [produto, excluindo, onCancel]);

  if (!produto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
      onClick={() => !excluindo && onCancel()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-excluir-titulo"
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2
              id="modal-excluir-titulo"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Confirmar exclusão
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={excluindo}
            aria-label="Fechar confirmação"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
          Tem certeza que deseja excluir o produto{' '}
          <strong className="text-slate-900 dark:text-white">{produto.nome}</strong>?
          Caso ele esteja no carrinho, será removido automaticamente.
        </p>

        {erro && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{erro}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={excluindo}
            className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={excluindo}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 transition-colors disabled:opacity-60"
          >
            {excluindo ? 'Excluindo...' : 'Sim, excluir'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteConfirmModal;
