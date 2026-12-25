
import { useState, useEffect } from 'react';
import styles from './popup.module.css';
 
import { List } from 'react-window';

import { API_URL } from '../config';



import { getUsersMeeting } from '../RestApiRequests';

import { getTracks } from '../RestApiRequests';



export default function Popup({onClose, track  }) {

  const [invitedUsers, setInvitedUsers] = useState([]);

const [users, setUsers] = useState([]);

const [tracks, setTracks]  = useState([]);

const [newRoute, setNewRoute] = useState(null);

const [userSearch, setUserSearch] = useState('');


const filteredUsers = users.filter(user =>
  `${user.name} ${user.email}`
    .toLowerCase()
    .includes(userSearch.toLowerCase())
);


const [selectedTrack, setSelectedTrack] = useState(null);



  const [meeting, setMeeting] = useState({
    title: '',
    date: '',
    time: '',
    description: ''
  });

  const handleChange = (e) => {
    setMeeting({
      ...meeting,
      [e.target.name]: e.target.value
    });
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  if (!track?.id) {
    alert("Nie znaleziono szlaku.");
    return;
  }

  const requestData = {
    name: meeting.title,
    dateTime: `${meeting.date}T${meeting.time}`,
    description: meeting.description,
    participantIds: invitedUsers.map(user => user.id),
    trackID: track.id
  };

  console.log("JSON do wysłania:", requestData);

  const tokenData = JSON.parse(localStorage.getItem("token"));

  if (!tokenData?.accessToken) {
    alert("Brak tokenu autoryzacyjnego.");
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/api/meetings/createMeeting`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tokenData.accessToken}`
        },
        body: JSON.stringify(requestData)
      }
    );

    if (!response.ok) {
      throw new Error("Błąd podczas tworzenia spotkania");
    }

    const responseText = await response.text();

console.log("Odpowiedź backendu:", responseText);

console.log("Spotkanie utworzone!");

alert("Spotkanie zostało utworzone!");
onClose();

  } catch (error) {
    console.error(error);
    alert("Nie udało się utworzyć spotkania.");
  }
};

    useEffect(() => {
        getUsersMeeting()
          .then(data => {

              console.log("JSON z getUsersMeeting:", data);

      console.log(
        "Pełny JSON użytkowników:",
        JSON.stringify(data, null, 2)
      );
      
          setUsers(data.$values || data);})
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
const TrackRow = ({ index, style, tracks }) => {
  const track = tracks[index];

  const isSelected = selectedTrack?.id === track.id;

  return (
    <div
      style={style}
      className={`${styles.trackRow} ${
        isSelected ? styles.selectedTrack : ''
      }`}
    >

      <div className={styles.trackInfo}>

       

        <div>
          <h3>{track.name}</h3>

          <p>
            Autor: <strong>{track.creatorNickname}</strong>
          </p>

          <p>{track.description}</p>

          <div className={styles.trackMeta}>
            <span>⭐ {track.rating}</span>
            <span>♥ {track.likes}</span>
            <span>{track.track_type}</span>
          </div>
        </div>

      </div>

      <button
        type="button"
        className={
          isSelected
            ? styles.selectedTrackBtn
            : styles.selectTrackBtn
        }
        onClick={() => setSelectedTrack(track)}
      >
        {isSelected ? '✓ Wybrano' : 'Wybierz'}
      </button>

    </div>
  );
};

  const Row = ({ index, style, users, inviteUser  }) => {
  const user = users[index];

  return (
    <div style={style} className={styles.postItem}>
<i 
      className="fas fa-user-plus"
      style={{ fontSize: "24px", color: "#3498db" }}
    ></i>

      <h3>{user.name} - {user.email}</h3>
      <button 
          type="button"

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
          <h2>Utwórz nowe spotkanie</h2>

          <button
            className={styles.closeButton}
            onClick={onClose}
          >
            Anuluj
          </button>
        </div>

        <form onSubmit={handleSubmit}>

           <section className={styles.formSection}>
    <h3>Informacje o spotkaniu</h3>

    <p className={styles.sectionDescription}>
      Podaj podstawowe informacje dotyczące planowanego spotkania.
    </p>

    <div className={styles.formGrid}>

      <label className={styles.fullWidth}>
        Nazwa spotkania

        <input
          type="text"
          name="title"
          value={meeting.title}
          onChange={handleChange}
          placeholder="Np. Niedzielna przejażdżka"
          required
        />
      </label>

      <label>
        Data

        <input
          type="date"
          name="date"
          value={meeting.date}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        Godzina

        <input
          type="time"
          name="time"
          value={meeting.time}
          onChange={handleChange}
          required
        />
      </label>

      <label className={styles.fullWidth}>
        Opis

        <textarea
          name="description"
          value={meeting.description}
          onChange={handleChange}
          placeholder="Opisz miejsce spotkania, planowaną trasę..."
        />
      </label>

    </div>
  </section>
<p> Zaproś użytkowników do spotkania </p>

<section className={styles.formSection}>

  <h3> Zaproś użytkowników</h3>

  <p className={styles.sectionDescription}>
    Wybierz osoby, które chcesz zaprosić na spotkanie.
  </p>

  <div className={styles.searchBox}>

    

    <input
      type="text"
      value={userSearch}
      onChange={(e) => setUserSearch(e.target.value)}
      placeholder="Wyszukaj po nazwie lub adresie email..."
    />

  </div>

  <div className={styles.container}>

    {filteredUsers.length === 0 ? (
      <p>
        Nie znaleziono użytkowników.
      </p>
    ) : (
      <List
        rowComponent={Row}
        rowCount={filteredUsers.length}
        rowHeight={100}
        height={250}
        width="100%"
        rowProps={{
          users: filteredUsers,
          inviteUser
        }}
      />
    )}

  </div>


  <h4>Zaproszeni użytkownicy</h4>

  <div className={styles.invitedUsers}>

    {invitedUsers.length === 0 ? (

      <p>
        Nie zaproszono jeszcze żadnego użytkownika.
      </p>

    ) : (

      invitedUsers.map(user => (

        <div
          key={user.id}
          className={styles.invitedUser}
        >

          <span>
            {user.name} ({user.email})
          </span>

          <button
            type="button"
            onClick={() => {
              setInvitedUsers(prev =>
                prev.filter(u => u.id !== user.id)
              );
            }}
          >
            ×
          </button>

        </div>

      ))

    )}

  </div>

</section>







<div className={styles.container}>
  {users.length === 0 ? (
    <p>Nikt jeszcze nie założył konta w serwisie</p>
  ) : (
    <List
  rowComponent={Row}
  rowCount={filteredUsers.length}
  rowHeight={100}
  height={250}
  width="100%"
  rowProps={{ users: filteredUsers, inviteUser }}
/>
  )}
</div>


<div className={styles.buttons}>
  <section className={styles.formSection}>
<div className={styles.selectedRoute}>
  Spotkanie będzie przypisane do szlaku:
  <strong>{track?.name}</strong>
</div>

</section>



  <div className={styles.buttons}>

  <button
    type="button"
    onClick={onClose}
  >
    Anuluj
  </button>

  <button type="submit">
    Utwórz spotkanie
  </button>

</div>
</div>

        </form>

      </div>
    </div>
  );
}