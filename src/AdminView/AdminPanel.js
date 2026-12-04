import React, { useEffect, useState } from 'react';
import { useNavigate,Outlet } from 'react-router-dom';
// import Sidebar from '../Layouts/Sidebar';
import { List } from 'react-window';
import styles from '../Layouts/AdminViev.module.css';
 

import { API_URL } from '../config.js';



//To zwykła funkcja JAVASCRIPT, nie można uzywac komponentów react tutaj
async function getUsers() {

  const token = JSON.parse(localStorage.getItem("token")).accessToken;

  console.log("Token do getUsers:"+token);

  const response = await fetch(`${API_URL}/api/auth/getUsers`, {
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


export default function AdminPanel() {
const navigate = useNavigate();

const [allComments, setAllComments] = useState([]);
const [users, setUsers] = useState([]);

 


   useEffect(() => {
      getUsers()
        .then(data => {
        setUsers(data.$values || data)})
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
const Row = ({ index, style, users }) => {
  const user = users[index];

  return (
    <div style={style} className={styles.userRow}>
      
      <div className={styles.userInfo}>
        

        <div className={styles.userData}>
          <h3>{user.username}</h3>
          <p>{user.email}</p>
        </div>
      </div>

      <div className={styles.date}>
        {/* <span>Utworzono konto</span>
        <strong>
    {new Date(user.account_creationDate).toLocaleDateString('pl-PL')}
        </strong> */}
      </div>

      <button
        className={styles.removeBtn}
        onClick={async () => {

          const confirmed = window.confirm(
            "Czy na pewno chcesz usunąć tego użytkownika?"
          );

          if (!confirmed) return;

          // TODO
          // await removeUser(user.id);
        }}
      >
        Usuń konto
      </button>

    </div>
  );
};

  return (
    <div className={styles.dashboard}>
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
       rowProps={{ users, navigate }}
           />
           )}

      </div>

      <div> Eventy Klubowe </div>

      </div>
  
  );
}