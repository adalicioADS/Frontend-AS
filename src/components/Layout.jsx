import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Cpu,
  ShoppingCart,
  PlusCircle,
  Heart,
  Sun,
  Moon,
  LogIn,
  LogOut,
  User,
  Menu,
  X,
} from 'lucide-react';
import { useCarrinho } from '../hooks/useCarrinho';
import { useFavoritos } from '../hooks/useFavoritos';
import { useAuth } from '../hooks/useAuth';
import { useTema } from '../hooks/useTema';

/**
 * Componente de Layout comum com cabeçalho persistente, Outlet e rodapé.
 */
export function Layout() {
  const { totalItens } = useCarrinho();
  const { favoritosIds } = useFavoritos();
  const { usuario, estaAutenticado, logout } = useAuth();
  const { tema, alternarTema } = useTema();
  const [menuAberto, setMenuAberto] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
      isActive
        ? 'bg-sky-600 text-white shadow-sm'
        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/80'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      {/* Cabeçalho Global */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
          {/* Logo */}
          <Link
            to="/"
            onClick={() => setMenuAberto(false)}
            className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center shadow-md shadow-sky-600/20 text-white">
              <Cpu className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white block leading-none">
                TechStore
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block mt-0.5">
                Periféricos & Tecnologia
              </span>
            </div>
          </Link>

          {/* Navegação Desktop */}
          <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-1.5">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>

            <NavLink to="/favoritos" className={navLinkClass}>
              <Heart className="w-4 h-4" aria-hidden="true" />
              <span>Favoritos</span>
              {favoritosIds.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400">
                  {favoritosIds.length}
                </span>
              )}
            </NavLink>

            <NavLink to="/carrinho" className={navLinkClass}>
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span>Carrinho</span>
              <span
                aria-label={`${totalItens} itens no carrinho`}
                className="ml-0.5 px-2 py-0.5 text-xs font-bold rounded-full bg-sky-500/20 text-sky-700 dark:text-sky-300"
              >
                {totalItens}
              </span>
            </NavLink>

            <NavLink to="/cadastro" className={navLinkClass}>
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Novo produto</span>
            </NavLink>
          </nav>

          {/* Ações à Direita (Tema + Usuário + Mobile) */}
          <div className="flex items-center gap-2">
            {/* Atalho rápido do Carrinho no mobile */}
            <Link
              to="/carrinho"
              aria-label={`Ir para o carrinho com ${totalItens} itens`}
              className="lg:hidden relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span className="text-xs font-bold">{totalItens}</span>
            </Link>

            {/* Alternar Tema Claro / Escuro */}
            <button
              type="button"
              onClick={alternarTema}
              aria-label={tema === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
              title={tema === 'dark' ? 'Tema claro' : 'Tema escuro'}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              {tema === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" aria-hidden="true" />
              )}
            </button>

            {/* Usuário Logado / Login (Desktop) */}
            <div className="hidden lg:flex items-center gap-2">
              {estaAutenticado ? (
                <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-700">
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                    <User className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                    <span>{usuario.nome}</span>
                  </span>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-slate-700 dark:text-slate-200 hover:text-rose-600 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    Logout
                  </button>
                </div>
              ) : (
                <NavLink to="/login" className={navLinkClass}>
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>Login</span>
                </NavLink>
              )}
            </div>

            {/* Botão Menu Mobile */}
            <button
              type="button"
              onClick={() => setMenuAberto((prev) => !prev)}
              aria-expanded={menuAberto}
              aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
              className="lg:hidden p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              {menuAberto ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Menu Mobile */}
        {menuAberto && (
          <nav
            aria-label="Navegação mobile"
            className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-1.5"
          >
            <NavLink to="/" end onClick={() => setMenuAberto(false)} className={`${navLinkClass} w-full`}>
              Home
            </NavLink>
            <NavLink to="/favoritos" onClick={() => setMenuAberto(false)} className={`${navLinkClass} w-full`}>
              <Heart className="w-4 h-4" aria-hidden="true" />
              <span>Favoritos ({favoritosIds.length})</span>
            </NavLink>
            <NavLink to="/carrinho" onClick={() => setMenuAberto(false)} className={`${navLinkClass} w-full`}>
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span>Carrinho ({totalItens})</span>
            </NavLink>
            <NavLink to="/cadastro" onClick={() => setMenuAberto(false)} className={`${navLinkClass} w-full`}>
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Novo produto</span>
            </NavLink>

            <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-800">
              {estaAutenticado ? (
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                    <User className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                    {usuario.nome}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMenuAberto(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    Logout
                  </button>
                </div>
              ) : (
                <NavLink to="/login" onClick={() => setMenuAberto(false)} className={`${navLinkClass} w-full`}>
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>Login</span>
                </NavLink>
              )}
            </div>
          </nav>
        )}
      </header>

      {/* Conteúdo das Rotas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Outlet />
      </main>

      {/* Rodapé */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950 py-6 text-center text-xs text-slate-500 dark:text-slate-400 px-4">
        <p className="font-medium text-slate-700 dark:text-slate-300">
          TechStore • Avaliação Semestral (AS) • Aplicações Frontend • ULBRA Torres
        </p>
        <p className="mt-1">
          React + Vite • React Router • Context API • Tailwind CSS • JSON Server
        </p>
      </footer>
    </div>
  );
}

export default Layout;
