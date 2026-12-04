import React, { useEffect, useState } from 'react';
import { useNavigate,Outlet } from 'react-router-dom';
// import Sidebar from '../Layouts/Sidebar';
import { List } from 'react-window';
import styles from '../Layouts/AdminViev.module.css';
 
import Popup from './popup.js';

import { API_URL } from '../config.js';

//Czy tak mogę????????/
import { getMyInvitations } from '../RestApiRequests.js';
import { acceptInvitation } from '../RestApiRequests.js';
import { rejectInvitation } from '../RestApiRequests.js';



// async function getMyInvitations() {
//   const token = JSON.parse(localStorage.getItem("token")).accessToken;

//   const response = await fetch(`${API_URL}/api/user/myInvitations`, {
//     method: 'GET',
//     headers: {
//       'Content-Type': 'application/json',
//       'Authorization': `Bearer ${token}`
//     }
//   });

//   if (!response.ok) {
//     throw new Error(`Fetch fail: ${response.statusText}`);
//   }

//   const data = await response.json();

//   return data.$values || data;
// }


//To zwykła funkcja JAVASCRIPT, nie można uzywac komponentów react tutaj
async function getMyData() {

  const token = JSON.parse(localStorage.getItem("token")).accessToken;

  console.log("Token do getUsers:"+token);

  const response = await fetch(`${API_URL}/api/user/me`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization' : `Bearer ${token}`

    }
  });


  if(!response.ok){
        console.log("${response.statusText}");

    throw new Error(`Fetch fail: ${response.statusText}`);
  }

  return await response.json();
}

//To zwykła funkcja JAVASCRIPT, nie można uzywac komponentów react tutaj
// async function removeComment( postid, id ) {

//       const token = JSON.parse(localStorage.getItem("token")).token;

//   const response = await fetch(`${API_URL}/api/Posts/${postid}/comments/${id}`, {
//     method: 'DELETE',
//     headers: {
//       'Content-Type': 'application/json',
//       'Authorization' : `Bearer ${token}`
//     }
//   });


//   if(!response.ok){
//         console.log("${response.statusText}");

//     throw new Error(`Fetch fail: ${response.statusText}`);
//   }

//   return true;
// }


