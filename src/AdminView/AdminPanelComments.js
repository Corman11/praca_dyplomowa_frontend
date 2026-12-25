
import React, { useEffect, useState } from "react";
import { List } from "react-window";
import styles from "../Layouts/AdminViev.module.css";
import { API_URL } from "../config.js";

async function getComments() {
  const tokenData = JSON.parse(localStorage.getItem("token"));
  const token = tokenData?.accessToken;

  if (!token) {
    throw new Error("Brak tokenu autoryzacyjnego");
  }

  const response = await fetch(
    `${API_URL}/api/auth/getAllComments`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    throw new Error("Nie udało się pobrać komentarzy");
  }

  return await response.json();
}

async function deleteComment(commentId) {
  const tokenData = JSON.parse(localStorage.getItem("token"));
  const token = tokenData?.accessToken;

  if (!token) {
    throw new Error("Brak tokenu autoryzacyjnego");
  }

  const response = await fetch(
    `${API_URL}/api/auth/deleteComment/${commentId}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    throw new Error("Nie udało się usunąć komentarza");
  }
}

const CommentRow = ({ index, style, comments, setComments }) => {
  const comment = comments[index];

  return (
    <div style={style} className={styles.userRow}>

      <div className={styles.userInfo}>
        <div className={styles.userData}>

          <h3>{comment.author}</h3>

          <p>
            <strong>Trasa:</strong>{" "}
            {comment.trackTitle || "Brak tytułu"}
          </p>

          <p>
            <strong>Treść komentarza:</strong>{" "}
            {comment.text}
          </p>

          <p>
            <strong>Data dodania:</strong>{" "}
            {comment.date
              ? new Date(comment.date).toLocaleString("pl-PL")
              : "Brak daty"}
          </p>

          <p>
            <strong>ID autora:</strong> {comment.authorId}
          </p>

          <p>
            <strong>ID trasy:</strong> {comment.trackId}
          </p>

        </div>
      </div>

      <button
        className={styles.removeBtn}
        onClick={async () => {
          const confirmed = window.confirm(
            "Czy na pewno chcesz usunąć ten komentarz?"
          );

          if (!confirmed) return;

          try {
            await deleteComment(comment.commentId);

            setComments(prev =>
              prev.filter(c => c.commentId !== comment.commentId)
            );

          } catch (error) {
            console.error("Błąd usuwania komentarza:", error);
            alert("Nie udało się usunąć komentarza.");
          }
        }}
      >
        Usuń komentarz
      </button>

    </div>
  );
};

export default function AdminComments() {

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getComments()
      .then(data => {
        setComments(data.$values || data);
      })
      .catch(err => {
        console.error(err);
        setError("Nie udało się pobrać komentarzy.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <p>Ładowanie komentarzy...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className={styles.container}>

      <h2>Wszystkie komentarze ({comments.length})</h2>

      {comments.length === 0 ? (
        <p>Brak komentarzy.</p>
      ) : (
        <List
          rowComponent={CommentRow}
          rowCount={comments.length}
          rowHeight={190}
          rowProps={{ comments, setComments }}
          style={{ height: 500, width: "100%" }}
        />
      )}

    </div>
  );
}