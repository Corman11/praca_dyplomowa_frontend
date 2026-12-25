import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getTrackPreview } from "../RestApiRequests";
import styles from "./TrackPreview.module.css";

import TrackMap from "./OpenStreetMapTrackView";

import { useNavigate } from "react-router-dom";

import Popup from "./popup";

import { API_URL } from "../config";

export default function TrackPreview() {
  const { id } = useParams();

  const [track, setTrack] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [comments, setComments] = useState([]);
const [commentsLoading, setCommentsLoading] = useState(true);
const [commentsError, setCommentsError] = useState(null);


  const [ratingSubmitting, setRatingSubmitting] = useState(false);

  const [createMeetingOpen, setCreateMeetingOpen] = useState(false);


  const navigate = useNavigate();

      //Wyświetlanie gwiazdek
const renderStars = (rating) => {
  return Array.from({ length: 5 }, (_, i) => (
    <span key={i}>
      {i < Math.round(rating) ? "★" : "☆"}
    </span>
  ));
};

 let data = [1, 2, 3, 4, 5];
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

const sendRating = async (trackId, rating, comment) => {
  try {
    const tokenData = JSON.parse(localStorage.getItem("token"));

    if (!tokenData?.accessToken) {
      throw new Error("Brak tokenu autoryzacyjnego");
    }

    const response = await fetch(
      `${API_URL}/api/tracks/updateTrackRating/${trackId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenData.accessToken}`,
        },
        body: JSON.stringify({
          rating: rating,
          comment: comment.trim(),
        }),
      }
    );

    if (!response.ok) {
      const errorMessage = await response.text();
      throw new Error(
        errorMessage || "Nie udało się zapisać oceny"
      );
    }

    return true;
  } catch (error) {
    console.error("Błąd podczas wysyłania oceny:", error);
    throw error;
  }
};

const refreshTrack = async () => {
    const updatedTrack = await getTrackPreview(id);
    setTrack(updatedTrack);
};

