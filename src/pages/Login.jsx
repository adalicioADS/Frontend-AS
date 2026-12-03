import React, { useState, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { LogIn, AlertCircle, Info, KeyRound } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

/**
 * Página de Login (/login) autenticada contra /usuarios no JSON Server.
 */
export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, estaAutenticado, usuario } = useAuth();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState({});
  const [erroApi, setErroApi] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const emailRef = useRef(null);
  const senhaRef = useRef(null);

  const destino = location.state?.from || '/';
  const avisoRedirecionamento = location.state?.aviso;

  const preencherDemo = (emailDemo, senhaDemo) => {
    setEmail(emailDemo);
    setSenha(senhaDemo);
    setErros({});
    setErroApi(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const novosErros = {};

    if (!email.trim() || !email.includes('@')) {
      novosErros.email = 'Informe um e-mail válido.';
    }
    if (!senha.trim()) {
      novosErros.senha = 'Informe sua senha.';
    }

    setErros(novosErros);

    if (novosErros.email) {
      emailRef.current?.focus();
      return;
    }
    if (novosErros.senha) {
      senhaRef.current?.focus();
      return;
    }

    setEnviando(true);
    setErroApi(null);
    try {
      await login(email, senha);
      navigate(destino, { replace: true });
    } catch (err) {
      setErroApi(err.message || 'Não foi possível realizar o login.');
    } finally {
      setEnviando(false);
    }
  };

  if (estaAutenticado) {
    return (
      <div className="max-w-md mx-auto my-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          Você já está conectado
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
          Sessão ativa como <strong>{usuario.nome}</strong> ({usuario.email}).
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
        >
          Ir para a Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto my-4 sm:my-8">
      <div className="mb-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 mx-auto mb-3 flex items-center justify-center">
          <LogIn className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Acessar Conta
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Entre para cadastrar ou editar produtos na TechStore.
        </p>
      </div>

      {avisoRedirecionamento && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm text-amber-800 dark:text-amber-200"
        >
          <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{avisoRedirecionamento}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4"
      >
        {erroApi && (
          <div
            role="alert"
            className="flex items-start gap-2 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{erroApi}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
          >
            E-mail
          </label>
          <input
            ref={emailRef}
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (erros.email) setErros((prev) => ({ ...prev, email: null }));
            }}
            placeholder="aluno@ulbra.br"
            aria-invalid={Boolean(erros.email)}
            aria-describedby={erros.email ? 'erro-login-email' : undefined}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 ${
              erros.email
                ? 'border-rose-500 focus:ring-rose-500/40'
                : 'border-slate-300 dark:border-slate-700 focus:ring-sky-500/40 focus:border-sky-500'
            }`}
          />
          {erros.email && (
            <p
              id="erro-login-email"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {erros.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-senha"
            className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
          >
            Senha
          </label>
          <input
            ref={senhaRef}
            id="login-senha"
            type="password"
            value={senha}
            onChange={(e) => {
              setSenha(e.target.value);
              if (erros.senha) setErros((prev) => ({ ...prev, senha: null }));
            }}
            placeholder="••••••"
            aria-invalid={Boolean(erros.senha)}
            aria-describedby={erros.senha ? 'erro-login-senha' : undefined}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 ${
              erros.senha
                ? 'border-rose-500 focus:ring-rose-500/40'
                : 'border-slate-300 dark:border-slate-700 focus:ring-sky-500/40 focus:border-sky-500'
            }`}
          />
          {erros.senha && (
            <p
              id="erro-login-senha"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {erros.senha}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          {enviando ? 'Autenticando...' : 'Entrar'}
        </button>

        {/* Credenciais de teste */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-2">
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            Usuários cadastrados no db.json para teste:
          </p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => preencherDemo('aluno@ulbra.br', '123456')}
              className="text-left px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-sky-500 text-xs text-slate-700 dark:text-slate-300 transition-colors"
            >
              <strong>aluno@ulbra.br</strong> • Senha: <code>123456</code> (clique para preencher)
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Login;
