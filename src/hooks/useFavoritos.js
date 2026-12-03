import { useContext } from 'react';
import { FavoritesContext } from '../context/FavoritesContext';

/**
 * Custom Hook para consumir o estado global de produtos favoritos.
 */
export function useFavoritos() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavoritos deve ser utilizado dentro de um FavoritesProvider.');
  }
  return context;
}
