import { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';

/**
 * Custom Hook para alternar entre tema claro e escuro.
 */
export function useTema() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTema deve ser utilizado dentro de um ThemeProvider.');
  }
  return context;
}
