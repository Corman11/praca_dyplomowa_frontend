
import { useState, useEffect } from 'react';
import styles from '../UserInterface/Community.module.css';
 
import { List } from 'react-window';

import { Link } from 'react-router-dom';

import { useNavigate } from 'react-router-dom';


import { getUsersMeeting } from '../RestApiRequests';

import { API_URL } from '../config';

// import { getTracks } from '../RestApiRequests';

async function deleteTrack(trackId) {
    const tokenData = JSON.parse(localStorage.getItem("token"));
    const token = tokenData?.accessToken;

    const response = await fetch(
        `${API_URL}/api/tracks/deleteTrack/${trackId}`,
        {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    if (!response.ok) {
        throw new Error("Nie udało się usunąć szlaku.");
    }

    return true;
}

export async function getTracks(page = 0, size = 10, location = null, filters = {}) {
    const tokenData = JSON.parse(localStorage.getItem("token"));
    const token = tokenData?.accessToken;

    const params = new URLSearchParams({
        page: String(page),
        size: String(size)
    });

    if (location) {
        params.append("latitude", String(location.latitude));
        params.append("longitude", String(location.longitude));
        params.append("radius", String(location.radius));
    }

    if (filters.trackType) {
        params.append("trackType", filters.trackType);
    }

    if (filters.minRating) {
        params.append("minRating", filters.minRating);
    }

    if (filters.search) {
        params.append("search", filters.search);
    }

    if (filters.sortBy) {
        params.append("sortBy", filters.sortBy);
    }

    const response = await fetch(
        `${API_URL}/api/tracks/getTracks?${params.toString()}`,
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            }
        }
    );

    if (!response.ok) {
        throw new Error("Nie udało się pobrać szlaków.");
    }

    return response.json();
}

export default function Community({ onClose }) {

  const [invitedUsers, setInvitedUsers] = useState([]);

const [users, setUsers] = useState([]);

const [tracks, setTracks]  = useState([]);

const [newRoute, setNewRoute] = useState(null);

const [filters, setFilters] = useState(() => {
  const savedFilters = sessionStorage.getItem("communityFilters");

  return savedFilters
    ? JSON.parse(savedFilters)
    : {
        trackType: "",
        minRating: "",
        search: "",
        sortBy: "newest"
      };
});

      //Wyświetlanie gwiazdek
const renderStars = (rating) => {
  return Array.from({ length: 5 }, (_, i) => (
    <span key={i}>
      {i < Math.round(rating) ? "★" : "☆"}
    </span>
  ));
};


const handleDelete = async (trackId) => {
    const confirmed = window.confirm(
        "Czy na pewno chcesz usunąć ten szlak? Tej operacji nie można cofnąć."
    );

    if (!confirmed) return;

    try {
        await deleteTrack(trackId);

        setTracks(prev =>
            prev.filter(track => track.id !== trackId)
        );

        alert("Szlak został usunięty.");

    } catch (err) {
        console.error("Błąd usuwania szlaku:", err);
        alert("Nie udało się usunąć szlaku.");
    }
};

useEffect(() => {
  sessionStorage.setItem("communityFilters", JSON.stringify(filters));
}, [filters]);

const [currentPage, setCurrentPage] = useState(() => {
  return Number(sessionStorage.getItem("communityPage") || 0);
});

const [locationFilters, setLocationFilters] = useState(() => {
  const saved = sessionStorage.getItem("communityLocation");

  return saved ? JSON.parse(saved) : null;
});

useEffect(() => {
  sessionStorage.setItem("communityPage", String(currentPage));
}, [currentPage]);

useEffect(() => {
  if (locationFilters) {
    sessionStorage.setItem(
      "communityLocation",
      JSON.stringify(locationFilters)
    );
  } else {
    sessionStorage.removeItem("communityLocation");
  }
}, [locationFilters]);const [totalPages, setTotalPages] = useState(0);

const tracksPerPage = 10;



const [radius, setRadius] = useState(20);


const [loading, setLoading] = useState(false);
const [error, setError] = useState("");

const [selectedTrack, setSelectedTrack] = useState(null);

const getUserLocation = () => {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error("Twoja przeglądarka nie obsługuje lokalizacji."));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                });
            },
            (error) => {
                reject(error);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            }
        );
    });
};




const loadTracks = async (
    page = 0,
    location = locationFilters,
    currentFilters = filters
) => {
    try {
        setLoading(true);
        setError("");

        const data = await getTracks(
            page,
            tracksPerPage,
            location,
            currentFilters
        );

        setTracks(data.content || []);
        setCurrentPage(data.number);
        setTotalPages(data.totalPages);

    } catch (err) {
        console.error("Błąd pobierania szlaków:", err);
        setError(err.message);
    } finally {
        setLoading(false);
    }
};
const handleFindNearby = async () => {
    try {
        setLoading(true);
        setError("");

        const userLocation = await getUserLocation();

        const filters = {
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
            radius: Number(radius)
        };

        setLocationFilters(filters);

        await loadTracks(0, filters);

    } catch (err) {
        console.error("Błąd lokalizacji:", err);
        setError(
            err.message || "Nie udało się pobrać lokalizacji."
        );
    }
};


