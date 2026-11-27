import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import { getWsUrl } from '../config/wsUrl';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet default marker icons (broken in Vite)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const AGENT_ICON = L.divIcon({
  className: '',
  html: `<div style="
    width:44px;height:44px;background:linear-gradient(135deg,#6C63FF,#FF6584);
    border-radius:50%;display:flex;align-items:center;justify-content:center;
    font-size:22px;box-shadow:0 4px 15px rgba(108,99,255,0.6);
    border:3px solid white;animation:pulse 1.5s infinite;">🛵</div>`,
  iconSize: [44, 44],
  iconAnchor: [22, 22],
});

const DEST_ICON = L.divIcon({
  className: '',
  html: `<div style="
    width:40px;height:40px;background:linear-gradient(135deg,#43E97B,#38f9d7);
    border-radius:50%;display:flex;align-items:center;justify-content:center;
    font-size:20px;box-shadow:0 4px 15px rgba(67,233,123,0.6);
    border:3px solid white;">📦</div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

export default function LiveMap({ trackingId, destination }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const agentMarkerRef = useRef(null);
  const routeLineRef = useRef(null);
  const stompRef = useRef(null);
  const [location, setLocation] = useState(null);
  const [connected, setConnected] = useState(false);
  const [routeStats, setRouteStats] = useState(null);

  // Fetch real road route from OSRM
  const fetchOptimizedRoadRoute = async (startLat, startLng, endLat, endLng, map) => {
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      const json = await res.json();
      if (json.code === 'Ok' && json.routes && json.routes.length > 0) {
        const route = json.routes[0];
        const coordinates = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);

        if (routeLineRef.current) map.removeLayer(routeLineRef.current);
        routeLineRef.current = L.polyline(coordinates, {
          color: '#7c3aed',
          weight: 5,
          opacity: 0.85,
          lineJoin: 'round'
        }).addTo(map);

        setRouteStats({
          distanceKm: (route.distance / 1000).toFixed(1),
          durationMins: Math.round(route.duration / 60)
        });
        return;
      }
    } catch (e) {
      console.warn("OSRM routing fallback:", e);
    }

    // Fallback straight dashed line
    if (routeLineRef.current) map.removeLayer(routeLineRef.current);
    routeLineRef.current = L.polyline([[startLat, startLng], [endLat, endLng]], {
      color: '#6C63FF', weight: 4, dashArray: '8 6', opacity: 0.7,
    }).addTo(map);
  };

  // Init map
  useEffect(() => {
    if (mapInstanceRef.current) return;
    const map = L.map(mapRef.current, { zoomControl: true, scrollWheelZoom: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);
    map.setView([18.5204, 73.8567], 12);
    mapInstanceRef.current = map;

    // Fetch last known location via REST
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
    fetch(`${apiUrl}/location/${trackingId}`)
      .then(r => r.json())
      .then(data => placeAgentMarker(data, map))
      .catch(() => {});

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [trackingId]);

  // Connect WebSocket
  useEffect(() => {
    const client = new Client({
      brokerURL: undefined,
      webSocketFactory: () => {
        // eslint-disable-next-line no-undef
        return new SockJS(getWsUrl());
      },
      reconnectDelay: 3000,
      onConnect: () => {
        setConnected(true);
        client.subscribe(`/topic/location/${trackingId}`, (msg) => {
          const data = JSON.parse(msg.body);
          setLocation(data);
          if (mapInstanceRef.current) placeAgentMarker(data, mapInstanceRef.current);
        });
      },
      onDisconnect: () => setConnected(false),
    });
    client.activate();
    stompRef.current = client;
    return () => client.deactivate();
  }, [trackingId]);

  function placeAgentMarker(data, map) {
    const latlng = [data.lat, data.lng];
    if (agentMarkerRef.current) {
      agentMarkerRef.current.setLatLng(latlng);
    } else {
      agentMarkerRef.current = L.marker(latlng, { icon: AGENT_ICON })
        .addTo(map)
        .bindPopup(`<b>🛵 ${data.agentName || 'Delivery Agent'}</b><br/>Status: ${data.status || 'In Transit'}`);
    }
    // Draw optimized road route from agent to destination
    const destLat = data.lat + 0.035;
    const destLng = data.lng + 0.035;
    fetchOptimizedRoadRoute(data.lat, data.lng, destLat, destLng, map);

    // Destination marker
    L.marker([destLat, destLng], { icon: DEST_ICON })
      .addTo(map)
      .bindPopup(`<b>📦 Destination</b><br/>${destination || 'Delivery Address'}`);
    map.setView(latlng, 14, { animate: true });
    setLocation(data);
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Connection badge */}
      <div style={{
        position: 'absolute', top: '12px', right: '12px', zIndex: 1000,
        background: connected ? 'rgba(67,233,123,0.9)' : 'rgba(252,92,101,0.9)',
        color: '#fff', padding: '0.3rem 0.8rem', borderRadius: '20px',
        fontSize: '0.78rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.4rem',
      }}>
        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#fff', display: 'inline-block', animation: connected ? 'pulse 1s infinite' : 'none' }} />
        {connected ? 'LIVE' : 'Connecting...'}
      </div>

      {/* Map container */}
      <div ref={mapRef} style={{ height: '380px', width: '100%', borderRadius: '12px', overflow: 'hidden' }} />

      {/* Location info bar */}
      {location && (
        <div style={{
          marginTop: '0.8rem', background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.3)',
          borderRadius: '10px', padding: '0.8rem 1.2rem', display: 'flex', gap: '2rem', flexWrap: 'wrap',
        }}>
          <div><span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>AGENT</span><br /><b>{location.agentName || 'Delivery Agent'}</b></div>
          <div><span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>STATUS</span><br /><b>{location.status?.replace(/_/g, ' ')}</b></div>
          <div><span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>COORDINATES</span><br /><b>{location.lat?.toFixed(4)}, {location.lng?.toFixed(4)}</b></div>
          {routeStats && (
            <>
              <div><span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>ROAD ROUTE</span><br /><b style={{ color: 'var(--primary)' }}>{routeStats.distanceKm} km</b></div>
              <div><span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>DRIVE TIME</span><br /><b>~{routeStats.durationMins} mins</b></div>
            </>
          )}
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.15); opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}
