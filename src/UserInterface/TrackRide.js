import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import TrackFinishedPopup from "./trackFinishPopup";
import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  Polyline,
  useMap,
} from "react-leaflet";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import { getTrackPreview } from "../RestApiRequests";
import styles from "./TrackPreview.module.css";


const START_RADIUS = 10;
const FINISH_RADIUS = 10;
const REQUIRED_START_TIME = 3000;
const REQUIRED_FINISH_TIME = 3000;

const startIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width: 32px;
      height: 32px;
      border-radius: 50% 50% 50% 0;
      background: green;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.4);
    ">
      <div style="
        color: white;
        font-size: 10px;
        font-weight: bold;
        text-align: center;
        transform: rotate(45deg);
        line-height: 26px;
      ">
        Start
      </div>
    </div>
  `,
  iconSize: [32, 46],
  iconAnchor: [16, 32],
});


const endIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width: 32px;
      height: 32px;
      border-radius: 50% 50% 50% 0;
      background: red;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.4);
    ">
      <div style="
        color: white;
        font-size: 10px;
        font-weight: bold;
        text-align: center;
        transform: rotate(45deg);
        line-height: 26px;
      ">
        Koniec
      </div>
    </div>
  `,
  iconSize: [32, 46],
  iconAnchor: [16, 32],
});


const userIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width: 18px;
      height: 18px;
      background: #1976d2;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 0 8px rgba(0,0,0,0.5);
    "></div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

function FollowUser({ position }) {
  const map = useMap();

  useEffect(() => {
    if (!position || position.length !== 2) {
      return;
    }

    const [lat, lng] = position;

    if (
      typeof lat !== "number" ||
      typeof lng !== "number" ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng)
    ) {
      console.warn("Nieprawidłowa pozycja GPS:", position);
      return;
    }

    map.setView([lat, lng], map.getZoom());
  }, [position, map]);

  return null;
}



function calculateDistance(pos1, pos2) {
  const R = 6371000;

  const toRad = (value) => value * Math.PI / 180;

  const lat1 = toRad(pos1[0]);
  const lat2 = toRad(pos2[0]);

  const deltaLat = toRad(pos2[0] - pos1[0]);
  const deltaLng = toRad(pos2[1] - pos1[1]);

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) *
    Math.cos(lat2) *
    Math.sin(deltaLng / 2) ** 2;

  return R * 2 * Math.atan2(
    Math.sqrt(a),
    Math.sqrt(1 - a)
  );
}



function parseRouteCoordinates(coordinates) {
  if (!coordinates) {
    return [];
  }

  let geometry;

  try {
    geometry =
      typeof coordinates === "string"
        ? JSON.parse(coordinates)
        : coordinates;
  } catch (error) {
    console.error(
      "Nie udało się sparsować coordinates:",
      error
    );

    return [];
  }


  /*
   * Przypadek:
   *
   * {
   *   "coordinates": [
   *      [lng, lat],
   *      [lng, lat]
   *   ]
   * }
   */

  if (
    geometry &&
    Array.isArray(geometry.coordinates)
  ) {
    return geometry.coordinates
      .filter(
        (point) =>
          Array.isArray(point) &&
          point.length >= 2 &&
          typeof point[0] === "number" &&
          typeof point[1] === "number" &&
          Number.isFinite(point[0]) &&
          Number.isFinite(point[1])
      )
      .map(([lng, lat]) => [lat, lng]);
  }


  /*
   * Przypadek:
   *
   * [
   *   [lng, lat],
   *   [lng, lat]
   * ]
   */

  if (Array.isArray(geometry)) {
    return geometry
      .filter(
        (point) =>
          Array.isArray(point) &&
          point.length >= 2 &&
          typeof point[0] === "number" &&
          typeof point[1] === "number" &&
          Number.isFinite(point[0]) &&
          Number.isFinite(point[1])
      )
      .map(([lng, lat]) => [lat, lng]);
  }

  console.warn(
    "Nieznany format coordinates:",
    geometry
  );

  return [];
}

