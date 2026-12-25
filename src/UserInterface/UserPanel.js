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
import { getAdminMEssages } from '../RestApiRequests.js';

import {
  cancelMeeting,
  dropMeeting
} from '../RestApiRequests.js';


import { useAuth } from '../contexts/AuthContext.js';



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


export async function getMeetingDetails(meetingId) {
  const token = JSON.parse(localStorage.getItem("token")).accessToken;

  const response = await fetch(
    `${API_URL}/api/meetings/mettingDetails/${meetingId}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    throw new Error("Nie udało się pobrać szczegółów spotkania.");
  }

  return response.json();
}




export default function UserPanel() {

  

  const {user} = useAuth();


const navigate = useNavigate();

const [allComments, setAllComments] = useState([]);
const [users, setUsers] = useState([]);

const [invitations, setInvitations] = useState([]);


const [createMeetingPanelOpen, setCreateMeetingPanelOpen] = useState(false); 


const [adminMessages, setAdminMessages] = useState([]);

const [selectedAdminMessage, setSelectedAdminMessage] = useState(null);


//popup invitation

const [selectedInvitation, setSelectedInvitation] = useState(null);
const [participants, setParticipants] = useState([]);
const [meetingDetails, setMeetingDetails] = useState(null);
const [loadingParticipants, setLoadingParticipants] = useState(false);
const [participantsError, setParticipantsError] = useState(false);

const [activeMeetingTab, setActiveMeetingTab] = useState("PENDING");


const handleTrackClick = () => {
  if (meetingDetails?.trackId != null) {
    navigate(`/tracks/${meetingDetails.trackId}`);
  }
};



const pendingInvitations = invitations.filter(
  invitation => invitation.status === "PENDING"
);

const acceptedInvitations = invitations.filter(
  invitation => invitation.status === "ACCEPTED"
);

const createdMeetings = invitations.filter(
  invitation => invitation.status === "MEETING_CREATOR"
);

const cancelledMeetings = invitations.filter(
    i => i.status === "CANCELLED" || i.status === "DROPPED"
);

const meetingTabs = [
  {
    id: "PENDING",
    label: "Oczekujące zaproszenia",
    icon: "📩",
    items: pendingInvitations
  },
  {
    id: "ACCEPTED",
    label: "Zaakceptowane spotkania",
    icon: "🚴",
    items: acceptedInvitations
  },
  {
    id: "MEETING_CREATOR",
    label: "Moje spotkania",
    icon: "📅",
    items: createdMeetings
  },
    {
    id: "CANCELLED",
    label: "Nieaktualne Spotkania",
    icon: "📅",
    items: cancelledMeetings
  }
];

const currentTab = meetingTabs.find(
  tab => tab.id === activeMeetingTab
);
 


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



useEffect(() => {
  async function loadAdminMessages() {
    try {
      const data = await getAdminMEssages();

      setAdminMessages(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.$values)
            ? data.$values
            : []
      );
    } catch (err) {
      console.error("Błąd pobierania ogłoszeń:", err);
      setAdminMessages([]);
    }
  }

  loadAdminMessages();
}, []);

useEffect(() => {
  if (!selectedInvitation) return;

  let cancelled = false;

  async function loadMeetingDetails() {
    setLoadingParticipants(true);
    setParticipants([]);
    setMeetingDetails(null);
    setParticipantsError(false);

    try {
      const data = await getMeetingDetails(
        selectedInvitation.meetingID
      );

      console.log("Meeting details JSON:", JSON.stringify(data, null, 2));


     if (!cancelled) {
  setMeetingDetails(data);

  const filteredParticipants = (data.participants || []).filter(
    participant =>
      participant.username !== data.organizerName
  );

  setParticipants(filteredParticipants);
}

    } catch (err) {
      console.error("Błąd pobierania spotkania:", err);

      if (!cancelled) {
        setParticipantsError(true);
      }

    } finally {
      if (!cancelled) {
        setLoadingParticipants(false);
      }
    }
  }

  loadMeetingDetails();

  return () => {
    cancelled = true;
  };

}, [selectedInvitation]);


  
const AdminMessageRow = ({ index, style, messages, onSelect }) => {
  const message = messages[index];

  return (
    <button
      type="button"
      style={style}
      className={styles.adminMessageListItem}
      onClick={() => onSelect(message)}
    >
      <div className={styles.adminMessageListIcon}>
        📢
      </div>

      <div className={styles.adminMessageListContent}>
        <h3>{message.title}</h3>

        <p>
          {message.message?.length > 100
            ? `${message.message.substring(0, 100)}...`
            : message.message}
        </p>

        <span>
          📅 {message.time
            ? new Date(message.time).toLocaleString('pl-PL')
            : 'Brak daty'}
        </span>
      </div>

      <div className={styles.adminMessageListArrow}>
        →
      </div>
    </button>
  );
};
const Row = ({ index, style, invitations, onSelect }) => {
  const invitation = invitations[index];

  return (
    <div style={style} className={styles.invitationRow}>
      <div className={styles.invitationInfo}>
        <div className={styles.meetingIcon}>🚴</div>

        <div>
          <h3>{invitation.name}</h3>

          <p>
            {invitation.dateTime
              ? new Date(invitation.dateTime).toLocaleString("pl-PL")
              : "Brak daty"}
          </p>

          <p>
            {invitation.track_name || "Brak przypisanego szlaku"}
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

        <button
          type="button"
          className={styles.acceptBtn}
          onClick={() => onSelect(invitation)}
        >
          Zobacz spotkanie
        </button>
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
        <p>Rowerzysta: {user?.username || "user"} </p>
      </div>
    </div>


    {/* Szybkie akcje */}
    <div className={styles.actionsGrid}>

   


      

      

    </div>


    {/* Popup */}
    {createMeetingPanelOpen && (
      <Popup
        onClose={() => setCreateMeetingPanelOpen(false)}
      />
    )}














    {selectedAdminMessage && (
  <div
    className={styles.adminMessageOverlay}
    onClick={() => setSelectedAdminMessage(null)}
  >
    <div
      className={styles.adminMessagePopup}
      onClick={(e) => e.stopPropagation()}
    >

      <div className={styles.adminMessagePopupHeader}>
        <div className={styles.adminMessagePopupIcon}>
          📢
        </div>

        <button
          type="button"
          className={styles.adminMessageClose}
          onClick={() => setSelectedAdminMessage(null)}
        >
          ×
        </button>
      </div>
<div className={styles.adminMessagePopupBody}>
  <span className={styles.adminMessageLabel}>
    OGŁOSZENIE ADMINISTRATORA
  </span>

  <h2>{selectedAdminMessage.title}</h2>

  <p className={styles.adminMessageFullContent}>
    {selectedAdminMessage.message}
  </p>

  <span className={styles.adminMessageDate}>
    📅 {selectedAdminMessage.time
      ? new Date(selectedAdminMessage.time).toLocaleString('pl-PL')
      : 'Brak daty'}
  </span>

  <div className={styles.adminMessageDivider}></div>
</div>
 <div className={styles.adminMessagePopupFooter}>
        <button
          type="button"
          onClick={() => setSelectedAdminMessage(null)}
        >
          Zamknij
        </button>
      </div>

    </div>
  </div>
)}

     



{selectedInvitation && (
  <div
    className={styles.adminMessageOverlay}
    onClick={() => setSelectedInvitation(null)}
  >
    <div
      className={styles.adminMessagePopup}
      onClick={(e) => e.stopPropagation()}
    >
      <div className={styles.adminMessagePopupHeader}>
        <div className={styles.adminMessagePopupIcon}>
          🚴
        </div>

        <button
          type="button"
          className={styles.adminMessageClose}
          onClick={() => setSelectedInvitation(null)}
        >
          ×
        </button>
      </div>

      <div className={styles.adminMessagePopupBody}>
        <span className={styles.adminMessageLabel}>
          ZAPROSZENIE NA SPOTKANIE
        </span>

        <h2>{selectedInvitation.name}</h2>

        <p>
          <strong>Data i godzina:</strong>{" "}
          {selectedInvitation.dateTime
            ? new Date(selectedInvitation.dateTime).toLocaleString("pl-PL")
            : "Brak informacji"}
        </p>

    <div className={styles.trackPreview}>
  <strong>Szlak spotkania:</strong>

  {loadingParticipants ? (
    <p>Ładowanie szlaku...</p>
  ) : selectedInvitation.trackDeletedByAdmin ? (
    <p>
      Szlak przypisany do tego spotkania został usunięty
      przez administrację.
    </p>
  ) : meetingDetails?.trackId != null ? (
    <>
      <p>{selectedInvitation.track_name || "Szlak spotkania"}</p>

      <a
  href={`/tracks/${meetingDetails.trackId}`}
  target="_blank"
  rel="noopener noreferrer"
  className={styles.trackLink}
>
  Zobacz szlak →
</a>
    </>
  ) : (
    <p>Nie przypisano szlaku.</p>
  )}
</div>

        {selectedInvitation.trackDeletedByAdmin && (
          <p>
            Szlak przypisany do tego spotkania został usunięty
            przez administrację.
          </p>
        )}

        {selectedInvitation.description && (
          <p>
            <strong>Opis spotkania:</strong>
            <br />
            {selectedInvitation.description}
          </p>
        )}

        {/* Organizator spotkania */}
<div className={styles.organizerSection}>
  <h3>Organizator spotkania</h3>

  {loadingParticipants ? (
    <p>Ładowanie organizatora...</p>
  ) : (
    <p>
      👤 {meetingDetails?.organizerName || "Brak informacji"}
    </p>
  )}
</div>

{/* Opis spotkania */}
<div className={styles.descriptionSection}>
  <h3>Opis spotkania</h3>

  {loadingParticipants ? (
    <p>Ładowanie opisu...</p>
  ) : (
    <p>
      {meetingDetails?.description || "Brak opisu spotkania."}
    </p>
  )}
</div>

        <div className={styles.participantsSection}>
  <h3>Zaproszeni uczestnicy</h3>

  {loadingParticipants ? (
    <p>Ładowanie uczestników...</p>
  ) : participantsError ? (
    <p>Nie udało się pobrać uczestników.</p>
  ) : participants.length === 0 ? (
    <p>Brak zaproszonych uczestników.</p>
  ) : (
    <ul className={styles.participantsList}>
      {participants.map(participant => (
        <li
          key={participant.userId}
          className={styles.participantItem}
        >
          <span>👤 {participant.username} | </span>

          <span
            className={
              participant.status === "ACCEPTED"
                ? styles.acceptedStatus
                : participant.status === "REJECTED"
                  ? styles.rejectedStatus
                  : styles.pendingStatus
            }
          >
            {participant.status === "ACCEPTED"
              ? "Zaakceptowano"
              : participant.status === "REJECTED"
                ? "Odrzucono"
                : "Oczekuje"}
          </span>
        </li>
      ))}
    </ul>
  )}
</div>

        <div className={styles.adminMessageDivider}></div>
      </div>

      <div className={styles.adminMessagePopupFooter}>
        {selectedInvitation.status === "PENDING" && (
          <>
            <button
              type="button"
              className={styles.acceptBtn}
              onClick={async () => {
                try {
                  await acceptInvitation(selectedInvitation.id);

                  setInvitations(prev =>
  prev.map(i =>
    i.id === selectedInvitation.id
      ? { ...i, status: "ACCEPTED" }
      : i
  )
);

                  setSelectedInvitation(null);
                } catch (err) {
                  console.error(err);
                  alert("Nie udało się zaakceptować zaproszenia");
                }
              }}
            >
              ✓ Akceptuj
            </button>

            <button
              type="button"
              className={styles.rejectBtn}
              onClick={async () => {
                try {
                  await rejectInvitation(selectedInvitation.id);

                  setInvitations(prev =>
                    prev.filter(i => i.id !== selectedInvitation.id)
                  );

                  setSelectedInvitation(null);
                } catch (err) {
                  console.error(err);
                  alert("Nie udało się odrzucić zaproszenia");
                }
              }}
            >
              ✕ Odrzuć
            </button>
          </>
        )}



{/* Anulowanie spotkania przez organizatora */}
{selectedInvitation.status === "MEETING_CREATOR" && (
  <button
    type="button"
    className={styles.rejectBtn}
    onClick={async () => {
      if (!window.confirm("Czy na pewno chcesz anulować spotkanie?")) {
        return;
      }

      try {
        await cancelMeeting(selectedInvitation.meetingID);

        setInvitations(prev =>
          prev.filter(i =>
            i.meetingID !== selectedInvitation.meetingID
          )
        );

        setSelectedInvitation(null);
      } catch (err) {
        console.error(err);
        alert("Nie udało się anulować spotkania.");
      }
    }}
  >
    ✕ Anuluj spotkanie
  </button>
)}

{/* Rezygnacja uczestnika */}
{selectedInvitation.status === "ACCEPTED" && (
  <button
    type="button"
    className={styles.rejectBtn}
    onClick={async () => {
      if (!window.confirm("Czy na pewno chcesz zrezygnować ze spotkania?")) {
        return;
      }

      try {
        await dropMeeting(selectedInvitation.id);

        setInvitations(prev =>
          prev.filter(i => i.id !== selectedInvitation.id)
        );

        setSelectedInvitation(null);
      } catch (err) {
        console.error(err);
        alert("Nie udało się zrezygnować ze spotkania.");
      }
    }}
  >
    ✕ Zrezygnuj ze spotkania
  </button>
)}


        <button
          type="button"
          onClick={() => setSelectedInvitation(null)}
        >
          Zamknij
        </button>
      </div>
    </div>
  </div>
)}












    {/* Powiadomienia */}
    <section className={styles.dashboardSection}>
      <div className={styles.sectionHeader}>
        
<div className={styles.messagesList}>
<section className={styles.dashboardSection}>

  <div className={styles.sectionHeader}>
    <div>
      <h2>Powiadomienia globalne</h2>
      <p>Wiadomości i ogłoszenia od administratora.</p>
    </div>

    {adminMessages.length > 0 && (
      <span className={styles.counter}>
        {adminMessages.length}
      </span>
    )}
  </div>

  <div className={styles.adminMessagesContainer}>
    {adminMessages.length === 0 ? (
      <div className={styles.emptyBox}>
        <span className={styles.emptyIcon}>📭</span>
        <h3>Brak nowych powiadomień</h3>
        <p>Administrator nie opublikował jeszcze żadnych wiadomości.</p>
      </div>
    ) : (
      <List
        rowComponent={AdminMessageRow}
        rowCount={adminMessages.length}
        rowHeight={105}
        height={Math.min(adminMessages.length * 105, 420)}
        width="100%"
        rowProps={{
          messages: adminMessages,
          onSelect: setSelectedAdminMessage
        }}
      />
    )}
  </div>

</section>

</div>

      </div>

    </section>







    <section className={styles.dashboardSection}>

  <div className={styles.sectionHeader}>
    <div>
      <h2>Spotkania rowerowe</h2>
      <p>Zarządzaj swoimi spotkaniami i zaproszeniami.</p>
    </div>
  </div>

  {/* Zakładki */}
  <div className={styles.meetingTabs}>

    {meetingTabs.map(tab => (
      <button
        key={tab.id}
        type="button"
        className={`${styles.meetingTab} ${
          activeMeetingTab === tab.id
            ? styles.activeMeetingTab
            : ""
        }`}
        onClick={() => setActiveMeetingTab(tab.id)}
      >
        {tab.icon} {tab.label}

        <span className={styles.tabCounter}>
          {tab.items.length}
        </span>
      </button>
    ))}

  </div>

  {/* Aktualnie wybrana lista */}
<div className={styles.invitationsList}>
  {currentTab.items.length === 0 ? (
    <div className={styles.emptyBox}>
      <span className={styles.emptyIcon}>
        {currentTab.icon}
      </span>

      <h3>Brak spotkań</h3>
      <p>Brak elementów w tej kategorii.</p>
    </div>
  ) : (
    <div className={styles.invitationsScroll}>
      <List
        rowComponent={Row}
        rowCount={currentTab.items.length}
        rowHeight={150}
        rowProps={{
          invitations: currentTab.items,
          onSelect: setSelectedInvitation
        }}
        style={{ height: 400, width: "100%" }}
      />
    </div>
  )}
</div>

</section>








  </div>
);

}