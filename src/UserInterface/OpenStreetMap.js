
import { useState, useEffect } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMapEvents,
  useMap,
} from "react-leaflet";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// --------------------------------------------------
// IKONA DOMYŚLNA
// --------------------------------------------------

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// --------------------------------------------------
// IKONA STARTU
// --------------------------------------------------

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


// --------------------------------------------------
// IKONA PUNKTU POŚREDNIEGO
// --------------------------------------------------

const createWaypointIcon = (number) => {
  return L.divIcon({
    className: "",
    html: `
      <div style="
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: #2563eb;
        border: 3px solid white;
        color: white;
        font-size: 13px;
        font-weight: bold;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 6px rgba(0,0,0,0.4);
      ">
        ${number}
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
};

// --------------------------------------------------
// KLIKNIĘCIE NA MAPIE
// --------------------------------------------------

function MapClick({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect([
        e.latlng.lat,
        e.latlng.lng,
      ]);
    },
  });

  return null;
}

// --------------------------------------------------
// DOPASOWANIE MAPY DO TRASY
// --------------------------------------------------

function FitMapToRoute({ coordinates }) {
  const map = useMap();

  useEffect(() => {
    if (!coordinates || coordinates.length === 0) {
      return;
    }

    map.fitBounds(
      L.latLngBounds(coordinates),
      { padding: [40, 40] }
    );
  }, [coordinates, map]);

  return null;
}

// --------------------------------------------------
// GŁÓWNY KOMPONENT
// --------------------------------------------------

export default function BikeRouteMap({ onRouteChange }) {

  // Wszystkie punkty wybrane przez użytkownika
  const [points, setPoints] = useState([]);

  // Wyznaczona droga
  const [route, setRoute] = useState([]);

  // Stan wyznaczania trasy
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(null);

  // Klucz API (Create React App)
  const ORS_API_KEY =
    process.env.REACT_APP_ORS_API_KEY;

  // ------------------------------------------------
  // DODAWANIE PUNKTU
  // ------------------------------------------------

  const addPoint = (point) => {

    setPoints((prev) => [
      ...prev,
      point,
    ]);

    // Po zmianie punktów poprzednia trasa jest nieaktualna
    setRoute([]);
    setError(null);

    if (onRouteChange) {
      onRouteChange(null);
    }
  };

  // ------------------------------------------------
  // USUWANIE OSTATNIEGO PUNKTU
  // ------------------------------------------------

  const removeLastPoint = () => {

    setPoints((prev) => prev.slice(0, -1));

    setRoute([]);
    setError(null);

    if (onRouteChange) {
      onRouteChange(null);
    }
  };

  // ------------------------------------------------
  // CZYSZCZENIE WSZYSTKICH PUNKTÓW
  // ------------------------------------------------

  const clearPoints = () => {

    setPoints([]);
    setRoute([]);
    setError(null);

    if (onRouteChange) {
      onRouteChange(null);
    }
  };

  // ------------------------------------------------
  // WYZNACZANIE TRASY
  // ------------------------------------------------

  const calculateRoute = async () => {

    if (points.length < 2) {
      setError("Dodaj przynajmniej dwa punkty.");
      return;
    }

    if (!ORS_API_KEY) {
      setError("Brakuje klucza API OpenRouteService.");
      return;
    }

    setLoading(true);
    setError(null);

    try {

      // Leaflet: [latitude, longitude]
      // ORS: [longitude, latitude]

      const coordinates = points.map(
        ([lat, lng]) => [lng, lat]
      );

      const response = await fetch(
        "https://api.heigit.org/openrouteservice/v2/directions/cycling-regular/geojson",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: ORS_API_KEY,
          },

          body: JSON.stringify({
            coordinates: coordinates,
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();

        throw new Error(
          `Błąd API (${response.status}): ${errorText}`
        );
      }

      const data = await response.json();

      const geometry = data.features?.[0]?.geometry;

      if (
        !geometry ||
        !Array.isArray(geometry.coordinates)
      ) {
        throw new Error(
          "API nie zwróciło prawidłowej geometrii trasy."
        );
      }

      // GeoJSON [lng, lat] -> Leaflet [lat, lng]

      const routeCoordinates =
        geometry.coordinates.map(
          ([lng, lat]) => [lat, lng]
        );

      setRoute(routeCoordinates);

      // Do backendu przekazujemy GeoJSON
      if (onRouteChange) {
        onRouteChange(geometry);
      }

    } catch (error) {

      console.error("Błąd wyznaczania trasy:", error);

      setError(
        error.message || "Nie udało się wyznaczyć trasy."
      );

    } finally {

      setLoading(false);

    }
  };

  // ------------------------------------------------
  // RENDEROWANIE
  // ------------------------------------------------

  return (
    <div>

      <h2>Tworzenie szlaku rowerowego</h2>

      <p>
        Klikaj na mapie, aby dodawać kolejne punkty
        trasy. Pierwszy punkt to start, ostatni to meta.
      </p>

      {/* INFORMACJE O PUNKTACH */}

      <div style={{ marginBottom: "12px" }}>

        <strong>
          Liczba punktów: {points.length}
        </strong>

        {points.length > 0 && (
          <p>
            Start: pierwszy punkt
            {" | "}
            Meta: ostatni punkt
          </p>
        )}

      </div>

      {/* PRZYCISKI */}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          marginBottom: "12px",
        }}
      >

        <button
          type="button"
          onClick={calculateRoute}
          disabled={points.length < 2 || loading}
        >
          {loading
            ? "Wyznaczanie..."
            : "Wyznacz trasę rowerową"}
        </button>

        <button
          type="button"
          onClick={removeLastPoint}
          disabled={points.length === 0 || loading}
        >
          Cofnij ostatni punkt
        </button>

        <button
          type="button"
          onClick={clearPoints}
          disabled={points.length === 0 || loading}
        >
          Wyczyść
        </button>

      </div>

      {/* BŁĘDY */}

      {error && (
        <p style={{ color: "red" }}>
          {error}
        </p>
      )}

      {/* LISTA PUNKTÓW */}

      {points.length > 0 && (

        <ol>
          {points.map((point, index) => (

            <li key={index}>

              {index === 0
                ? "START"
                : index === points.length - 1
                  ? "META"
                  : `Punkt pośredni ${index}`}

              {" — "}

              {point[0].toFixed(6)},
              {" "}
              {point[1].toFixed(6)}

            </li>

          ))}
        </ol>

      )}

      {/* MAPA */}

      <MapContainer
        center={[53.014, 18.606]}
        zoom={13}
        style={{
          height: "600px",
          width: "100%",
        }}
      >

        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        <MapClick onSelect={addPoint} />

        {/* MARKERY */}

        {points.map((point, index) => {

          let icon;

          if (index === 0) {
            icon = startIcon;
          } else if (index === points.length - 1) {
            icon = endIcon;
          } else {
            icon = createWaypointIcon(index);
          }

          return (
            <Marker
              key={index}
              position={point}
              icon={icon}
            />
          );
        })}

        {/* WYZNACZONA TRASA */}

        {route.length > 0 && (

          <>
            <Polyline
              positions={route}
              pathOptions={{
                color: "blue",
                weight: 5,
              }}
            />

            <FitMapToRoute coordinates={route} />
          </>

        )}

      </MapContainer>

    </div>
  );
}
