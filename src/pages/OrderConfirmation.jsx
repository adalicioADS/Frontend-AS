import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, ArrowLeft, ShoppingBag } from 'lucide-react';
import { formatarPreco } from '../utils/formatters';

/**
 * Página de confirmação após finalizar a compra (/pedido-confirmado).
 */
export function OrderConfirmation() {
  const location = useLocation();
  const pedido = location.state?.pedido;

  return (
    <div className="max-w-2xl mx-auto my-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
        <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
        Pedido confirmado!
      </h1>
      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mb-6">
        Sua compra foi registrada com sucesso e o estoque dos produtos foi atualizado na API.
      </p>

      {pedido ? (
        <div className="text-left bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 mb-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800 text-sm">
            <span className="text-slate-600 dark:text-slate-400">
              Pedido <strong className="text-slate-900 dark:text-white">#{pedido.id}</strong>
            </span>
            <span className="text-slate-600 dark:text-slate-400">
              Cliente: <strong className="text-slate-900 dark:text-white">{pedido.cliente}</strong>
            </span>
          </div>

          <ul className="space-y-2 text-sm">
            {pedido.itens?.map((item) => (
              <li
                key={item.produtoId}
                className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-300"
              >
                <span>
                  {item.quantidade}x {item.nome}
                </span>
                <strong className="text-slate-900 dark:text-white">
                  {formatarPreco(item.subtotal)}
                </strong>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="font-bold text-slate-900 dark:text-white">Total pago</span>
            <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {formatarPreco(pedido.total)}
            </span>
          </div>
        </div>
      ) : (
        <div className="mb-6 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          <span>Pedido processado com sucesso.</span>
        </div>
      )}

      <Link
        to="/"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Voltar para a loja
      </Link>
    </div>
  );
}

export default OrderConfirmation;
