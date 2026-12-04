import { Link } from 'react-router-dom';
import styles from './Sidebar.module.css';

export default function Sidebar({ onLogout }) {
  return (
    <div className={styles.sidebar}>
      <h3>Panel Administratora</h3>

      <Link to="/admin/posts"> Zarządzaj kontami użytkowników</Link>
      <Link to="/admin/announce"> Powiadomienie Globalne Administratora</Link>
      <Link to="/admin/comments">Moderacja zawartości</Link>

      <button className={styles.logoutBtn} onClick={onLogout}>Wyloguj</button>
    </div>
  );
}