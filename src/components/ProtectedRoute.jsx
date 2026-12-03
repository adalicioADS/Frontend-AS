import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Protege rotas privadas (cadastro e edição), redirecionando usuários não logados para /login.
 */
export function ProtectedRoute({ children }) {
  const { estaAutenticado } = useAuth();
  const location = useLocation();

  if (!estaAutenticado) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          aviso: 'Faça login para acessar o cadastro e a edição de produtos.',
        }}
      />
    );
  }

  return children;
}

export default ProtectedRoute;