export default function TrackRide() {
  const { id } = useParams();

  const navigate = useNavigate();

  const [track, setTrack] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [userPosition, setUserPosition] = useState(null);
  const [accuracy, setAccuracy] = useState(null);

  const [gpsError, setGpsError] = useState(null);


  const [rideStarted, setRideStarted] = useState(false);
const [rideFinished, setRideFinished] = useState(false);
const [startMessage, setStartMessage] = useState(
  "Oczekiwanie na lokalizację..."
);

  useEffect(() => {
    if (!id) {
      return;
    }

    setLoading(true);

    getTrackPreview(id)
      .then(data => {
        setTrack(data);
      })
      .catch(err => {
        console.error(err);
        setError("Nie udało się pobrać informacji o szlaku.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

    useEffect(() => {
    if (!navigator.geolocation) {
      setGpsError("Ta przeglądarka nie obsługuje GPS.");

      return;
    }

    console.log("Uruchamiam GPS...");

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const {
          latitude,
          longitude,
          accuracy: gpsAccuracy,
        } = position.coords;

        console.log("GPS:", {
          latitude,
          longitude,
          accuracy: gpsAccuracy,
        });

        setUserPosition([
          latitude,
          longitude,
        ]);

        setAccuracy(gpsAccuracy);

        setGpsError(null);
      },

      (error) => {
        console.error("GPS error:", error);

        switch (error.code) {
          case error.PERMISSION_DENIED:
            setGpsError("Brak zgody na dostęp do lokalizacji.");

            break;

          case error.POSITION_UNAVAILABLE:
            setGpsError("Lokalizacja jest niedostępna.");

            break;

          case error.TIMEOUT:
            setGpsError("Przekroczono czas oczekiwania na GPS.");

            break;

          default:
            setGpsError("Nie udało się pobrać lokalizacji.");
        }
      },

      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 10000,
      }
    );


    // Bardzo ważne:
    // zatrzymujemy GPS po opuszczeniu komponentu

    return () => {
      console.log("Zatrzymuję GPS.");

      navigator.geolocation.clearWatch(watchId);
    };
  }, []);



  useEffect(() => {
  if (!track || !userPosition || rideFinished) {
    return;
  }

  const coordinates = parseRouteCoordinates(track.coordinates);

  if (coordinates.length === 0) {
    return;
  }

  const startPosition = coordinates[0];
  const endPosition = coordinates[coordinates.length - 1];

  // Użytkownik jeszcze nie rozpoczął jazdy
  if (!rideStarted) {
    const distanceToStart = calculateDistance(
      userPosition,
      startPosition
    );

    if (distanceToStart <= START_RADIUS) {
      setRideStarted(true);
      setStartMessage("Jazda szlakiem rozpoczęta!");
    }

    return;
  }

  // Użytkownik rozpoczął jazdę – sprawdzamy metę
  const distanceToFinish = calculateDistance(
    userPosition,
    endPosition
  );

  if (distanceToFinish <= FINISH_RADIUS) {
    setRideFinished(true);
    setStartMessage("Jazda szlakiem zakończona!");
  }

}, [track, userPosition, rideStarted, rideFinished]);



  if (loading) {
    return <p>Ładowanie szlaku...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!track) {
    return <p>Nie znaleziono szlaku.</p>;
  }





const routeCoordinates = parseRouteCoordinates(track.coordinates);




  const startPosition =
  routeCoordinates.length > 0
    ? routeCoordinates[0]
    : null;

const endPosition =
  routeCoordinates.length > 0
    ? routeCoordinates[routeCoordinates.length - 1]
    : null;


    const distanceToStart = userPosition && startPosition
  ? calculateDistance(userPosition, startPosition)
  : null;

const isInStartZone =
  distanceToStart !== null &&
  distanceToStart <= 50;




  console.log("TRACK:", track);
console.log("COORDINATES:", track.coordinates);
console.log("USER POSITION:", userPosition);

  return (
    <main className={styles.page}>

      <div className={styles.trackPreview}>

        {/* ----------------------------------------- */}
        {/* HEADER */}
        {/* ----------------------------------------- */}

        <header className={styles.header}>

          <div className={styles.titleSection}>

            <span className={styles.category}>
              JAZDA SZLAKIEM
            </span>

            <h1>
              {track.name}
            </h1>

            <div className={styles.meta}>

              <span>
                Autor:{" "}
                <strong>
                  {track.creatorNickname}
                </strong>
              </span>

            </div>

          </div>

          <span className={styles.trackType}>
            {track.track_type}
          </span>

        </header>


        {/* ----------------------------------------- */}
        {/* GPS STATUS */}
        {/* ----------------------------------------- */}

        <section className={styles.card}>

          <h2>GPS</h2>

          {gpsError && (
            <p style={{ color: "red" }}>
              {gpsError}
            </p>
          )}

          {!gpsError && !userPosition && (
            <p>
              Oczekiwanie na lokalizację...
            </p>
          )}

          {userPosition && (
            <div>

              <p>
                <strong>
                  Lokalizacja:
                </strong>{" "}
                {userPosition[0].toFixed(6)},
                {" "}
                {userPosition[1].toFixed(6)}
              </p>

              {accuracy && (
                <p>
                  Dokładność GPS:{" "}
                  <strong>
                    ± {Math.round(accuracy)} m
                  </strong>
                </p>
              )}

              <p>
  <strong>Status jazdy:</strong>{" "}

  {!rideStarted && "Oczekiwanie na rozpoczęcie jazdy"}

  {rideStarted && !rideFinished && "Jazda rozpoczęta"}

  {rideFinished && "Jazda zakończona"}

  {rideFinished && (
  <TrackFinishedPopup
    track={track}
    onBack={() => navigate(`/tracks/${id}`)}
  />
)}
</p>

            </div>
          )}

        </section>


        {/* ----------------------------------------- */}
        {/* MAPA */}
        {/* ----------------------------------------- */}

        <section className={styles.mapSection}>

          <div className={styles.mapHeader}>

            <div>

              <h2>
                Twoja jazda
              </h2>

              <p>
                Niebieski punkt pokazuje Twoją aktualną
                pozycję.
              </p>

            </div>

          </div>


          <div className={styles.mapWrapper}>

            <MapContainer
              center={
                routeCoordinates.length > 0
                  ? routeCoordinates[0]
                  : [53.014, 18.606]
              }
              zoom={15}
              style={{
                height: "600px",
                width: "100%",
              }}
            >

              <TileLayer
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="&copy; OpenStreetMap contributors"
              />


              {/* ----------------------------------- */}
              {/* SZLAK */}
              {/* ----------------------------------- */}

              {routeCoordinates.length > 0 && (
                <Polyline
                  positions={routeCoordinates}
                  pathOptions={{
                    color: "blue",
                    weight: 5,
                  }}
                />
              )}


              {/* ----------------------------------- */}
              {/* POZYCJA UŻYTKOWNIKA */}
              {/* ----------------------------------- */}

              {userPosition && (
                <>

                  <Marker
                    position={userPosition}
                    icon={userIcon}
                  />

                  {accuracy && (
                    <Circle
                      center={userPosition}
                      radius={accuracy}
                      pathOptions={{
                        fillOpacity: 0.15,
                      }}
                    />
                  )}

                  <FollowUser
                    position={userPosition}
                  />

                </>
              )}



              {startPosition && (
  <Marker
    position={startPosition}
    icon={startIcon}
  />
)}

{endPosition && (
  <Marker
    position={endPosition}
    icon={endIcon}
  />
)}

 {/* STREFA STARTOWA */}

              <Circle
                center={startPosition}
                radius={START_RADIUS}
                pathOptions={{
                  color: "green",
                  fillColor: "green",
                  fillOpacity: 0.15,
                  weight: 2,
                }}
              />

              {/* STREFA METY */}

              <Circle
                center={endPosition}
                radius={FINISH_RADIUS}
                pathOptions={{
                  color: "red",
                  fillColor: "red",
                  fillOpacity: 0.15,
                  weight: 2,
                }}
              />

            </MapContainer>

          </div>

        </section>


        {/* ----------------------------------------- */}
        {/* PRZYCISK ZAKOŃCZENIA */}
        {/* ----------------------------------------- */}

        <button
          type="button"
          onClick={() => navigate(`/tracks/${id}`)}
        >
          Zakończ jazdę
        </button>

      </div>

    </main>
  );
}