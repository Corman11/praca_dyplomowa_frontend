import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import './Login.css';

import { API_URL } from '../config.js';


//To zwykła funkcja JAVASCRIPT, nie można uzywac komponentów react tutaj
async function RegisterUser(credentials) {

  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(credentials)
  });

    if (!response.ok) {
    throw new Error(`Register failed: ${response.statusText}`);
  }

  return true; //dziwnie mozna zmienic potem jakos
}


export default function Register() {

  let navigate = useNavigate();


  const [username, setUserName] = useState("");
const [password, setPassword] = useState("");

const [repeatpassword, setRepeatpassword] = useState("");
const [email, setEmail] = useState("");


  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);


  // Login: 3-20 znaków, litery, cyfry i _
const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;

// Hasło: minimum 8 znaków, mała i wielka litera,
// cyfra i znak specjalny
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

// E-mail
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

 const handleSubmit = async e => {
  e.preventDefault();

  if (!username || !password || !repeatpassword || !email) {
    setError("Wypełnij wszystkie pola.");
    return;
  }

  if (!usernameRegex.test(username)) {
    setError("Login musi mieć od 3 do 20 znaków. Dozwolone są litery, cyfry i znak _.");
    return;
  }

  if (!passwordRegex.test(password)) {
    setError(
      "Hasło musi mieć minimum 8 znaków, jedną dużą literę, jedną małą literę, cyfrę i znak specjalny."
    );
    return;
  }

  if (password !== repeatpassword) {
    setError("Hasła nie są identyczne.");
    return;
  }

  if (!emailRegex.test(email)) {
    setError("Podaj poprawny adres e-mail.");
    return;
  }

  setError(null);
  setLoading(true);

  try {
    await RegisterUser({
      username,
      password,
      confirmPassword: repeatpassword,
      email
    });

    navigate("/login", {
      state: { message: "Konto zostało utworzone!" }
    });

  } catch (err) {
    setError(err.message || "Nie udało się utworzyć konta.");
  } finally {
    setLoading(false);
  }
};

  return(
    <div className="login-wrapper">
      <div className="login-card">
      <h1>Tworzenie nowego konta</h1>
      {error && <div className="error-message">{error}</div>}
      <form onSubmit={handleSubmit}>
        <label>
          <p>Login</p>
          <input
  type="text"
  value={username}
  onChange={e => setUserName(e.target.value)}
  disabled={loading}
  minLength={3}
  maxLength={20}
  pattern="[a-zA-Z0-9_]{3,20}"
  required
  autoComplete="username"
/>
        </label>
        <label>
          <p>Hasło</p>
         <input
  type="password"
  value={password}
  onChange={e => setPassword(e.target.value)}
  disabled={loading}
  minLength={8}
  required
  autoComplete="new-password"
/>
        </label>
        <label>
          <p>Powtórz hasło</p>
         <input
  type="password"
  value={repeatpassword}
  onChange={e => setRepeatpassword(e.target.value)}
  disabled={loading}
  minLength={8}
  required
  autoComplete="new-password"
/>
        </label>
        <label>
          <p>Podaj adres e-mail</p>
          <input
  type="email"
  value={email}
  onChange={e => setEmail(e.target.value)}
  disabled={loading}
  required
  autoComplete="email"
/>
        </label>
        <div>
           
        <button 
            type="submit" 
            className="register-btn"
             disabled={
    loading ||
    !username ||
    !password ||
    !repeatpassword ||
    !email||
    password !== repeatpassword
  }
            >
            {loading ? 'Rejestrowanie...' : 'Zarejestruj się'}
        </button>
          
          

        </div>
      </form>
       <button  className="login-btn" onClick={()=> navigate("/login")}>
                Masz już konto? Zaloguj się...
          </button>
          </div>
    </div>
  );
}

// Login.propTypes = {
//   setToken: PropTypes.func.isRequired
// };