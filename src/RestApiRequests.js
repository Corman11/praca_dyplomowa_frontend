import { API_URL } from "./config";
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';


//To poniżej niedawno implementacja refresh toekn

let refreshPromise = null;

function getStoredTokens() {
  try {
    return JSON.parse(localStorage.getItem('token'));
  } catch {
    return null;
  }
}

async function refreshAccessToken() {
  const tokens = getStoredTokens();
  if (!tokens?.refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: tokens.refreshToken })
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Refresh failed');
        const next = await res.json();
        const normalized = {
          accessToken: next.accessToken,
          refreshToken: next.refreshToken ?? tokens.refreshToken
        };
        localStorage.setItem('token', JSON.stringify(normalized));
        return normalized.accessToken;
      })
      .catch(() => {
        localStorage.removeItem('token');
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}


export async function apiRequest(path, options = {}) {
  const tokens = getStoredTokens();
  let accessToken = tokens?.accessToken;

  const run = (jwt) => {
    const headers = {
      ...(options.headers || {}),
      ...(jwt ? { Authorization: `Bearer ${jwt}` } : {})
    };

    // Nie ustawiaj Content-Type dla FormData.
    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    return fetch(`${API_URL}${path}`, {
      ...options,
      headers
    });
  };

  let response = await run(accessToken);

  if (response.status === 401 && tokens?.refreshToken) {
    accessToken = await refreshAccessToken();

    if (accessToken) {
      response = await run(accessToken);
    }
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Fetch failed: ${response.status} ${errorText}`);
  }

  // Endpoint nie zwraca treści.
  if (
    options.responseType === 'void' ||
    response.status === 204
  ) {
    return true;
  }

  // Odpowiedź tekstowa.
  if (options.responseType === 'text') {
    return response.text();
  }

  // Domyślnie JSON.
  return response.json();
}



export async function cancelMeeting(meetingId) {

  const token = JSON.parse(
    localStorage.getItem("token")
  ).accessToken;

  const response = await fetch(
    `${API_URL}/api/meetings/cancel/${meetingId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    throw new Error("Nie udało się anulować spotkania.");
  }

  return true;
}


export async function dropMeeting(invitationId) {

  const token = JSON.parse(
    localStorage.getItem("token")
  ).accessToken;

  const response = await fetch(
    `${API_URL}/api/meetings/drop/${invitationId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    throw new Error("Nie udało się zrezygnować ze spotkania.");
  }

  return true;
}

export async function getAdminMEssages() {
  const data = await apiRequest("/api/user/getAdminMessages");
  return Array.isArray(data) ? data : data?.$values || [];
}

export function getUsersMeeting() {
  return apiRequest("/api/user/getUsers");
}

export function getTracks() {
  return apiRequest("/api/tracks/getTracks");
}

export function getTrackPreview(id) {
  return apiRequest(`/api/tracks/getTrackPreview/${id}`);
}

export async function getMyInvitations() {
  const data = await apiRequest("/api/user/myInvitations");
  return data?.$values || data || [];
}

export function acceptInvitation(invitationId) {
  return apiRequest(`/api/meetings/invitation/accept/${invitationId}`, {
    method: "PUT",
    responseType: "void"
  });
}

export function rejectInvitation(invitationId) {
  return apiRequest(`/api/meetings/invitation/reject/${invitationId}`, {
    method: "PUT",
    responseType: "void"
  });
}

export function uploadImage(file) {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest("/api/images/upload", {
    method: "POST",
    body: formData,
    responseType: "text"
  });
}

// To było dodane niedawno^



// export async function getAdminMEssages() {
//   const tokenData = JSON.parse(localStorage.getItem("token"));
//   const token = tokenData?.accessToken;

//   if (!token) {
//     throw new Error("Brak tokenu autoryzacyjnego");
//   }

//   const response = await fetch(
//     `${API_URL}/api/user/getAdminMessages`,
//     {
//       method: "GET",
//       headers: {
//         "Content-Type": "application/json",
//         "Authorization": `Bearer ${token}`
//       }
//     }
//   );

//   if (!response.ok) {
//     const errorText = await response.text();

//     throw new Error(
//       `Fetch failed: ${response.status} ${errorText}`
//     );
//   }

//   const data = await response.json();

//   return Array.isArray(data)
//     ? data
//     : data?.$values || [];
// }

// //To zwykła funkcja JAVASCRIPT, nie można uzywac komponentów react tutaj
// export async function getUsersMeeting() {

//   const token = JSON.parse(localStorage.getItem("token")).accessToken;

//   console.log("Token do getUsers:"+token);

//   const response = await fetch(`${API_URL}/api/user/getUsers`, {
//     method: 'GET',
//     headers: {
//       'Content-Type': 'application/json',
//       'Authorization' : `Bearer ${token}`

//     }
//   });


//   if(!response.ok){
//         console.log("${response.statusText}");

//     throw new Error(`Fetch fail: ${response.statusText}`);
//   }

//   return await response.json();
// }

// //To zwykła funkcja JAVASCRIPT, nie można uzywac komponentów react tutaj
// export async function getTracks() {

//   const token = JSON.parse(localStorage.getItem("token")).accessToken;

//   console.log("Token do getUsers:"+token);

//   const response = await fetch(`${API_URL}/api/tracks/getTracks`, {
//     method: 'GET',
//     headers: {
//       'Content-Type': 'application/json',
//       'Authorization' : `Bearer ${token}`

//     }
//   });

  

  


//   if(!response.ok){
//         console.log("${response.statusText}");

//     throw new Error(`Fetch fail: ${response.statusText}`);
//   }

//   return await response.json();
// }



// export async function getTrackPreview( id ){

//   const token = JSON.parse(localStorage.getItem("token")).accessToken;

//   console.log("Token do getUsers:"+token);

//   const response = await fetch(`${API_URL}/api/tracks/getTrackPreview/${id}`, {
//     method: 'GET',
//     headers: {
//       'Content-Type': 'application/json',
//       'Authorization' : `Bearer ${token}`

//     }
//   });

  


//   if(!response.ok){
//         console.log("${response.statusText}");

//     throw new Error(`Fetch fail: ${response.statusText}`);
//   }

//   return await response.json();

// }

// export async function getMyInvitations() {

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

// export async function acceptInvitation(invitationId) {
//   const token = JSON.parse(localStorage.getItem("token")).accessToken;

//   const response = await fetch(
//     `${API_URL}/api/meetings/invitation/accept/${invitationId}`,
//     {
//       method: 'PUT',
//       headers: {
//         'Authorization': `Bearer ${token}`
//       }
//     }
//   );

//   if (!response.ok) {
//     throw new Error(`Nie udało się zaakceptować zaproszenia`);
//   }
// }


// export async function rejectInvitation(invitationId) {
//   const token = JSON.parse(localStorage.getItem("token")).accessToken;

//   const response = await fetch(
//     `${API_URL}/api/meetings/invitation/reject/${invitationId}`,
//     {
//       method: 'PUT',
//       headers: {
//         'Authorization': `Bearer ${token}`
//       }
//     }
//   );

//   if (!response.ok) {
//     throw new Error(`Nie udało się zaakceptować zaproszenia`);
//   }
// }


// export const uploadImage = async (file) => {
//     const formData = new FormData();

//     formData.append("file", file);

//     const response = await fetch(
//         "http://localhost:8080/api/images/upload",
//         {
//             method: "POST",
//             body: formData
//         }
//     );

//     if (!response.ok) {
//         throw new Error("Błąd wysyłania obrazu");
//     }

//     return response.text();
// };