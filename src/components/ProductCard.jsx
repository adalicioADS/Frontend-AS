import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2, Heart } from 'lucide-react';
import { formatarPreco, FALLBACK_IMAGE } from '../utils/formatters';
import { useFavoritos } from '../hooks/useFavoritos';

/**
 * Card de exibição individual de produto na listagem.
 */
export function ProductCard({ produto, onRequestDelete }) {
  const { ehFavorito, alternarFavorito } = useFavoritos();
  const favorito = ehFavorito(produto.id);
  const esgotado = Number(produto.estoque) === 0;
  const estoqueBaixo = Number(produto.estoque) > 0 && Number(produto.estoque) <= 2;

  const handleImageError = (e) => {
    if (e.currentTarget.src !== FALLBACK_IMAGE) {
      e.currentTarget.src = FALLBACK_IMAGE;
    }
  };

  return (
    <article className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-sky-500/50 transition-all duration-200 flex flex-col justify-between">
      {/* Área da Imagem */}
      <div>
        <div className="relative h-48 sm:h-52 bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <img
            src={produto.imagem}
            alt={produto.nome}
            onError={handleImageError}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
              esgotado ? 'opacity-60 grayscale' : ''
            }`}
          />

          {/* Selos de Status */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {produto.categoria && (
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-900/80 text-white backdrop-blur-sm">
                {produto.categoria}
              </span>
            )}
            {esgotado && (
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider bg-rose-600 text-white shadow">
                Esgotado
              </span>
            )}
            {estoqueBaixo && (
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500 text-slate-950 shadow">
                Últimas {produto.estoque} un.
              </span>
            )}
          </div>

          {/* Botão Favoritar */}
          <button
            type="button"
            onClick={() => alternarFavorito(produto.id)}
            aria-pressed={favorito}
            aria-label={
              favorito
                ? `Remover ${produto.nome} dos favoritos`
                : `Adicionar ${produto.nome} aos favoritos`
            }
            className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              favorito
                ? 'bg-rose-600 text-white shadow-md'
                : 'bg-white/85 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 hover:text-rose-500'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${favorito ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Informações Principais */}
        <div className="p-4 sm:p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2 min-h-[3rem]">
            {produto.nome}
          </h2>

          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="text-xl font-extrabold text-sky-600 dark:text-sky-400">
              {formatarPreco(produto.preco)}
            </span>
            <span
              className={`text-xs font-medium ${
                esgotado
                  ? 'text-rose-600 dark:text-rose-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {esgotado ? 'Sem estoque' : `Estoque: ${produto.estoque}`}
            </span>
          </div>
        </div>
      </div>

      {/* Ações do Card */}
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-2">
        <Link
          to={`/produto/${produto.id}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
        >
          <Eye className="w-4 h-4" aria-hidden="true" />
          Ver detalhes
        </Link>

        <Link
          to={`/editar/${produto.id}`}
          aria-label={`Editar ${produto.nome}`}
          title="Editar produto"
          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          <Pencil className="w-4 h-4" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Editar</span>
        </Link>

        <button
          type="button"
          onClick={() => onRequestDelete(produto)}
          aria-label={`Excluir ${produto.nome}`}
          title="Excluir produto"
          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900/70 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Excluir</span>
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
