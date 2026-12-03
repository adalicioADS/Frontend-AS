import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { criarProduto } from '../services/api';
import ProductForm from '../components/ProductForm';

/**
 * Página de cadastro de novo produto (/cadastro).
 */
export function CreateProduct() {
  const navigate = useNavigate();
  const [enviando, setEnviando] = useState(false);
  const [erroApi, setErroApi] = useState(null);

  const handleCreate = async (dados) => {
    setEnviando(true);
    setErroApi(null);
    try {
      await criarProduto(dados);
      navigate('/');
    } catch (err) {
      setErroApi(err.message || 'Erro ao cadastrar o produto. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
          <PlusCircle className="w-7 h-7 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          Cadastrar Novo Produto
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Preencha os campos obrigatórios para publicar um item no catálogo da TechStore.
        </p>
      </div>

      <ProductForm
        onSubmit={handleCreate}
        submitLabel="Cadastrar produto"
        submittingLabel="Cadastrando..."
        isSubmitting={enviando}
        apiError={erroApi}
      />
    </div>
  );
}

export default CreateProduct;
