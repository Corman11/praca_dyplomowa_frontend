

import { useState, useEffect } from 'react';
import styles from '../Layouts/AdminViev.module.css';
 
import { List } from 'react-window';


import { getUsersMeeting } from '../RestApiRequests';

import { uploadImage } from '../RestApiRequests';



export default function Popup({ onClose }) {

  const [invitedUsers, setInvitedUsers] = useState([]);

const [users, setUsers] = useState([]);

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

  const requestData = {
    name: meeting.title,
    dateTime: `${meeting.date}T${meeting.time}`,
    description: meeting.description,
    participantIds: invitedUsers.map(user => user.id)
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
  

  const Row = ({ index, style, users }) => {
  const user = users[index];

  return (
    <div style={style} className={styles.postItem}>
      <h3>{user.username} - {user.email}</h3>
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

          <label>
            Nazwa spotkania

            <input
              type="text"
              name="title"
              value={meeting.title}
              onChange={handleChange}
              placeholder="Np. Niedzielna przejażdżka"
              minLength={3}
              maxLength={60}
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
              min={new Date().toLocaleDateString('en-CA')}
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


          <label>
            Opis

            <textarea
              name="description"
              value={meeting.description}
              onChange={handleChange}
              placeholder="Opis spotkania..."
            />
          </label>
<p> Zaproś użytkowników do spotkania </p>

<p>Wyszukaj użytkowników</p>
        <label>
          <input
              type="text"
              name="title"
              value={meeting.title}
              onChange={handleChange}
              
            />

          </label>

          
<h3>Zaproszeni użytkownicy</h3>

{invitedUsers.length === 0 ? (
  <p>Nie zaproszono jeszcze żadnego użytkownika.</p>
) : (
  invitedUsers.map(user => (
    <div key={user.id} style={{ marginBottom: '10px' }}>
      <span>
        {user.username} - {user.email}
      </span>

      <button
        type="button"
        onClick={() => {
          setInvitedUsers(prev =>
            prev.filter(u => u.id !== user.id)
          );
        }}
      >
        Usuń
      </button>
    </div>
  ))
)}
<button type="button" onClick={addUser}>
    Dodaj użytkownika
</button>

 <div className={styles.container}>
     {users.length === 0 ? (
             <p>Nikt jeszcze nie założył konta a serwisie</p>
           ) : (
          <List
             rowComponent={Row}
       rowCount={users.length}
       rowHeight={150}
       height={200}
       width={200}
       rowProps={{ users, inviteUser }}
           />
           )}

      </div>

          <div className={styles.buttons}>
            <button
              type="button"
              onClick={onClose}
            >
              Anuluj
            </button>

            <button type="submit">
              Utwórz Nową trase
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}