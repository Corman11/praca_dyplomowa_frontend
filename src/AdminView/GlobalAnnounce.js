import React, { useState } from 'react';
import styles from '../Layouts/AdminViev.module.css';
import { API_URL } from '../config.js';

export default function GlobalAnnounce() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function publishAnnouncement(e) {
    e.preventDefault();

    if (!title.trim() || !message.trim()) {
      alert('Uzupełnij tytuł i treść wiadomości.');
      return;
    }

    let token;

    try {
      const tokenData = JSON.parse(localStorage.getItem('token'));
      token = tokenData?.accessToken;
    } catch (error) {
      console.error('Błąd odczytu tokenu:', error);
    }

    if (!token) {
      alert('Brak tokenu uwierzytelniającego.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/auth/publishMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: title.trim(),
          message: message.trim()
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          errorText || `Nie udało się opublikować wiadomości. Status: ${response.status}`
        );
      }

      alert('Wiadomość została opublikowana!');
      setTitle('');
      setMessage('');

    } catch (error) {
      console.error('Błąd publikowania wiadomości:', error);
      alert(error.message || 'Wystąpił błąd podczas publikowania wiadomości.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.announcementPage}>
      <div className={styles.announcementCard}>

        <div className={styles.announcementHeading}>
         

         
        </div>

        <div className={styles.announcementInfo}>
          <p>
            Opublikowana wiadomość będzie widoczna w panelu użytkownika
            jako globalne powiadomienie.
          </p>
        </div>

        <form onSubmit={publishAnnouncement} className={styles.announcementForm}>

          <div className={styles.announcementFormGroup}>
            <div className={styles.announcementLabelRow}>
              <label htmlFor="announcementTitle">Tytuł ogłoszenia</label>
              <span>Wymagane</span>
            </div>

            <input
              id="announcementTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={150}
              required
            />

          </div>

          <div className={styles.announcementFormGroup}>
            <div className={styles.announcementLabelRow}>
              <label htmlFor="announcementMessage">Treść wiadomości</label>
            </div>

            <textarea
              id="announcementMessage"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Wpisz treść ogłoszenia..."
              rows={9}
              required
            />

            <div className={styles.announcementFooter}>
              <span>{message.length} znaków</span>
            </div>
          </div>

          <div className={styles.announcementActions}>
            <button
              type="button"
              className={styles.announcementClearBtn}
              onClick={() => {
                setTitle('');
                setMessage('');
              }}
              disabled={loading || (!title && !message)}
            >
              Wyczyść formularz
            </button>

            <button
              type="submit"
              className={styles.announcementPublishBtn}
              disabled={loading || !title.trim() || !message.trim()}
            >
              {loading ? (
                <>
                  <span className={styles.announcementSpinner}></span>
                  Publikowanie...
                </>
              ) : (
                <>
                  Opublikuj ogłoszenie
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}