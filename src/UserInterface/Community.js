
import { useState, useEffect } from 'react';
import styles from './Community.module.css';
 
import { List } from 'react-window';

import { Link } from 'react-router-dom';

import { useNavigate } from 'react-router-dom';


import { getUsersMeeting } from '../RestApiRequests';

import { getTracks } from '../RestApiRequests';



export default function Community({ onClose }) {

  const [invitedUsers, setInvitedUsers] = useState([]);

const [users, setUsers] = useState([]);

const [tracks, setTracks]  = useState([]);

const [newRoute, setNewRoute] = useState(null);


const [selectedTrack, setSelectedTrack] = useState(null);



 


 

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
  const navigate = useNavigate();

  if (!track) {
    return null;
  }

  const handleTrackClick = () => {
    navigate(`/tracks/${track.id}`);
  };

  return (
    <div style={style} className={styles.trackRow}>
      
      <div
        className={styles.trackInfo}
        onClick={handleTrackClick}
        style={{ cursor: 'pointer' }}
      >
        <div className={styles.trackHeader}>
          <h3>{track.name}</h3>

          <span className={styles.trackType}>
            {track.track_type}
          </span>
        </div>

        <p className={styles.trackAuthor}>
          Autor: <strong>{track.creator_name}</strong>
        </p>

        <p className={styles.trackDescription}>
          {track.description || 'Brak opisu trasy.'}
        </p>

       
      </div>

    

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

      
        



<h3>SZLAKI ROWEROWE</h3>

<div className={styles.container}>
  {tracks.length === 0 ? (
    <p>Ups, w naszej bazie nie ma jeszcze slaków</p>
  ) : (
    <List
      rowComponent={TrackRow}
      rowCount={tracks.length}
      rowHeight={180}
      height={window.innerHeight - 200}
      width="100%"
      rowProps={{ tracks }}
    />
  )}
</div>



 
</div>

        

      </div>
  );
}