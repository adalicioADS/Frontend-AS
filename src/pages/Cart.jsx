import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  ShoppingBag,
  Info,
} from 'lucide-react';
import { useCarrinho } from '../hooks/useCarrinho';
import { useAuth } from '../hooks/useAuth';
import { formatarPreco, FALLBACK_IMAGE } from '../utils/formatters';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';

/**
 * Página do Carrinho (/carrinho) com regras de estoque e finalização de compra.
 */
export function Cart() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const {
    itens,
    totalItens,
    totalCompra,
    carregandoCarrinho,
    erroRevalidacao,
    avisoRevalidacao,
    limparAviso,
    revalidarCarrinho,
    aumentarQuantidade,
    diminuirQuantidade,
    removerDoCarrinho,
    limparCarrinho,
    finalizarCompra,
  } = useCarrinho();

  const [finalizando, setFinalizando] = useState(false);
  const [erroCheckout, setErroCheckout] = useState(null);

  const handleImageError = (e) => {
    if (e.currentTarget.src !== FALLBACK_IMAGE) {
      e.currentTarget.src = FALLBACK_IMAGE;
    }
  };

  const handleFinalizarCompra = async () => {
    setFinalizando(true);
    setErroCheckout(null);
    try {
      const pedidoCriado = await finalizarCompra(usuario);
      navigate('/pedido-confirmado', { state: { pedido: pedidoCriado } });
    } catch (err) {
      setErroCheckout(err.message || 'Erro ao finalizar compra. Tente novamente.');
    } finally {
      setFinalizando(false);
    }
  };

  if (carregandoCarrinho) {
    return <LoadingSpinner message="Sincronizando carrinho com o estoque da loja..." />;
  }

  if (erroRevalidacao) {
    return (
      <ErrorState
        title="Não foi possível validar o carrinho"
        message={erroRevalidacao}
        onRetry={revalidarCarrinho}
      />
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <ShoppingCart className="w-7 h-7 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            Meu Carrinho
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Revise seus produtos e quantidades respeitando o estoque disponível.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-lg px-1"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Continuar comprando
        </Link>
      </div>

      {/* Aviso de revalidação automática (produto excluído ou estoque alterado) */}
      {avisoRevalidacao && (
        <div
          role="alert"
          className="mb-6 flex items-start justify-between gap-3 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-200"
        >
          <div className="flex items-start gap-2.5">
            <Info className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{avisoRevalidacao}</span>
          </div>
          <button
            type="button"
            onClick={limparAviso}
            className="text-xs font-bold underline shrink-0"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Carrinho Vazio */}
      {itens.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center max-w-lg mx-auto my-8 shadow-sm">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center">
            <ShoppingBag className="w-8 h-8" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Seu carrinho está vazio
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
            Explore nosso catálogo de periféricos e adicione produtos para começar sua compra.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Ir para a Home
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Lista de Itens */}
          <div className="lg:col-span-8 space-y-4">
            {itens.map((item) => {
              const noLimiteEstoque = item.quantidade >= item.estoque;
              const subtotal = item.preco * item.quantidade;

              return (
                <article
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row gap-4 sm:items-center justify-between"
                >
                  {/* Imagem + Nome + Preço Unitário */}
                  <div className="flex items-start sm:items-center gap-4 flex-1">
                    <Link
                      to={`/produto/${item.id}`}
                      className="w-20 h-20 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700"
                    >
                      <img
                        src={item.imagem}
                        alt={item.nome}
                        onError={handleImageError}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/produto/${item.id}`}
                        className="text-base font-bold text-slate-900 dark:text-white hover:text-sky-600 dark:hover:text-sky-400 transition-colors line-clamp-2"
                      >
                        {item.nome}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                        <span>
                          Unitário:{' '}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {formatarPreco(item.preco)}
                          </strong>
                        </span>
                        <span>
                          Estoque máximo:{' '}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {item.estoque} un.
                          </strong>
                        </span>
                      </div>

                      {/* Alerta visível ao atingir o estoque máximo */}
                      {noLimiteEstoque && (
                        <p
                          role="alert"
                          className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-semibold"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          Estoque máximo atingido ({item.estoque} disponível)
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Controles de Quantidade, Subtotal e Remover */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => diminuirQuantidade(item.id)}
                        disabled={item.quantidade <= 1}
                        aria-label={`Diminuir quantidade de ${item.nome}`}
                        className="w-9 h-9 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <span
                        aria-label={`Quantidade: ${item.quantidade}`}
                        className="w-9 text-center font-bold text-slate-900 dark:text-white"
                      >
                        {item.quantidade}
                      </span>

                      <button
                        type="button"
                        onClick={() => aumentarQuantidade(item.id)}
                        disabled={noLimiteEstoque}
                        aria-label={`Aumentar quantidade de ${item.nome}`}
                        className="w-9 h-9 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="text-right min-w-[100px]">
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        Subtotal
                      </span>
                      <span className="text-base font-extrabold text-sky-600 dark:text-sky-400">
                        {formatarPreco(subtotal)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => removerDoCarrinho(item.id)}
                      aria-label={`Remover ${item.nome} do carrinho`}
                      title="Remover item"
                      className="p-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 border border-transparent hover:border-rose-200 dark:hover:border-rose-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Resumo da Compra */}
          <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm sticky top-24">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white pb-4 border-b border-slate-200 dark:border-slate-800">
              Resumo do Pedido
            </h2>

            <div className="py-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                <span>Total de itens</span>
                <strong className="text-slate-900 dark:text-white">{totalItens} un.</strong>
              </div>
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                <span>Frete</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  Grátis
                </span>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
                <span className="text-base font-bold text-slate-900 dark:text-white">
                  Total geral
                </span>
                <span className="text-2xl font-extrabold text-sky-600 dark:text-sky-400">
                  {formatarPreco(totalCompra)}
                </span>
              </div>
            </div>

            {erroCheckout && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{erroCheckout}</span>
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleFinalizarCompra}
                disabled={finalizando}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                {finalizando ? 'Processando pedido...' : 'Finalizar compra'}
              </button>

              <button
                type="button"
                onClick={limparCarrinho}
                disabled={finalizando}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/70 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                Limpar carrinho
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default Cart;
