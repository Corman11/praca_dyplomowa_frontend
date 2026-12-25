import { useState } from "react";
import { API_URL } from "../config";
import styles from "./trackFinishPopup.module.css";

export default function TrackFinishedPopup({ track, onBack }) {
  const [rating, setRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const handleSendRating = async () => {
    if (rating === 0 || submitting || submitted) return;

    try {
      setSubmitting(true);
      setError(null);

      const tokenData = JSON.parse(localStorage.getItem("token"));

      if (!tokenData?.accessToken) {
        throw new Error("Brak tokenu autoryzacyjnego.");
      }

      const response = await fetch(
        `${API_URL}/api/tracks/updateTrackRating/${track.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenData.accessToken}`,
          },
          body: JSON.stringify(rating),
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Nie udało się zapisać oceny.");
      }

      setSubmitted(true);
    } catch (error) {
      console.error("Błąd podczas wysyłania oceny:", error);
      setError(error.message || "Nie udało się zapisać oceny.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.overlay}>
      <div
        className={styles.popup}
        role="dialog"
        aria-modal="true"
        aria-labelledby="finished-title"
      >
        <div className={styles.icon}>🏁</div>

        <h2 id="finished-title">Szlak ukończony!</h2>
        <p>Gratulacje! Ukończono szlak: <strong>{track.name}</strong>.</p>

        {submitted ? (
          <p className={styles.success} role="status">
            Dziękujemy za wystawienie oceny!
          </p>
        ) : (
          <>
            <h3>Oceń szlak</h3>

            <div className={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={styles.starButton}
                  aria-label={`Ocena: ${star} z 5`}
                  aria-pressed={rating === star}
                  disabled={submitting}
                  onClick={() => setRating(star)}
                >
                  {star <= rating ? "★" : "☆"}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={styles.submitButton}
              disabled={rating === 0 || submitting}
              onClick={handleSendRating}
            >
              {submitting ? "Zapisywanie..." : "Wyślij ocenę"}
            </button>
          </>
        )}

        {error && <p className={styles.error} role="alert">{error}</p>}

        <button
          type="button"
          className={styles.backButton}
          disabled={submitting}
          onClick={onBack}
        >
          Wróć do podglądu szlaku
        </button>
      </div>
    </div>
  );
}