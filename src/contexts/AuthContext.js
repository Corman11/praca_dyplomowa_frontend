import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import useToken from '../useToken';
import { jwtDecode } from 'jwt-decode';
import { API_URL } from '../config.js';


const AuthContext = createContext(null);

function isTokenExpired(jwt, skewSeconds = 5) {
  if (!jwt) return true;
  try {
    const { exp } = jwtDecode(jwt);
    if (!exp) return false;
    return exp <= Date.now() / 1000 + skewSeconds;
  } catch {
    return true;
  }
}


// export function AuthProvider({ children }) {
//   const { token, setToken, removeToken } = useToken();
//   const [user, setUser] = useState(null);

//     const [loading, setLoading] = useState(true);

//     useEffect(() => {
//   if (!token) {
//       setUser(null);
//       setLoading(false);
//       return;
//     }

//   try {
//     const decode = jwtDecode(token.accessToken ?? token);
// //Pobieranie danych od uzytkowniku na podstawie tokenu sesji
//     console.log("Decoded JWT:", decode);

//     const username = decode.sub;
//     const roles = decode.roles ?? [];

//     console.log("username:", username);
//     console.log("roles:", roles);


//     setUser({
//       username,
//       roles
//     });

//   } catch (err) {
//     console.error("Invalid token", err);
//     logout();
//   } finally {
//     setLoading(false);
//   }
// }, [token]);

// //Wysłanie danych logowania
//   const login = async (credentials) => {
//     const response = await fetch(`${API_URL}/api/auth/login`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify(credentials)
//     });

//     if (!response.ok) {
//       throw new Error('Login failed');
//     }

//     const data = await response.json();
//     console.log(data);
//     setToken(data);

//     const decode = jwtDecode(data.accessToken);

//     console.log(decode);
  
  
  




//     // Optionally decode token to set user info
//     return data;
//   };

  
// //Wylogowanie polega na usunięciu tokenu
//   const logout = () => {
//     removeToken();
//     setUser(null);
//   };

//   const value = {
//     token,
//     user,
//     login,
//     logout,
//     isAuthenticated: !!token,
//     loading
//   };

//   return (
//     <AuthContext.Provider value={value}>
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export function useAuth() {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within an AuthProvider');
//   }
//   return context;
// }


export function AuthProvider({ children }) {
  const { token, setToken, removeToken } = useToken();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const tokenRef = useRef(token);
  const refreshPromiseRef = useRef(null);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  const logout = useCallback(() => {
    removeToken();
    tokenRef.current = null;
    setUser(null);
  }, [removeToken]);

  const refreshAccessToken = useCallback(async () => {
    const currentRefreshToken = tokenRef.current?.refreshToken;
    if (!currentRefreshToken) {
      logout();
      return null;
    }

    if (!refreshPromiseRef.current) {
      refreshPromiseRef.current = (async () => {
        try {
          const response = await fetch(`${API_URL}/api/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: currentRefreshToken })
          });

          if (!response.ok) {
            throw new Error('Refresh failed');
          }

          const data = await response.json(); // { accessToken, refreshToken }
          const nextTokens = {
            accessToken: data.accessToken,
            refreshToken: data.refreshToken ?? currentRefreshToken
          };

          setToken(nextTokens);
          tokenRef.current = nextTokens;
          return nextTokens.accessToken;
        } catch (err) {
          console.error('Token refresh failed:', err);
          logout();
          return null;
        } finally {
          refreshPromiseRef.current = null;
        }
      })();
    }

    return refreshPromiseRef.current;
  }, [logout, setToken]);

  useEffect(() => {
    let cancelled = false;

    const initAuth = async () => {
      const accessToken = token?.accessToken;
      const refreshToken = token?.refreshToken;

      if (!accessToken && !refreshToken) {
        if (!cancelled) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        let activeAccessToken = accessToken;

        if (!activeAccessToken || isTokenExpired(activeAccessToken)) {
          activeAccessToken = refreshToken ? await refreshAccessToken() : null;
        }

        if (!activeAccessToken) {
          if (!cancelled) {
            setUser(null);
            setLoading(false);
          }
          return;
        }

        const decoded = jwtDecode(activeAccessToken);
        if (!cancelled) {
          setUser({
            username: decoded.sub,
            roles: decoded.roles ?? []
          });
        }
      } catch (err) {
        console.error('Invalid token', err);
        if (!cancelled) {
          logout();
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    initAuth();

    return () => {
      cancelled = true;
    };
  }, [token, logout, refreshAccessToken]);

  const login = async (credentials) => {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();
    const nextTokens = {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken ?? null
    };

    setToken(nextTokens);
    tokenRef.current = nextTokens;

    if (nextTokens.accessToken) {
      const decoded = jwtDecode(nextTokens.accessToken);
      setUser({
        username: decoded.sub,
        roles: decoded.roles ?? []
      });
    }

    return data;
  };

  const authFetch = useCallback(async (url, options = {}) => {
    const makeRequest = (jwt) =>
      fetch(url, {
        ...options,
        headers: {
          ...(options.headers || {}),
          ...(jwt ? { Authorization: `Bearer ${jwt}` } : {})
        }
      });

    let response = await makeRequest(tokenRef.current?.accessToken);

    if (response.status === 401 && tokenRef.current?.refreshToken) {
      const newAccessToken = await refreshAccessToken();
      if (newAccessToken) {
        response = await makeRequest(newAccessToken);
      }
    }

    return response;
  }, [refreshAccessToken]);

  const value = {
    token,
    user,
    login,
    logout,
    refreshAccessToken,
    authFetch,
    isAuthenticated: Boolean(user),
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