import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getTrackPreview } from "../RestApiRequests";
import styles from "./TrackPreview.module.css";

import TrackMap from "./OpenStreetMapTrackView";

import { useNavigate } from "react-router-dom";

export default function TrackPreview() {
  const { id } = useParams();

  const [track, setTrack] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    if (!id) {
      return;
    }

    setLoading(true);

    getTrackPreview(id)
      .then(data => {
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

        {/* LEWA STRONA */}
        <section className={styles.info}>

          <div className={styles.card}>

            <h2>O szlaku</h2>

            <p className={styles.description}>
              {track.description || "Brak opisu szlaku."}
            </p>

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

        </section>

      </div>

    </div>

  </main>
);
}