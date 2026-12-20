import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap
} from "react-leaflet";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";


const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,

  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;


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


function FitMapToRoute({ coordinates }) {
  const map = useMap();

  useEffect(() => {
    if (!coordinates || coordinates.length === 0) {
      return;
    }

    const bounds = L.latLngBounds(coordinates);

    map.fitBounds(bounds, {
      padding: [30, 30],
    });
  }, [coordinates, map]);

  return null;
}


export default function TrackMap({ coordinates }) {

  if (!coordinates || coordinates.length === 0) {
    return (
      <div>
        Brak danych dotyczących trasy.
      </div>
    );
  }

  /*
   * Baza:
   *
   * [longitude, latitude]
   *
   * Leaflet:
   *
   * [latitude, longitude]
   */

let geometry;

try {
  geometry =
    typeof coordinates === "string"
      ? JSON.parse(coordinates)
      : coordinates;
} catch (error) {
  console.log(error);
}

const positions = geometry.coordinates.map(
  ([lng, lat]) => [lat, lng]
);

  const start = positions[0];
  const end = positions[positions.length - 1];


const googleMapsLink =
  `https://www.google.com/maps/search/?api=1&query=${start[0]},${start[1]}`;

  return (
    <div>

      <a
  href={googleMapsLink}
  target="_blank"
  rel="noopener noreferrer"
>
  Zobacz punkt początkowy w Google Maps
</a>


    <MapContainer
      center={start}
      zoom={13}
      style={{
        height: "600px",
        width: "100%"
      }}
    >

      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />

      <FitMapToRoute coordinates={positions} />

      <Polyline
        positions={positions}
        pathOptions={{
          color: "blue",
          weight: 5
        }}
      />

      <Marker
        position={start}
        icon={startIcon}
      />

      <Marker
        position={end}
        icon={endIcon}
      />

    </MapContainer>
    
</div>
  );
}