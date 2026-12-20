
import React, { useEffect, useState } from 'react';
import { List } from 'react-window';
import styles from '../Layouts/AdminViev.module.css';
import { API_URL } from '../config.js';

import styleList from './AdminList.module.css';

async function deleteTrack(trackId) {
  const token = JSON.parse(
    localStorage.getItem("token")
  ).accessToken;

  const response = await fetch(
    `${API_URL}/api/tracks/deleteTrack/${trackId}`,
    {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    throw new Error("Nie udało się usunąć szlaku.");
  }

  return true;
}

// Pobieranie szlaków
async function getTracks() {
  const token = JSON.parse(localStorage.getItem("token")).accessToken;

  const response = await fetch(`${API_URL}/api/auth/getTracks`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });

  if (!response.ok) {
    throw new Error(`Fetch fail: ${response.statusText}`);
  }

  return await response.json();
}

// Zatwierdzanie szlaku
async function approveTrack(trackId) {
  const token = JSON.parse(localStorage.getItem("token")).accessToken;

  const response = await fetch(
    `${API_URL}/api/auth/${trackId}/approve`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Nie udało się zatwierdzić szlaku: ${response.statusText}`);
  }

  return true;
}

export default function ApprovePhotosPanel() {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTracks()
      .then(data => {
        setTracks(data.$values || data);
      })
      .catch(err => console.error("Błąd pobierania szlaków:", err))
      .finally(() => setLoading(false));
  }, []);

  // Wyświetlamy tylko szlaki oczekujące na zatwierdzenie
  const pendingTracks = tracks.filter(
    track => track.contentApprovedByAdmin !== true
  );

const Row = ({ index, style, tracks, onApprove,onDelete }) => {
  const track = tracks[index];

  return (
    <div style={style} className={styleList.trackModerationCard}>

      {/* LEWA STRONA – informacje */}
      <div className={styleList.trackInfo}>
        <h3>{track.name}</h3>

        <p className={styleList.trackAuthor}>
          Autor: {track.creator_name}
        </p>

        <p>{track.description}</p>


        <p>Typ trasy: {track.track_type}</p>

        <button
          className={styleList.approveBtn}
          onClick={() => onApprove(track.id)}
        >
          Zatwierdź szlak
        </button>

        <button
  className={styleList.deleteBtn}
  onClick={() => onDelete(track.id)}
>
  Usuń szlak
</button>
      </div>

      {/* PRAWA STRONA – zdjęcia */}
      <div className={styleList.trackImagesList}>
        {track.images?.length > 0 ? (
          track.images.map(image => (
            <img
              key={image.id}
              src={`${API_URL}${image.url}`}
              alt={`Zdjęcie szlaku ${track.name}`}
              className={styleList.trackImageList}
            />
          ))
        ) : (
          <p className={styleList.noImages}>Brak zdjęć</p>
        )}
      </div>

    </div>
  );
};


  const handleApprove = async (trackId) => {
    const confirmed = window.confirm(
      "Czy na pewno chcesz zatwierdzić ten szlak?"
    );

    if (!confirmed) return;

    try {
      await approveTrack(trackId);

      // Usuwamy zatwierdzony szlak z listy oczekujących
      setTracks(prev =>
        prev.map(track =>
          track.id === trackId
            ? { ...track, contentApprovedByAdmin: true }
            : track
        )
      );

    } catch (err) {
      console.error(err);
      alert("Nie udało się zatwierdzić szlaku.");
    }
  };

  const handleDelete = async (trackId) => {
  const confirmed = window.confirm(
    "Czy na pewno chcesz usunąć ten szlak? " +
    "Tej operacji nie można cofnąć."
  );

  if (!confirmed) return;

  try {
    await deleteTrack(trackId);

    setTracks(prev =>
      prev.filter(track => track.id !== trackId)
    );

    alert("Szlak został usunięty.");
  } catch (err) {
    console.error(err);
    alert("Nie udało się usunąć szlaku.");
  }
};

  if (loading) {
    return <p>Ładowanie szlaków...</p>;
  }

  return (
    <div className={styles.dashboard}>
      <div className={styles.container}>

        {/* <h2>Szlaki oczekujące na zatwierdzenie</h2> */}

        {pendingTracks.length === 0 ? (
          <p>Nie ma szlaków oczekujących na zatwierdzenie.</p>
        ) : (
          <List
            rowComponent={Row}
            rowCount={pendingTracks.length}
            rowHeight={350}
            
            rowProps={{
  tracks: pendingTracks,
  onApprove: handleApprove,
  onDelete: handleDelete
}}
            height={600}
            width="100%"
          />
        )}

      </div>
    </div>
  );
}
