import { useContext } from 'react';
import { CartContext } from '../context/CartContext';

/**
 * Custom Hook para consumir o estado global do carrinho.
 */
export function useCarrinho() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCarrinho deve ser utilizado dentro de um CartProvider.');
  }
  return context;
}