const handleSendRating = async () => {
  if (rating === 0 || ratingSubmitting) return;

  try {
    setRatingSubmitting(true);

    await sendRating(track.id, rating, comment);

    const updatedTrack = await getTrackPreview(id);
    setTrack(updatedTrack);

    setRating(0);
    setComment("");

  } catch (error) {
    console.error("Nie udało się zapisać oceny:", error);
  } finally {
    setRatingSubmitting(false);
  }
};
useEffect(() => {
  if (!id) return;

  const fetchComments = async () => {
    try {
      setCommentsLoading(true);
      setCommentsError(null);

      const tokenData = JSON.parse(
        localStorage.getItem("token")
      );

      if (!tokenData?.accessToken) {
        throw new Error("Brak tokenu autoryzacyjnego");
      }

      const response = await fetch(
        `${API_URL}/api/tracks/getComments/${id}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenData.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Nie udało się pobrać opinii");
      }

      const data = await response.json();

      setComments(data);

    } catch (error) {
      console.error("Błąd pobierania opinii:", error);
      setCommentsError("Nie udało się pobrać opinii.");
    } finally {
      setCommentsLoading(false);
    }
  };

  fetchComments();
}, [id]);

  useEffect(() => {
    if (!id) {
      return;
    }

    setLoading(true);

    getTrackPreview(id)
    
      .then(data => {
        console.log("CAŁY TRACK:", data);
    console.log("ZDJĘCIA:", data.images);
        setTrack(data);
      })
      .catch(err => {
        console.error(err);
        setError("Nie udało się pobrać informacji o szlaku.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return <p>Ładowanie szlaku...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!track) {
    return <p>Nie znaleziono szlaku.</p>;
  }

 return (
  <main className={styles.page}>

    <div className={styles.trackPreview}>

      

      {/* NAGŁÓWEK */}
      <header className={styles.header}>

        <div className={styles.titleSection}>
          <span className={styles.category}>
            SZLAK ROWEROWY
          </span>

          <h1>{track.name}</h1>

          <div className={styles.meta}>
            <span>
              Autor: <strong>{track.creatorNickname}</strong>
            </span>

            <span className={styles.separator}>•</span>

            <span>
              Utworzono:{" "}
              {track.creation_date
                ? new Date(track.creation_date).toLocaleDateString("pl-PL")
                : "Brak danych"}
            </span>
          </div>
        </div>

        <span className={styles.trackType}>
          {track.track_type}
        </span>



      </header>


      {/* GŁÓWNA ZAWARTOŚĆ */}
      <div className={styles.content}>

        {/* LEWA  */}
        <section className={styles.info}>

          <div className={styles.card}>

            <h2>O szlaku</h2>

            <p className={styles.description}>
              {track.description || "Brak opisu szlaku."}
            </p>


<button
  type="button"
  onClick={() => setCreateMeetingOpen(true)}
>
  + Utwórz spotkanie z tym szlakiem
</button>

<button onClick={() => navigate("/community")}>
  Powrót
</button>
          </div>


          <div className={styles.card}>

            <h2>Informacje</h2>

            <div className={styles.infoGrid}>

              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>
                  Typ trasy
                </span>

                <strong>
                  {track.track_type || "Brak danych"}
                </strong>
              </div>

              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>
                  Autor
                </span>

                <strong>
                  {track.creatorNickname || "Brak danych"}
                </strong>
              </div>

              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>
                  Data utworzenia
                </span>

                <strong>
                  {track.creation_date
                    ? new Date(track.creation_date)
                        .toLocaleDateString("pl-PL")
                    : "Brak danych"}
                </strong>


               
              </div>

        <div className={styles.card}>

    <div className={styles.card}>
  <h2>Ocena: {renderStars(track.rating || 0)}</h2>

  <h2>Podaj ocenę</h2>

  <div className={styles.stars}>
    {data.map((_, index) => {
      const starIndex = index + 1;

      return (
        <button
          type="button"
          className={styles.starbutton}
          key={starIndex}
          onClick={() => setRating(starIndex)}
          disabled={ratingSubmitting}
        >
          {starIndex <= rating ? "★" : "☆"}
        </button>
      );
    })}
  </div>

  <div className={styles.commentSection}>
    <label htmlFor="trackComment">
      Twoja opinia o szlaku
    </label>

    <textarea
      id="trackComment"
      className={styles.commentInput}
      placeholder="Napisz opinię o szlaku (opcjonalnie)..."
      value={comment}
      onChange={(e) => setComment(e.target.value)}
      maxLength={150}
      rows={4}
      disabled={ratingSubmitting}
    />

    <span className={styles.charCounter}>
      {comment.length}/150
    </span>

    <button
      type="button"
      disabled={rating === 0 || ratingSubmitting}
      onClick={handleSendRating}
    >
      {ratingSubmitting
        ? "Zapisywanie..."
        : "Wyślij ocenę i opinię"}
    </button>
  </div>
</div>



   <h2>Galeria zdjęć</h2>

{track.contentApprovedByAdmin === true ? (
    track.images && track.images.length > 0 ? (
        <div className={styles.imageGallery}>
            {track.images.map((image) => (
                <img
                    key={image.id}
                    src={`${API_URL}${image.url}`}
                    alt={`Zdjęcie szlaku ${track.name}`}
                    className={styles.trackImage}
                />
            ))}
        </div>
    ) : (
        <p>Brak zdjęć dla tego szlaku.</p>
    )
) : (
    <p>Zdjęcia będą widoczne po zatwierdzeniu przez administratora.</p>
)}
</div>

              <button
              type="button"
              onClick={() => navigate(`/tracks/${id}/ride`)}
            >
              Rozpocznij jazdę szlakiem!!!
            </button>

            </div>

          </div>

        </section>


        {/* PRAWA STRONA — MAPA */}
        <section className={styles.mapSection}>

          <div className={styles.mapHeader}>
            <div>
              <h2>Podgląd trasy</h2>

              <p>
                Przebieg szlaku na mapie
              </p>
            </div>
          </div>

          <div className={styles.mapWrapper}>
            <TrackMap coordinates={track.coordinates} />
          </div>

          <div className={styles.commentsCard}>

  <h2>Opinie użytkowników</h2>

  {commentsLoading ? (
    <p>Ładowanie opinii...</p>

  ) : commentsError ? (
    <p>{commentsError}</p>

  ) : comments.length === 0 ? (
    <p>Brak opinii o tym szlaku.</p>

  ) : (
    <div className={styles.commentsList}>

      {comments.map((comment, index) => (
        <div key={index} className={styles.commentItem}>

          <div className={styles.commentHeader}>

            <div className={styles.commentAuthor}>
              <i className="fas fa-user-circle"></i>

              <strong>{comment.author}</strong>
            </div>

            <span className={styles.commentDate}>
              {comment.date
                ? new Date(comment.date).toLocaleDateString("pl-PL")
                : ""}
            </span>

          </div>

          <div className={styles.commentStars}>
            {renderStars(comment.rating)}
          </div>

          <p className={styles.commentText}>
            {comment.text}
          </p>

        </div>
      ))}

    </div>
  )}

</div>

        </section>

      </div>

    </div>

    {createMeetingOpen && (
  <Popup
    track={track}
    onClose={() => setCreateMeetingOpen(false)}
  />
)}

  </main>
);
}