import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

export default function FarmMap({ center, name }) {
  return (
    <MapContainer center={center} zoom={13} scrollWheelZoom={false} className="farm-map">
      <TileLayer
        attribution="Tiles © Esri"
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
      />
      <CircleMarker center={center} radius={9} pathOptions={{ color: '#ffffff', fillColor: '#1e9e57', fillOpacity: 1 }}>
        <Popup>{name}</Popup>
      </CircleMarker>
    </MapContainer>
  )
}
