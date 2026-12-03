import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowLeft } from 'lucide-react';
import { getTodosProdutos, excluirProduto } from '../services/api';
import { useFavoritos } from '../hooks/useFavoritos';
import { useCarrinho } from '../hooks/useCarrinho';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';
import DeleteConfirmModal from '../components/DeleteConfirmModal';

/**
 * Página de Produtos Favoritos (/favoritos).
 */
export function Favorites() {
  const {
    favoritosIds,
    ehFavorito,
    removerDosFavoritos,
    limparFavoritosInexistentes,
  } = useFavoritos();
  const { sincronizarProdutoExcluido } = useCarrinho();

  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [produtoParaExcluir, setProdutoParaExcluir] = useState(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState(null);

  const carregarFavoritos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const todos = await getTodosProdutos();
      limparFavoritosInexistentes(todos);
      setProdutos(todos);
    } catch (err) {
      setError(err.message || 'Não foi possível carregar seus favoritos.');
    } finally {
      setLoading(false);
    }
  }, [limparFavoritosInexistentes]);

  useEffect(() => {
    carregarFavoritos();
  }, [carregarFavoritos]);

  const produtosFavoritos = produtos.filter((p) => ehFavorito(p.id));

  const handleConfirmarExclusao = async () => {
    if (!produtoParaExcluir) return;
    setExcluindo(true);
    setErroExclusao(null);
    try {
      await excluirProduto(produtoParaExcluir.id);
      sincronizarProdutoExcluido(produtoParaExcluir.id);
      removerDosFavoritos(produtoParaExcluir.id);
      setProdutoParaExcluir(null);
      carregarFavoritos();
    } catch (err) {
      setErroExclusao(err.message || 'Erro ao excluir produto.');
    } finally {
      setExcluindo(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <Heart className="w-7 h-7 text-rose-500 fill-rose-500" aria-hidden="true" />
            Meus Favoritos
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Produtos salvos no navegador ({favoritosIds.length}).
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Voltar ao catálogo
        </Link>
      </div>

      {loading && <LoadingSpinner message="Carregando produtos favoritos..." />}

      {!loading && error && (
        <ErrorState
          title="Erro ao carregar favoritos"
          message={error}
          onRetry={carregarFavoritos}
        />
      )}

      {!loading && !error && produtosFavoritos.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center max-w-lg mx-auto my-8 shadow-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-rose-50 dark:bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <Heart className="w-7 h-7" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
            Nenhum produto favoritado ainda
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
            Clique no ícone de coração nos produtos da loja para salvá-los aqui.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
          >
            Explorar produtos
          </Link>
        </div>
      )}

      {!loading && !error && produtosFavoritos.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {produtosFavoritos.map((produto) => (
            <ProductCard
              key={produto.id}
              produto={produto}
              onRequestDelete={(prod) => {
                setErroExclusao(null);
                setProdutoParaExcluir(prod);
              }}
            />
          ))}
        </div>
      )}

      <DeleteConfirmModal
        produto={produtoParaExcluir}
        excluindo={excluindo}
        erro={erroExclusao}
        onConfirm={handleConfirmarExclusao}
        onCancel={() => setProdutoParaExcluir(null)}
      />
    </div>
  );
}

export default Favorites;
