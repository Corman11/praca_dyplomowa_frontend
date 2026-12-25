import { Link } from 'react-router-dom';
import styles from './Sidebar.module.css';

export default function Sidebar({ onLogout }) {
  return (
    <div className={styles.sidebar}>
      <h3>Panel Administratora</h3>

      <Link to="/admin/users"> Zarządzaj kontami użytkowników</Link>
      
      <Link to="/admin/comments">Moderacja zawartości - Lista Komentarzy</Link>

      <Link to="/admin/photos">Moderacja zawartości - Nowo utworzone szkaki</Link>
      <Link to="/admin/tracks">Moderacja zawartości - Baza szlaków w aplikacji</Link>

      <Link to="/admin/announce"> Powiadomienie Globalne Administratora - Utwórz nowe powiadomienie</Link>



      <button className={styles.logoutBtn} onClick={onLogout}>Wyloguj</button>
    </div>
  );
}