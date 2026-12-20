import { Link } from 'react-router-dom';
import styles from './NavBar.module.css';
import { useAuth } from '../contexts/AuthContext';

import { useState } from 'react';

import { jwtDecode } from "jwt-decode";

import { useEffect } from 'react';

import { API_URL } from '../config.js';

export default function Navbar({ onLogout }) {


    const {user, isAuthenticated} = useAuth();

    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    const handleLogout = () => {
    closeMenu();
    onLogout();
};


    console.log("isAuthenticated" + isAuthenticated);

      const token = localStorage.getItem('token');
return (
    <nav className={styles.navbar}>
        <div className={styles.left}>
            <Link to="/" className={styles.logo} onClick={closeMenu}>
                Aplikacja SZLAKI ROWEROWE
            </Link>
        </div>

        <button
            className={`${styles.hamburger} ${menuOpen ? styles.open : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Przełącz menu"
            aria-expanded={menuOpen}
        >
            <span></span>
            <span></span>
            <span></span>
        </button>

        <div className={`${styles.menu} ${menuOpen ? styles.menuOpen : ''}`}>
            {isAuthenticated ? (
                <>
                    <div className={styles.center}>
                        <Link to="/me" onClick={closeMenu}>Mój Profil</Link>
                        <Link to="/community" onClick={closeMenu}>Społeczność</Link>
                        <Link to="/my-tacks" onClick={closeMenu}>Twoje Trasy</Link>
                        <Link to="/track-create" onClick={closeMenu}>
                            Tworzenie nowej Trasy
                        </Link>
                    </div>

                    <div className={styles.right}>
                        <span className={styles.welcome}>
                            Witaj {user?.username || "user"}!
                        </span>

                        <button onClick={handleLogout} className={styles.logoutBtn}>
                            Wyloguj
                        </button>
                    </div>
                </>
            ) : (
                <div className={styles.right}>
                    <Link to="/login" className={styles.loginBtn} onClick={closeMenu}>
                        Zaloguj się
                    </Link>
                </div>
            )}
        </div>
    </nav>
);
}