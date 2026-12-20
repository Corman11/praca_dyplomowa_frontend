import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { jwtDecode } from 'jwt-decode';

// export default function useToken() {
//   const getToken = () => {
//     const tokenString = localStorage.getItem('token');
//     if (!tokenString) {
//       return null;
//     }
    
//     const userToken = JSON.parse(tokenString);
//     const token = userToken?.accessToken;
        
//     if (!token) {
//       return null;
//     }

//     // Decode the token to check expiration
//     try {
//       const decoded = jwtDecode(token);
//       const currentTime = Date.now() / 1000; // Convert to seconds
      
//       // If token is expired, remove it and return null
//       if (decoded.exp < currentTime) {
//         localStorage.removeItem('token');
//         return null;
//       }
      
//       return token;
//     } catch (error) {
//       // If decoding fails, token is invalid
//       localStorage.removeItem('token');
//       return null;
//     }
//   };

//   const [token, setToken] = useState(getToken());

//   const saveToken = userToken => {
//     localStorage.setItem('token', JSON.stringify(userToken));
//     setToken(userToken.accessToken);
//   };

//   const removeToken = () => {
//     localStorage.removeItem('token');
//     setToken(null);
//   };

//   return {
//     setToken: saveToken,
//     token,
//     removeToken
//   };
// }


const STORAGE_KEY = 'token';

export default function useToken() {
  const getToken = useCallback(() => {
    const tokenString = localStorage.getItem(STORAGE_KEY);
    if (!tokenString) {
      return null;
    }

    try {
      const parsed = JSON.parse(tokenString);

      if (typeof parsed === 'string') {
        return { accessToken: parsed, refreshToken: null };
      }

      if (parsed?.accessToken || parsed?.refreshToken) {
        return {
          accessToken: parsed.accessToken ?? null,
          refreshToken: parsed.refreshToken ?? null
        };
      }

      return null;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }, []);

  const [token, setTokenState] = useState(getToken);

  const saveToken = useCallback((userToken) => {
    if (!userToken) {
      localStorage.removeItem(STORAGE_KEY);
      setTokenState(null);
      return;
    }

    const normalized =
      typeof userToken === 'string'
        ? { accessToken: userToken, refreshToken: null }
        : {
            accessToken: userToken.accessToken ?? null,
            refreshToken: userToken.refreshToken ?? null
          };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    setTokenState(normalized);
  }, []);

  const removeToken = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setTokenState(null);
  }, []);

  return {
    setToken: saveToken,
    token,
    removeToken
  };
}