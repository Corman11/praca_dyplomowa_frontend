import { Link } from 'react-router-dom';
import styles from './Sidebar.module.css';

export default function Sidebar({ onLogout }) {
  return (
    <div className={styles.sidebar}>
      <h3>Panel Administratora</h3>

      <Link to="/admin/users"> Zarządzaj kontami użytkowników</Link>
      <Link to="/admin/photos"> Powiadomienie Globalne Administratora - Utwórz nowe powiadomienie</Link>
      <Link to="/admin/announce">Moderacja zawartości - Nowo utworzone szkaki</Link>
      <Link to="/admin/announce">Moderacja zawartości - Baza szlaków w aplikacji</Link>


      <button className={styles.logoutBtn} onClick={onLogout}>Wyloguj</button>
    </div>
  );
}