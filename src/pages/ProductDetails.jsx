import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ShoppingCart,
  Heart,
  Pencil,
  CheckCircle2,
  AlertCircle,
  PackageSearch,
} from 'lucide-react';
import { getProdutoPorId } from '../services/api';
import { formatarPreco, FALLBACK_IMAGE } from '../utils/formatters';
import { useCarrinho } from '../hooks/useCarrinho';
import { useFavoritos } from '../hooks/useFavoritos';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';

/**
 * Página de detalhes do produto (/produto/:id).
 */
export function ProductDetails() {
  const { id } = useParams();
  const { adicionarAoCarrinho, quantidadeNoCarrinho } = useCarrinho();
  const { ehFavorito, alternarFavorito } = useFavoritos();

  const [produto, setProduto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [naoEncontrado, setNaoEncontrado] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const carregarProduto = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNaoEncontrado(false);
    try {
      const dados = await getProdutoPorId(id);
      setProduto(dados);
    } catch (err) {
      if (err.status === 404) {
        setNaoEncontrado(true);
      } else {
        setError(err.message || 'Falha ao carregar detalhes do produto.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let ativo = true;
    const buscar = async () => {
      setLoading(true);
      setError(null);
      setNaoEncontrado(false);
      setFeedback(null);
      try {
        const dados = await getProdutoPorId(id);
        if (ativo) setProduto(dados);
      } catch (err) {
        if (ativo) {
          if (err.status === 404) {
            setNaoEncontrado(true);
          } else {
            setError(err.message || 'Falha ao carregar detalhes do produto.');
          }
        }
      } finally {
        if (ativo) setLoading(false);
      }
    };
    buscar();
    return () => {
      ativo = false;
    };
  }, [id]);

  if (loading) {
    return <LoadingSpinner message="Carregando detalhes do produto..." />;
  }

  if (naoEncontrado) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-10 text-center max-w-lg mx-auto my-8 shadow-sm">
        <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
          <PackageSearch className="w-7 h-7" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          Produto não encontrado
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
          O produto com identificador <strong>#{id}</strong> não existe ou foi removido do catálogo.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Voltar para a Home
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Erro ao carregar produto"
        message={error}
        onRetry={carregarProduto}
      />
    );
  }

  if (!produto) return null;

  const estoqueDisponivel = Number(produto.estoque);
  const qtdCarrinho = quantidadeNoCarrinho(produto.id);
  const esgotado = estoqueDisponivel === 0;
  const limiteAtingido = !esgotado && qtdCarrinho >= estoqueDisponivel;
  const favorito = ehFavorito(produto.id);

  const handleAdicionar = () => {
    const resultado = adicionarAoCarrinho(produto, 1);
    setFeedback(resultado);
  };

  const handleImageError = (e) => {
    if (e.currentTarget.src !== FALLBACK_IMAGE) {
      e.currentTarget.src = FALLBACK_IMAGE;
    }
  };

  return (
    <div>
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-lg px-1 py-0.5"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Voltar para a loja
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-2">
        {/* Imagem */}
        <div className="relative bg-slate-100 dark:bg-slate-800 min-h-[280px] sm:min-h-[380px] flex items-center justify-center">
          <img
            src={produto.imagem}
            alt={produto.nome}
            onError={handleImageError}
            className={`w-full h-full max-h-[460px] object-cover ${
              esgotado ? 'opacity-60 grayscale' : ''
            }`}
          />
          {esgotado && (
            <span className="absolute top-4 left-4 px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-rose-600 text-white shadow">
              Esgotado
            </span>
          )}
        </div>

        {/* Informações e Ações */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              {produto.categoria && (
                <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800/50">
                  {produto.categoria}
                </span>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => alternarFavorito(produto.id)}
                  aria-pressed={favorito}
                  aria-label={favorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                  className={`p-2 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    favorito
                      ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-500'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${favorito ? 'fill-current' : ''}`} aria-hidden="true" />
                </button>
                <Link
                  to={`/editar/${produto.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  Editar
                </Link>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {produto.nome}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-4">
              <span className="text-3xl font-extrabold text-sky-600 dark:text-sky-400">
                {formatarPreco(produto.preco)}
              </span>
              <span
                className={`text-sm font-semibold px-2.5 py-1 rounded-lg ${
                  esgotado
                    ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                    : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {esgotado
                  ? 'Produto esgotado (0 em estoque)'
                  : `${estoqueDisponivel} unidade(s) em estoque`}
              </span>
            </div>

            <div className="mt-6">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Descrição do produto
              </h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {produto.descricao}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            {qtdCarrinho > 0 && (
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Você já possui <strong>{qtdCarrinho}</strong> unidade(s) deste item no carrinho.
              </p>
            )}

            {limiteAtingido && (
              <div
                role="alert"
                className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-sm font-medium text-amber-800 dark:text-amber-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Estoque máximo atingido</span>
              </div>
            )}

            {feedback && feedback.ok && !limiteAtingido && (
              <div
                role="status"
                className="flex items-center justify-between gap-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-sm font-medium text-emerald-800 dark:text-emerald-300"
              >
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {feedback.mensagem}
                </span>
                <Link to="/carrinho" className="underline font-bold whitespace-nowrap">
                  Ver carrinho
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={handleAdicionar}
              disabled={esgotado || limiteAtingido}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 dark:disabled:text-slate-500 disabled:cursor-not-allowed text-white text-base font-bold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
            >
              <ShoppingCart className="w-5 h-5" aria-hidden="true" />
              {esgotado
                ? 'Produto esgotado'
                : limiteAtingido
                ? 'Estoque máximo atingido'
                : 'Adicionar ao carrinho'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
