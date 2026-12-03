import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Pencil, ArrowLeft, PackageSearch } from 'lucide-react';
import { getProdutoPorId, atualizarProduto } from '../services/api';
import { useCarrinho } from '../hooks/useCarrinho';
import ProductForm from '../components/ProductForm';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';

/**
 * Página de edição de produto existente (/editar/:id).
 */
export function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { sincronizarProdutoEditado } = useCarrinho();

  const [produto, setProduto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [naoEncontrado, setNaoEncontrado] = useState(false);
  const [erroCarregamento, setErroCarregamento] = useState(null);

  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState(null);

  const carregarProduto = useCallback(async () => {
    setLoading(true);
    setErroCarregamento(null);
    setNaoEncontrado(false);
    try {
      const dados = await getProdutoPorId(id);
      setProduto(dados);
    } catch (err) {
      if (err.status === 404) {
        setNaoEncontrado(true);
      } else {
        setErroCarregamento(err.message || 'Erro ao carregar dados do produto.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    carregarProduto();
  }, [carregarProduto]);

  const handleUpdate = async (dados) => {
    setEnviando(true);
    setErroEnvio(null);
    try {
      const atualizado = await atualizarProduto(id, dados);
      sincronizarProdutoEditado(atualizado);
      navigate('/');
    } catch (err) {
      setErroEnvio(err.message || 'Falha ao atualizar o produto. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Carregando dados do produto para edição..." />;
  }

  if (naoEncontrado) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center max-w-lg mx-auto my-8">
        <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
          <PackageSearch className="w-7 h-7" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          Produto não encontrado
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
          O produto #{id} não está disponível para edição.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Voltar para a Home
        </Link>
      </div>
    );
  }

  if (erroCarregamento) {
    return (
      <ErrorState
        title="Erro ao carregar produto"
        message={erroCarregamento}
        onRetry={carregarProduto}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
          <Pencil className="w-7 h-7 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          Editar Produto #{id}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Atualize as informações de <strong>{produto?.nome}</strong>. Alterações de estoque sincronizam com o carrinho.
        </p>
      </div>

      <ProductForm
        initialValues={produto}
        onSubmit={handleUpdate}
        submitLabel="Salvar alterações"
        submittingLabel="Atualizando..."
        isSubmitting={enviando}
        apiError={erroEnvio}
      />
    </div>
  );
}

export default EditProduct;
