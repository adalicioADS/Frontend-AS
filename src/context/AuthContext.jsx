import React, { createContext, useState } from 'react';
import { autenticarUsuario } from '../services/api';

export const AuthContext = createContext(null);

const AUTH_STORAGE_KEY = 'techstore_usuario';

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    try {
      const salvo = localStorage.getItem(AUTH_STORAGE_KEY);
      return salvo ? JSON.parse(salvo) : null;
    } catch {
      return null;
    }
  });

  const login = async (email, senha) => {
    const usuarioAutenticado = await autenticarUsuario(email, senha);
    setUsuario(usuarioAutenticado);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(usuarioAutenticado));
    return usuarioAutenticado;
  };

  const logout = () => {
    setUsuario(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        estaAutenticado: Boolean(usuario),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
