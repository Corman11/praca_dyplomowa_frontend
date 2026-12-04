import { API_URL } from "./config";


//To zwykła funkcja JAVASCRIPT, nie można uzywac komponentów react tutaj
export async function getUsersMeeting() {

  const token = JSON.parse(localStorage.getItem("token")).accessToken;

  console.log("Token do getUsers:"+token);

  const response = await fetch(`${API_URL}/api/user/getUsers`, {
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
export async function getTracks() {

  const token = JSON.parse(localStorage.getItem("token")).accessToken;

  console.log("Token do getUsers:"+token);

  const response = await fetch(`${API_URL}/api/tracks/getTracks`, {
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


export async function getTrackPreview( id ){

  const token = JSON.parse(localStorage.getItem("token")).accessToken;

  console.log("Token do getUsers:"+token);

  const response = await fetch(`${API_URL}/api/tracks/getTrackPreview/${id}`, {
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

export async function getMyInvitations() {

  const token = JSON.parse(localStorage.getItem("token")).accessToken;

  const response = await fetch(`${API_URL}/api/user/myInvitations`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });

  if (!response.ok) {
    throw new Error(`Fetch fail: ${response.statusText}`);
  }

  const data = await response.json();

  return data.$values || data;
}

export async function acceptInvitation(invitationId) {
  const token = JSON.parse(localStorage.getItem("token")).accessToken;

  const response = await fetch(
    `${API_URL}/api/meetings/invitation/accept/${invitationId}`,
    {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Nie udało się zaakceptować zaproszenia`);
  }
}


export async function rejectInvitation(invitationId) {
  const token = JSON.parse(localStorage.getItem("token")).accessToken;

  const response = await fetch(
    `${API_URL}/api/meetings/invitation/reject/${invitationId}`,
    {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Nie udało się zaakceptować zaproszenia`);
  }
}


export const uploadImage = async (file) => {
    const formData = new FormData();

    formData.append("file", file);

    const response = await fetch(
        "http://localhost:8080/api/images/upload",
        {
            method: "POST",
            body: formData
        }
    );

    if (!response.ok) {
        throw new Error("Błąd wysyłania obrazu");
    }

    return response.text();
};