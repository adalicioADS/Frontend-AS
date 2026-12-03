import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/**
 * Custom Hook para consumir o estado global de autenticação.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider.');
  }
  return context;
}
