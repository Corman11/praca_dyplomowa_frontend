
import { useState, useEffect } from 'react';
import styles from './TrackCreation.module.css';
 
import { List } from 'react-window';

import BikeRouteMap from "./OpenStreetMap";

import { API_URL } from '../config';

import { useNavigate } from 'react-router-dom';



import { getUsersMeeting } from '../RestApiRequests';



export default function TrackCreation({ onClose }) {

  const [invitedUsers, setInvitedUsers] = useState([]);

  const [routeGeometry, setRouteGeometry] = useState(null);

  const navigate = useNavigate();

const [users, setUsers] = useState([]);

  const [meeting, setMeeting] = useState({
    title: '',
    date: '',
    time: '',
    description: ''
  });

   const [track, setTrack] = useState({
    title: '',
    description: '',
    type: ''
  });

    const [images, setImages] = useState([]);

  const handleChange = (e) => {
    setTrack(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

const handleImagesChange = (e) => {

  const files = Array.from(e.target.files);

  const allowedFormats = [
    "image/png",
    "image/jpeg",
    "image/webp"
  ];

  const maxSize = 5 * 1024 * 1024;

  if (images.length + files.length > 5) {
    alert("Możesz dodać maksymalnie 5 zdjęć.");
    e.target.value = "";
    return;
  }

  for (const file of files) {

    if (!allowedFormats.includes(file.type)) {
      alert(`Nieprawidłowy format pliku: ${file.name}`);
      e.target.value = "";
      return;
    }

    if (file.size > maxSize) {
      alert(`Plik ${file.name} przekracza limit 5 MB.`);
      e.target.value = "";
      return;
    }
  }

  setImages(prev => [
    ...prev,
    ...files
  ]);

  e.target.value = "";
};

  const removeImage = (index) => {
    setImages(prev =>
      prev.filter((_, i) => i !== index)
    );
  };

 
  const handleSubmit = async (e) => {
    e.preventDefault();

    const token =
      JSON.parse(localStorage.getItem("token")).accessToken;

    const formData = new FormData();

    // dane szlaku
    formData.append("name", track.title);
    formData.append("description", track.description);
    formData.append("track_type", track.type);

    formData.append(
    "routeGeometry",
    JSON.stringify(routeGeometry)
);


    // zdjęcia
    images.forEach(image => {
      formData.append("images", image);
    });

    try {
      const response = await fetch(
        `${API_URL}/api/tracks/createTrack`,
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`
          },
          body: formData
        }
      );

      if (!response.ok) {
        const error = await response.text();

        console.error("Status:", response.status);
        console.error("Backend:", error);

        throw new Error(
          "Nie udało się utworzyć szlaku"
        );
      }

    //  const result = await response.json();

      const result = await response.json();

console.log("Utworzony szlak:", result);

navigate(`/tracks/${result.id}`);

    } catch (error) {
      console.error(error);
    }
  };
  

    useEffect(() => {
        getUsersMeeting()
          .then(data => {
          setUsers(data.$values || data)})
          .catch(err => console.error(err));
      }, []);

   const inviteUser = (user) => {
  if (!user) return;

  setInvitedUsers(prev => {
    if (prev.some(invited => invited.id === user.id)) {
      return prev;
    }

    return [...prev, user];
  });
};
  

  const Row = ({ index, style, users, inviteUser  }) => {
  const user = users[index];

  return (
    <div style={style} className={styles.postItem}>
      <h3>{user.name} - {user.email}</h3>
      <h4>{user.accountCreationDate}</h4>
      <button 
         className={styles.removeBtn}
          onClick={() => inviteUser(user)}
          >
        Zaproś użytkownika na spotkanie
      </button>
    </div>
  );
};


  //tworzenie dynamicznej listy dla użytkowników
  const addUser = () => {
  setInvitedUsers([
    ...invitedUsers,
    { name: ''}
  ]);
};

const removeUser = (index) => {
  setInvitedUsers(invitedUsers.filter((_, i) => i !== index));
};

const updateUserList = (index, field, value) => {
  const updated = [...invitedUsers];
  updated[index][field] = value;
  setInvitedUsers(updated);
};

  
  return (
    <div
      className={styles.overlay}
      onClick={onClose}
    >
      <div
        className={styles.popup}
        onClick={(e) => e.stopPropagation()}
      >

        <div className={styles.header}>
          <h2>Opublikuj szlak</h2>

         
        </div>

   <form onSubmit={handleSubmit}>

  <div className={styles.formLayout}>

    {/* LEWA STRONA — FORMULARZ */}
    <div className={styles.formSection}>

      <div className={styles.sectionTitle}>
        <h3>Informacje o szlaku</h3>
        <p>Uzupełnij podstawowe informacje o trasie.</p>
      </div>

      <label>
        Nazwa szlaku

        <input
          type="text"
          name="title"
          value={track.title}
          onChange={handleChange}
         minLength={3}
  maxLength={60}
          required
        />
      </label>

      <label>
        Typ szlaku

        <select
          name="type"
          value={track.type}
          onChange={handleChange}
          required
        >
          <option value="">Wybierz typ</option>
          <option value="ROWEROWY">Rowerowy</option>
          <option value="MTB">MTB</option>
          <option value="SZOSOWY">Szosowy</option>
          <option value="GRAVEL">Gravel</option>
        </select>
      </label>

      <label>
        Opis szlaku

        <textarea
          name="description"
          value={track.description}
          onChange={handleChange}
          minLength={3}
          maxLength={500}
          placeholder="Opisz trasę, jej charakter i najciekawsze miejsca..."
        />
        <p>
  {track.description.length}/500
</p>
      </label>

      <label>
        Zdjęcia szlaku

        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          onChange={handleImagesChange}
            disabled={images.length >= 5}

        />

        <p>
  Dodano zdjęć: {images.length}/5
</p>
      </label>

      {images.length > 0 && (
        <div className={styles.imagePreview}>
          {images.map((image, index) => (
            <div
              key={`${image.name}-${index}`}
              className={styles.imageItem}
            >
              <img
                src={URL.createObjectURL(image)}
                alt={`Zdjęcie szlaku ${index + 1}`}
              />

              <button
                type="button"
                onClick={() => removeImage(index)}
              >
                Usuń
              </button>
            </div>
          ))}
        </div>
      )}

    </div>


    {/* PRAWA STRONA — MAPA */}
    <div className={styles.mapSection}>

      <div className={styles.sectionTitle}>
        <h3>Wyznacz trasę</h3>
        <p>
          Kliknij dwa punkty na mapie, aby określić początek
          i koniec trasy.
        </p>
      </div>

      <BikeRouteMap
        onRouteChange={setRouteGeometry}
      />

    </div>

  </div>


  {/* PRZYCISK */}
  <div className={styles.buttons}>
    <button type="submit">
      Stwórz autorski szlak
    </button>
  </div>

</form>

      </div>
    </div>
  );
}