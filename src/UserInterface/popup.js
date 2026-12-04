
import { useState, useEffect } from 'react';
import styles from './popup.module.css';
 
import { List } from 'react-window';



import { getUsersMeeting } from '../RestApiRequests';

import { getTracks } from '../RestApiRequests';



export default function Popup({ onClose }) {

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

  if (!selectedTrack) {
  alert("Wybierz trasę rowerową.");
  return;
}

  const requestData = {
    name: meeting.title,
    dateTime: `${meeting.date}T${meeting.time}`,
    description: meeting.description,
    participantIds: invitedUsers.map(user => user.id),
    trackID: selectedTrack ? selectedTrack.id : null
  };

  console.log("JSON do wysłania:", requestData);

  const token = JSON.parse(localStorage.getItem("token")).accessToken;

  try {
    const response = await fetch("http://localhost:8080/api/meetings/createMeeting", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      throw new Error("Błąd podczas tworzenia spotkania");
    }

    const result = await response.json();

    console.log("Spotkanie utworzone:", result);

    onClose();

  } catch (error) {
    console.error(error);
  }
};

    useEffect(() => {
        getUsersMeeting()
          .then(data => {
          setUsers(data.$values || data)})
          .catch(err => console.error(err));

          getTracks()
    .then(data => {
      setTracks(data.$values || data);
    })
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

  <h3> Wybór trasy rowerowej</h3>

  <p className={styles.sectionDescription}>
    Wybierz trasę, którą będziecie pokonywać podczas spotkania.
  </p>

  <div className={styles.container}>

    {tracks.length === 0 ? (

      <p>
        W bazie nie ma jeszcze żadnych tras.
      </p>

    ) : (

      <List
        rowComponent={TrackRow}
        rowCount={tracks.length}
        rowHeight={150}
        height={300}
        width="100%"
        rowProps={{ tracks }}
      />

    )}

  </div>


  {selectedTrack && (
    <div className={styles.selectedRoute}>
      Zaplanowana Trasa:
      <strong>{selectedTrack.name}</strong>
    </div>
  )}

</section>

\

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