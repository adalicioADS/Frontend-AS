import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  PackageX,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  PlusCircle,
} from 'lucide-react';
import {
  getProdutosPaginados,
  getTodosProdutos,
  excluirProduto,
} from '../services/api';
import { useCarrinho } from '../hooks/useCarrinho';
import { useFavoritos } from '../hooks/useFavoritos';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';
import DeleteConfirmModal from '../components/DeleteConfirmModal';

const ITENS_POR_PAGINA = 6;

/**
 * Página inicial (Home): listagem paginada de produtos com busca, filtro e ordenação.
 */
export function Home() {
  const { sincronizarProdutoExcluido } = useCarrinho();
  const { removerDosFavoritos } = useFavoritos();

  const [produtos, setProdutos] = useState([]);
  const [totalProdutos, setTotalProdutos] = useState(0);
  const [categorias, setCategorias] = useState([]);

  const [pagina, setPagina] = useState(1);
  const [busca, setBusca] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('TODAS');
  const [ordenacao, setOrdenacao] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [produtoParaExcluir, setProdutoParaExcluir] = useState(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState(null);

  const carregarCategorias = useCallback(async () => {
    try {
      const todos = await getTodosProdutos();
      const unicas = Array.from(
        new Set(todos.map((p) => p.categoria).filter(Boolean))
      ).sort();
      setCategorias(unicas);
    } catch {
      // Categorias serão carregadas quando a API responder
    }
  }, []);

  const carregarProdutos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { items, total } = await getProdutosPaginados({
        page: pagina,
        limit: ITENS_POR_PAGINA,
        search: busca,
        categoria: categoriaSelecionada,
        sortBy: ordenacao,
      });
      setProdutos(items);
      setTotalProdutos(total);
    } catch (err) {
      setError(err.message || 'Erro ao buscar produtos da API.');
    } finally {
      setLoading(false);
    }
  }, [pagina, busca, categoriaSelecionada, ordenacao]);

  useEffect(() => {
    carregarCategorias();
  }, [carregarCategorias]);

  useEffect(() => {
    carregarProdutos();
  }, [carregarProdutos]);

  const totalPaginas = Math.max(1, Math.ceil(totalProdutos / ITENS_POR_PAGINA));

  const handleBuscaChange = (valor) => {
    setBusca(valor);
    setPagina(1);
  };

  const handleCategoriaChange = (valor) => {
    setCategoriaSelecionada(valor);
    setPagina(1);
  };

  const handleOrdenacaoChange = (valor) => {
    setOrdenacao(valor);
    setPagina(1);
  };

  const handleLimparFiltros = () => {
    setBusca('');
    setCategoriaSelecionada('TODAS');
    setOrdenacao('');
    setPagina(1);
  };

  const handleConfirmarExclusao = async () => {
    if (!produtoParaExcluir) return;
    setExcluindo(true);
    setErroExclusao(null);
    try {
      await excluirProduto(produtoParaExcluir.id);
      sincronizarProdutoExcluido(produtoParaExcluir.id);
      removerDosFavoritos(produtoParaExcluir.id);
      setProdutoParaExcluir(null);

      // Volta uma página caso o último item da página atual tenha sido excluído
      if (produtos.length === 1 && pagina > 1) {
        setPagina((p) => p - 1);
      } else {
        carregarProdutos();
      }
      carregarCategorias();
    } catch (err) {
      setErroExclusao(err.message || 'Não foi possível excluir o produto.');
    } finally {
      setExcluindo(false);
    }
  };

  const temFiltrosAtivos =
    busca.trim() !== '' || categoriaSelecionada !== 'TODAS' || ordenacao !== '';

  return (
    <div>
      {/* Cabeçalho da Página */}
      <section className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Catálogo de Produtos
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
            Equipamentos e periféricos selecionados com controle em tempo real de estoque.
          </p>
        </div>

        <Link
          to="/cadastro"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          Cadastrar produto
        </Link>
      </section>

      {/* Barra de Busca, Filtro por Categoria e Ordenação */}
      <section
        aria-label="Filtros do catálogo"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 mb-6 shadow-sm"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4">
          {/* Busca por nome */}
          <div className="md:col-span-5">
            <label
              htmlFor="busca-produto"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Buscar por nome
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="busca-produto"
                type="text"
                value={busca}
                onChange={(e) => handleBuscaChange(e.target.value)}
                placeholder="Ex: Teclado, Mouse, Monitor..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
            </div>
          </div>

          {/* Filtro por categoria */}
          <div className="md:col-span-3">
            <label
              htmlFor="filtro-categoria"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Categoria
            </label>
            <select
              id="filtro-categoria"
              value={categoriaSelecionada}
              onChange={(e) => handleCategoriaChange(e.target.value)}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
            >
              <option value="TODAS">Todas as categorias</option>
              {categorias.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Ordenação por preço */}
          <div className="md:col-span-3">
            <label
              htmlFor="ordenacao-produto"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Ordenar por
            </label>
            <select
              id="ordenacao-produto"
              value={ordenacao}
              onChange={(e) => handleOrdenacaoChange(e.target.value)}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
            >
              <option value="">Padrão (mais recentes)</option>
              <option value="precoAsc">Menor preço</option>
              <option value="precoDesc">Maior preço</option>
              <option value="nomeAsc">Nome (A–Z)</option>
            </select>
          </div>

          {/* Botão Limpar */}
          <div className="md:col-span-1 flex items-end">
            <button
              type="button"
              onClick={handleLimparFiltros}
              disabled={!temFiltrosAtivos}
              title="Limpar filtros"
              aria-label="Limpar filtros"
              className="w-full py-2.5 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span className="md:hidden">Limpar</span>
            </button>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            Exibindo <strong className="text-slate-800 dark:text-slate-200">{produtos.length}</strong> de{' '}
            <strong className="text-slate-800 dark:text-slate-200">{totalProdutos}</strong> produto(s)
          </span>
          <span>
            Página {pagina} de {totalPaginas}
          </span>
        </div>
      </section>

      {/* Estado de Carregamento */}
      {loading && <LoadingSpinner message="Carregando produtos da loja..." />}

      {/* Estado de Erro */}
      {!loading && error && (
        <ErrorState
          title="Não foi possível carregar os produtos"
          message={error}
          onRetry={carregarProdutos}
        />
      )}

      {/* Estado Vazio */}
      {!loading && !error && produtos.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center max-w-lg mx-auto my-8">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center">
            <PackageX className="w-7 h-7" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
            Nenhum produto encontrado
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-5">
            {temFiltrosAtivos
              ? 'Nenhum item corresponde aos filtros aplicados.'
              : 'Ainda não existem produtos cadastrados na loja.'}
          </p>
          {temFiltrosAtivos ? (
            <button
              type="button"
              onClick={handleLimparFiltros}
              className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              Limpar filtros
            </button>
          ) : (
            <Link
              to="/cadastro"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Cadastrar primeiro produto
            </Link>
          )}
        </div>
      )}

      {/* Grid de Produtos */}
      {!loading && !error && produtos.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {produtos.map((produto) => (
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

          {/* Controles de Paginação via JSON Server */}
          {totalPaginas > 1 && (
            <nav
              aria-label="Paginação de produtos"
              className="mt-8 flex items-center justify-center gap-2"
            >
              <button
                type="button"
                onClick={() => setPagina((p) => Math.max(1, p - 1))}
                disabled={pagina === 1}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                Anterior
              </button>

              {Array.from({ length: totalPaginas }, (_, idx) => idx + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPagina(num)}
                  aria-current={pagina === num ? 'page' : undefined}
                  className={`w-10 h-10 rounded-xl text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    pagina === num
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
                disabled={pagina === totalPaginas}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                Próxima
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}

      {/* Modal de Confirmação de Exclusão */}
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

export default Home;
