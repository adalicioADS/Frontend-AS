import React, { createContext, useState, useEffect, useCallback } from 'react';
import { idsIguais } from '../utils/formatters';

export const FavoritesContext = createContext(null);

const FAVORITES_STORAGE_KEY = 'techstore_favoritos';

export function FavoritesProvider({ children }) {
  const [favoritosIds, setFavoritosIds] = useState(() => {
    try {
      const salvo = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return salvo ? JSON.parse(salvo) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoritosIds));
  }, [favoritosIds]);

  const ehFavorito = useCallback(
    (id) => favoritosIds.some((favId) => idsIguais(favId, id)),
    [favoritosIds]
  );

  const alternarFavorito = useCallback((id) => {
    setFavoritosIds((prev) => {
      const existe = prev.some((favId) => idsIguais(favId, id));
      if (existe) {
        return prev.filter((favId) => !idsIguais(favId, id));
      }
      return [...prev, id];
    });
  }, []);

  const removerDosFavoritos = useCallback((id) => {
    setFavoritosIds((prev) => prev.filter((favId) => !idsIguais(favId, id)));
  }, []);

  const limparFavoritosInexistentes = useCallback((produtosApi) => {
    setFavoritosIds((prev) =>
      prev.filter((favId) => produtosApi.some((p) => idsIguais(p.id, favId)))
    );
  }, []);

  return (
    <FavoritesContext.Provider
      value={{
        favoritosIds,
        ehFavorito,
        alternarFavorito,
        removerDosFavoritos,
        limparFavoritosInexistentes,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}
