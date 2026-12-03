import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Save, ArrowLeft, AlertCircle } from 'lucide-react';
import { FALLBACK_IMAGE } from '../utils/formatters';

const CATEGORIAS_PADRAO = [
  'Teclados',
  'Mouses',
  'Monitores',
  'Áudio',
  'Acessórios',
];

/**
 * Formulário reutilizável para Cadastro e Edição de produtos.
 */
export function ProductForm({
  initialValues = null,
  onSubmit,
  submitLabel = 'Salvar produto',
  submittingLabel = 'Salvando...',
  isSubmitting = false,
  apiError = null,
}) {
  const [nome, setNome] = useState(initialValues?.nome || '');
  const [descricao, setDescricao] = useState(initialValues?.descricao || '');
  const [preco, setPreco] = useState(
    initialValues?.preco !== undefined ? String(initialValues.preco) : ''
  );
  const [imagem, setImagem] = useState(initialValues?.imagem || '');
  const [estoque, setEstoque] = useState(
    initialValues?.estoque !== undefined ? String(initialValues.estoque) : ''
  );
  const [categoria, setCategoria] = useState(
    initialValues?.categoria || 'Teclados'
  );
  const [erros, setErros] = useState({});

  const nomeRef = useRef(null);
  const descricaoRef = useRef(null);
  const precoRef = useRef(null);
  const imagemRef = useRef(null);
  const estoqueRef = useRef(null);

  useEffect(() => {
    if (initialValues) {
      setNome(initialValues.nome || '');
      setDescricao(initialValues.descricao || '');
      setPreco(
        initialValues.preco !== undefined ? String(initialValues.preco) : ''
      );
      setImagem(initialValues.imagem || '');
      setEstoque(
        initialValues.estoque !== undefined ? String(initialValues.estoque) : ''
      );
      setCategoria(initialValues.categoria || 'Teclados');
    }
  }, [initialValues]);

  const validar = () => {
    const novosErros = {};

    if (!nome.trim()) {
      novosErros.nome = 'O nome do produto é obrigatório.';
    } else if (nome.trim().length < 3) {
      novosErros.nome = 'O nome deve ter pelo menos 3 caracteres.';
    }

    if (!descricao.trim()) {
      novosErros.descricao = 'A descrição do produto é obrigatória.';
    }

    const precoNormalizado = preco.trim().replace(',', '.');
    const precoNumero = Number(precoNormalizado);
    if (!precoNormalizado || Number.isNaN(precoNumero) || precoNumero <= 0) {
      novosErros.preco = 'Informe um preço válido maior que zero.';
    }

    const imagemLimpa = imagem.trim();
    if (!imagemLimpa) {
      novosErros.imagem = 'A URL da imagem é obrigatória.';
    } else if (
      !imagemLimpa.startsWith('http://') &&
      !imagemLimpa.startsWith('https://')
    ) {
      novosErros.imagem = 'A URL da imagem deve iniciar com http:// ou https://.';
    }

    const estoqueLimpo = estoque.trim();
    const estoqueNumero = Number(estoqueLimpo);
    if (
      estoqueLimpo === '' ||
      Number.isNaN(estoqueNumero) ||
      !Number.isInteger(estoqueNumero) ||
      estoqueNumero < 0
    ) {
      novosErros.estoque =
        'Informe um estoque válido (número inteiro maior ou igual a zero).';
    }

    setErros(novosErros);

    // Foca o primeiro campo inválido com useRef
    if (novosErros.nome) {
      nomeRef.current?.focus();
    } else if (novosErros.descricao) {
      descricaoRef.current?.focus();
    } else if (novosErros.preco) {
      precoRef.current?.focus();
    } else if (novosErros.imagem) {
      imagemRef.current?.focus();
    } else if (novosErros.estoque) {
      estoqueRef.current?.focus();
    }

    return Object.keys(novosErros).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validar()) return;

    onSubmit({
      nome: nome.trim(),
      descricao: descricao.trim(),
      preco: Number(preco.trim().replace(',', '.')),
      imagem: imagem.trim(),
      estoque: Number(estoque.trim()),
      categoria: categoria.trim() || 'Acessórios',
    });
  };

  const inputClass = (temErro) =>
    `w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
      temErro
        ? 'border-rose-500 focus:ring-rose-500/40 focus:border-rose-500'
        : 'border-slate-300 dark:border-slate-700 focus:ring-sky-500/40 focus:border-sky-500'
    }`;

  const urlPreviewValida =
    imagem.trim().startsWith('http://') || imagem.trim().startsWith('https://');

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5"
    >
      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{apiError}</span>
        </div>
      )}

      {/* Nome */}
      <div>
        <label
          htmlFor="produto-nome"
          className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
        >
          Nome do produto *
        </label>
        <input
          ref={nomeRef}
          id="produto-nome"
          type="text"
          value={nome}
          onChange={(e) => {
            setNome(e.target.value);
            if (erros.nome) setErros((prev) => ({ ...prev, nome: null }));
          }}
          placeholder="Ex: Teclado Mecânico Keychron K8"
          aria-invalid={Boolean(erros.nome)}
          aria-describedby={erros.nome ? 'erro-nome' : undefined}
          className={inputClass(erros.nome)}
        />
        {erros.nome && (
          <p
            id="erro-nome"
            role="alert"
            className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            {erros.nome}
          </p>
        )}
      </div>

      {/* Descrição */}
      <div>
        <label
          htmlFor="produto-descricao"
          className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
        >
          Descrição *
        </label>
        <textarea
          ref={descricaoRef}
          id="produto-descricao"
          rows={3}
          value={descricao}
          onChange={(e) => {
            setDescricao(e.target.value);
            if (erros.descricao) setErros((prev) => ({ ...prev, descricao: null }));
          }}
          placeholder="Descreva especificações técnicas, diferenciais e compatibilidade..."
          aria-invalid={Boolean(erros.descricao)}
          aria-describedby={erros.descricao ? 'erro-descricao' : undefined}
          className={inputClass(erros.descricao)}
        />
        {erros.descricao && (
          <p
            id="erro-descricao"
            role="alert"
            className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            {erros.descricao}
          </p>
        )}
      </div>

      {/* Preço, Estoque e Categoria */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="produto-preco"
            className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
          >
            Preço (R$) *
          </label>
          <input
            ref={precoRef}
            id="produto-preco"
            type="number"
            step="0.01"
            min="0.01"
            value={preco}
            onChange={(e) => {
              setPreco(e.target.value);
              if (erros.preco) setErros((prev) => ({ ...prev, preco: null }));
            }}
            placeholder="Ex: 499.90"
            aria-invalid={Boolean(erros.preco)}
            aria-describedby={erros.preco ? 'erro-preco' : undefined}
            className={inputClass(erros.preco)}
          />
          {erros.preco && (
            <p
              id="erro-preco"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {erros.preco}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="produto-estoque"
            className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
          >
            Estoque *
          </label>
          <input
            ref={estoqueRef}
            id="produto-estoque"
            type="number"
            step="1"
            min="0"
            value={estoque}
            onChange={(e) => {
              setEstoque(e.target.value);
              if (erros.estoque) setErros((prev) => ({ ...prev, estoque: null }));
            }}
            placeholder="Ex: 10"
            aria-invalid={Boolean(erros.estoque)}
            aria-describedby={erros.estoque ? 'erro-estoque' : undefined}
            className={inputClass(erros.estoque)}
          />
          {erros.estoque && (
            <p
              id="erro-estoque"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {erros.estoque}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="produto-categoria"
            className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
          >
            Categoria
          </label>
          <select
            id="produto-categoria"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className={inputClass(false)}
          >
            {CATEGORIAS_PADRAO.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* URL da Imagem */}
      <div>
        <label
          htmlFor="produto-imagem"
          className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
        >
          URL da imagem *
        </label>
        <input
          ref={imagemRef}
          id="produto-imagem"
          type="url"
          value={imagem}
          onChange={(e) => {
            setImagem(e.target.value);
            if (erros.imagem) setErros((prev) => ({ ...prev, imagem: null }));
          }}
          placeholder="https://images.unsplash.com/..."
          aria-invalid={Boolean(erros.imagem)}
          aria-describedby={erros.imagem ? 'erro-imagem' : undefined}
          className={inputClass(erros.imagem)}
        />
        {erros.imagem && (
          <p
            id="erro-imagem"
            role="alert"
            className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            {erros.imagem}
          </p>
        )}

        {urlPreviewValida && (
          <div className="mt-3 flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <img
              src={imagem.trim()}
              alt="Pré-visualização do produto"
              onError={(e) => {
                if (e.currentTarget.src !== FALLBACK_IMAGE) {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }
              }}
              className="w-16 h-16 rounded-lg object-cover bg-slate-200 dark:bg-slate-800"
            />
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Pré-visualização da imagem informada
            </span>
          </div>
        )}
      </div>

      {/* Botões */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Cancelar
        </Link>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-bold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          {isSubmitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default ProductForm;