export default function UserPanel() {


const navigate = useNavigate();

const [allComments, setAllComments] = useState([]);
const [users, setUsers] = useState([]);

const [invitations, setInvitations] = useState([]);


const [createMeetingPanelOpen, setCreateMeetingPanelOpen] = useState(false); 

 


  //  useEffect(() => {
  //     getUsers()
  //       .then(data => {
  //       setUsers(data.$values || data)})
  //       .catch(err => console.error(err));
  //   }, []);

    useEffect(() => {
  getMyInvitations()
    .then(data => {
      setInvitations(data);
    })
    .catch(err => console.error(err));
}, []);


  //   useEffect(() => {
  // async function load() {
  //   const comments = await getAllComments(posts);
  //   setAllComments(comments);
  // }

//   if (posts.length > 0) {
//     load();
//   }
// }, [posts]);

//   async function getAllComments(posts) {
//   const results = await Promise.all(
//     posts.map(async (post) => {
//       const res = await fetch(
//         `${API_URL}/api/Posts/${post.id}/comments`
//       );

//       if (!res.ok) return [];

//       const data = await res.json();
// return (data.$values || data).map(comment => ({
//   ...comment,
//   postId: post.id,
//   postTitle: post.title
// }));    })
//   );

//   // spłaszczamy tablicę
//   return results.flat();
// }



  // render pojedynczego elementu
//   const Row = ({ index, style, filteredPosts, navigate }) => {
//     const post = filteredPosts[index];

//     return(
//       // <div style={style} className={ styles.postItem}>
//         <div>
//         <h3>{post.title} - {post.authorLogin} </h3>

//  <div className={styles.tagsContainer}>
//         {post.tags?.map(tag => (
//           <span key={tag} className={styles.tag}>
//             #{tag}
//           </span>
//         ))}
//       </div>


//         <div
//       dangerouslySetInnerHTML={{
//         __html: post.contentSnippet
//       }}
//     />
//     <div className={styles.buttonContainer}>
    

//        <button 
//          className={styles.removeBtn}
//            onClick={async () =>  {
  
//      const confirmed = window.confirm(
//     "Czy na pewno chcesz usunąć ten komentarz?"
//   );

//   if (!confirmed) return;

//   try {
//     await removePost(post.id);

//     setPosts(prev =>
//       prev.filter(c => c.id !== post.id)
//     );

//   } catch(err) {
//     console.error(err);
//   }
// }}
//           >
//         Usuń Post
//       </button>

//       </div>
//       </div>
//     );

//   };


// const Row = ({ index, style, users }) => {
//   const user = users[index];

//   return (
//     <div style={style} className={styles.postItem}>
//       <h3>{user.username} - {user.email}</h3>
//       <h4>{user.accountCreationDate}</h4>
//       <button 
//          className={styles.removeBtn}
//            onClick={async () =>  {
  
//      const confirmed = window.confirm(
//     "Czy na pewno chcesz usunąć tego użytkownika?"
//   );

//   if (!confirmed) return;

//   // try {
//   //   await removeComment(comment.postId, comment.id);

//   //   setAllComments(prev =>
//   //     prev.filter(c => c.id !== comment.id)
//   //   );

//   // } catch(err) {
//   //   console.error(err);
  
// }}
//           >
//         Usuń Konto
//       </button>
//     </div>
//   );
// };

const Row = ({ index, style, invitations }) => {
  const invitation = invitations[index];

  return (
    <div style={style} className={styles.invitationRow}>

      <div className={styles.invitationInfo}>

        <div className={styles.meetingIcon}>
          📅
        </div>

        <div>
          <h3>{invitation.name}</h3>

          <p>
            📅 {new Date(invitation.dateTime).toLocaleString('pl-PL')}
          </p>

          <p>
            🚴 {invitation.track_name}
          </p>
        </div>

      </div>


      <div className={styles.invitationActions}>

        <span
          className={
            invitation.status === "PENDING"
              ? styles.pending
              : styles.status
          }
        >
          {invitation.status}
        </span>


        {invitation.status === "PENDING" && (
          <div className={styles.invitationButtons}>

            <button
              className={styles.acceptBtn}
              onClick={async () => {

                try {

                  await acceptInvitation(invitation.id);

                  setInvitations(prev =>
                    prev.filter(i => i.id !== invitation.id)
                  );

                } catch (err) {

                  console.error(err);
                  alert("Nie udało się zaakceptować zaproszenia");

                }
              }}
            >
              ✓ Akceptuj
            </button>


            <button
              className={styles.rejectBtn}
              onClick={async () => {

                try {

                  await rejectInvitation(invitation.id);

                  setInvitations(prev =>
                    prev.filter(i => i.id !== invitation.id)
                  );

                } catch (err) {

                  console.error(err);
                  alert("Nie udało się odrzucić zaproszenia");

                }
              }}
            >
              ✕ Odrzuć
            </button>

          </div>
        )}

      </div>

    </div>
  );
};

return (
  <div className={styles.userDashboard}>

    {/* Nagłówek */}
    <div className={styles.dashboardHeader}>
      <div>
        <h1>Panel użytkownika</h1>
        <p>Rowerzysta: </p>
      </div>
    </div>


    {/* Szybkie akcje */}
    <div className={styles.actionsGrid}>

      <div className={styles.actionCard}>

        <div className={styles.actionContent}>
          <h2>Utwórz spotkanie</h2>
          <p>
            Zorganizuj nowe spotkanie dla społeczności.
          </p>

          <button
            className={styles.primaryBtn}
            onClick={() => setCreateMeetingPanelOpen(true)}
          >
            + Utwórz spotkanie
          </button>
        </div>
      </div>


      

      

    </div>


    {/* Popup */}
    {createMeetingPanelOpen && (
      <Popup
        onClose={() => setCreateMeetingPanelOpen(false)}
      />
    )}


    {/* Powiadomienia */}
    <section className={styles.dashboardSection}>
      <div className={styles.sectionHeader}>
        <div>
          <h2>Powiadomienia Globalne</h2>
        </div>
      </div>

      <div className={styles.emptyBox}>
        <p>Brak nowych powiadomień.</p>
      </div>
    </section>


    {/* Zaproszenia */}
    <section className={styles.dashboardSection}>

      <div className={styles.sectionHeader}>
        <div>
          <h2>Zaproszenia na spotkania</h2>
          <p>
            Tutaj znajdziesz zaproszenia od innych użytkowników.
          </p>
        </div>

        {invitations.length > 0 && (
          <span className={styles.counter}>
            {invitations.length}
          </span>
        )}
      </div>


      <div className={styles.invitationsList}>

        {invitations.length === 0 ? (
          <div className={styles.emptyBox}>
            <span className={styles.emptyIcon}>📭</span>

            <h3>Brak zaproszeń</h3>

            <p>
              Nie masz obecnie żadnych zaproszeń na spotkania.
            </p>
          </div>
        ) : (

          <List
            rowComponent={Row}
            rowCount={invitations.length}
            rowHeight={170}
            height={450}
            width="100%"
            rowProps={{ invitations }}
          />

        )}

      </div>

    </section>

  </div>
);

}