const handleClearLocationFilter = () => {
    setLocationFilters(null);
    loadTracks(0, null);
};


useEffect(() => {
    loadTracks(0);
}, []);
 


 

  useEffect(() => {
  getUsersMeeting();
  loadTracks(currentPage, locationFilters, filters);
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




const TrackRow = ({ index, style, tracks, onDelete  }) => {
  const track = tracks[index];
  const navigate = useNavigate();

  if (!track) {
    return null;
  }

  const handleTrackClick = () => {
    navigate(`/admin/tracks/${track.id}`);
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
        <h2>Ocena: {renderStars(track.rating || 0)}</h2>

        <p className={styles.trackDescription}>
          {track.description || 'Brak opisu trasy.'}
        </p>

<button
    type="button"
    className={styles.deleteBtn}
    onClick={(e) => {
        e.stopPropagation();
        onDelete(track.id);
    }}
>
    Usuń szlak
</button>
       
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
    <p>Ups, w naszej bazie nie ma jeszcze szlaków.</p>
  ) : (
    <>
      <List
        rowComponent={TrackRow}
        rowCount={tracks.length}
        rowHeight={180}
        height={Math.min(tracks.length * 180, window.innerHeight - 300)}
        width="100%"
        rowProps={{ tracks,     onDelete: handleDelete
 }}
      />

              <div className="locationFilter">
    <label htmlFor="radius">
        Maksymalna odległość od Ciebie:
    </label>

    <select
        id="radius"
        value={radius}
        onChange={(e) => setRadius(e.target.value)}
    >
        <option value={5}>5 km</option>
        <option value={10}>10 km</option>
        <option value={20}>20 km</option>
        <option value={50}>50 km</option>
        <option value={100}>100 km</option>
    </select>

    <button
        onClick={handleFindNearby}
        disabled={loading}
    >
        {loading ? "Wyszukiwanie..." : "Znajdź szlaki w pobliżu"}
    </button>

    {locationFilters && (
        <button
            onClick={handleClearLocationFilter}
            disabled={loading}
        >
            Wyczyść filtr lokalizacji
        </button>
    )}

    <div className={styles.filtersContainer}>

    <input
        type="text"
        placeholder="Szukaj szlaku po nazwie..."
        value={filters.search}
        onChange={(e) =>
            setFilters(prev => ({
                ...prev,
                search: e.target.value
            }))
        }
    />

    <select
        value={filters.trackType}
        onChange={(e) =>
            setFilters(prev => ({
                ...prev,
                trackType: e.target.value
            }))
        }
    >
        <option value="">Wszystkie typy tras</option>
        <option value="MTB">MTB</option>
        <option value="SZOSOWY">Szosowy</option>
        <option value="GRAVEL">Gravel</option>
        <option value="ROWEROWY">Turystyczny</option>
    </select>

    <select
        value={filters.minRating}
        onChange={(e) =>
            setFilters(prev => ({
                ...prev,
                minRating: e.target.value
            }))
        }
    >
        <option value="">Każda ocena</option>
        <option value="3">Minimum 3 ⭐</option>
        <option value="4">Minimum 4 ⭐</option>
        <option value="4.5">Minimum 4.5 ⭐</option>
    </select>

    <select
        value={filters.sortBy}
        onChange={(e) =>
            setFilters(prev => ({
                ...prev,
                sortBy: e.target.value
            }))
        }
    >
        <option value="newest">Najnowsze</option>
        <option value="rating">Najwyżej oceniane</option>
        <option value="popular">Najpopularniejsze</option>
    </select>

    <button
        onClick={() => loadTracks(0, locationFilters, filters)}
        disabled={loading}
    >
        {loading ? "Filtrowanie..." : "Zastosuj filtry"}
    </button>

    <button
        onClick={() => {
            const emptyFilters = {
                trackType: "",
                minRating: "",
                search: "",
                sortBy: "newest"
            };

            setFilters(emptyFilters);
            loadTracks(0, locationFilters, emptyFilters);
        }}
        disabled={loading}
    >
        Wyczyść filtry
    </button>

</div>

    {error && <p className="error">{error}</p>}
</div>

      <div className={styles.pagination}>
        <button
          onClick={() => loadTracks(currentPage - 1)}
          disabled={currentPage === 0}
        >
          Poprzednia
        </button>

        {Array.from({ length: totalPages }, (_, index) => (
          <button
            key={index}
            onClick={() => loadTracks(index)}
            className={
              currentPage === index
                ? styles.activePage
                : ''
            }
          >
            {index + 1}
          </button>
        ))}

        <button
          onClick={() => loadTracks(currentPage + 1)}
          disabled={currentPage >= totalPages - 1}
        >
          Następna
        </button>
      </div>
    </>
  )}
</div>


 
</div>

        

      </div>
  );
}