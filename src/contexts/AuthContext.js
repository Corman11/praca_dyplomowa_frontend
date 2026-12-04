import React, { createContext, useContext, useState, useEffect } from  'react';
import useToken from '../useToken';
import { jwtDecode } from 'jwt-decode';
import { API_URL } from '../config.js';


const AuthContext = createContext(null);


export function AuthProvider({ children }) {
  const { token, setToken, removeToken } = useToken();
  const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
  if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

  try {
    const decode = jwtDecode(token.accessToken ?? token);
//Pobieranie danych od uzytkowniku na podstawie tokenu sesji
    console.log("Decoded JWT:", decode);

    const username = decode.sub;
    const roles = decode.roles ?? [];

    console.log("username:", username);
    console.log("roles:", roles);


    setUser({
      username,
      roles
    });

  } catch (err) {
    console.error("Invalid token", err);
    logout();
  } finally {
    setLoading(false);
  }
}, [token]);

//Wysłanie danych logowania
  const login = async (credentials) => {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(credentials)
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();
    console.log(data);
    setToken(data);

    const decode = jwtDecode(data.accessToken);

    console.log(decode);
  
  
  




    // Optionally decode token to set user info
    return data;
  };

  
//Wylogowanie polega na usunięciu tokenu
  const logout = () => {
    removeToken();
    setUser(null);
  };

  const value = {
    token,
    user,
    login,
    logout,
    isAuthenticated: !!token,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}