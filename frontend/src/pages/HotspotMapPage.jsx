import { useEffect, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapContainer, TileLayer, Polygon, Circle, CircleMarker, Popup, useMap } from 'react-leaflet';
import { Map as MapIcon, Layers } from 'lucide-react';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';
import { HonestyBadge } from '../components/HonestyBadge';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const TIER_HEX = {
  GREEN: '#16a34a',
  YELLOW: '#eab308',
  ORANGE: '#f97316',
  RED: '#dc2626',
};

function Recenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, 14);
  }, [center, map]);
  return null;
}

export default function HotspotMapPage() {
  const { selectedPanchayatId, refreshTick } = useCivic();
  const [gis, setGis] = useState(null);
  const [issues, setIssues] = useState([]);
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [layers, setLayers] = useState({
    boundary: true,
    wards: true,
    works: true,
    issues: true,
    hotspots: true,
  });

  useEffect(() => {
    Promise.all([api.getHotspots(selectedPanchayatId), api.getIssues(selectedPanchayatId)]).then(([g, iss]) => {
      setGis(g);
      setIssues(iss);
      setSelectedHotspot(g.hotspots?.[0] || null);
    });
  }, [selectedPanchayatId, refreshTick]);

  const toggle = (key) => setLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  if (!gis) {
    return <div className="card p-8 text-sm text-slate-500">Loading GIS layers...</div>;
  }

  const center = [gis.panchayat.center_lat, gis.panchayat.center_lng];

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <MapIcon className="w-5 h-5 text-civic-600" /> Geospatial Hotspot Map (Leaflet + OpenStreetMap)
            </h1>
            <HonestyBadge type="ai" />
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Displays Panchayat centroid ({center[0]}, {center[1]}), modelled ward boundaries, public works, synthetic issue points, and DBSCAN risk hotspots.
          </p>
        </div>

        {/* Layer toggles */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-600 flex items-center gap-1"><Layers className="w-3.5 h-3.5" /> Layers:</span>
          {[
            ['boundary', 'Panchayat Boundary'],
            ['wards', 'Ward Boundaries'],
            ['works', 'Government Works'],
            ['issues', 'Issue Locations'],
            ['hotspots', 'Risk Hotspots'],
          ].map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => toggle(k)}
              className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${
                layers[k] ? 'bg-civic-600 text-white border-civic-600' : 'bg-white text-slate-600 border-slate-300'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 card p-3">
          <div className="h-[520px] w-full rounded-xl overflow-hidden border border-slate-200">
            <MapContainer center={center} zoom={14} style={{ height: '100%', width: '100%' }}>
              <Recenter center={center} />
              <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              {layers.boundary && (
                <Polygon positions={gis.panchayat_boundary} pathOptions={{ color: '#006fc7', weight: 2, fillOpacity: 0.04, dashArray: '6 4' }} />
              )}

              {layers.wards &&
                gis.wards.map((w) => (
                  <Polygon
                    key={w.ward_id}
                    positions={w.boundary_geojson.leaflet_latlngs}
                    pathOptions={{
                      color: TIER_HEX[w.color_tier] || '#16a34a',
                      weight: 1.5,
                      fillColor: TIER_HEX[w.color_tier] || '#16a34a',
                      fillOpacity: 0.14,
                    }}
                  >
                    <Popup>
                      <div className="text-xs space-y-1">
                        <div className="font-bold">{w.name}</div>
                        <div>Issues: <strong>{w.issue_count}</strong> • Avg Priority: <strong>{w.avg_priority}</strong></div>
                        <div>Tier: <strong>{w.color_tier}</strong></div>
                      </div>
                    </Popup>
                  </Polygon>
                ))}

              {layers.hotspots &&
                gis.hotspots.map((h) => (
                  <Circle
                    key={h.hotspot_id}
                    center={[h.lat, h.lng]}
                    radius={h.radius_meters}
                    pathOptions={{
                      color: TIER_HEX[h.color_tier] || '#dc2626',
                      fillColor: TIER_HEX[h.color_tier] || '#dc2626',
                      fillOpacity: 0.28,
                      weight: 2.5,
                    }}
                    eventHandlers={{ click: () => setSelectedHotspot(h) }}
                  >
                    <Popup>
                      <div className="text-xs space-y-1 min-w-[190px]">
                        <div className="font-extrabold">{h.hotspot_id} — {h.ward_label}</div>
                        <div>Category: <strong>{h.category}</strong></div>
                        <div>Related reports: <strong>{h.related_reports}</strong> • Priority: <strong>{h.priority}</strong></div>
                        <div>Recurrence: <strong>{h.recurrence}</strong> • Risk: <strong>{h.estimated_risk}</strong></div>
                        <div className="pt-1 border-t border-slate-200 text-civic-700 font-semibold">{h.recommended_action}</div>
                      </div>
                    </Popup>
                  </Circle>
                ))}

              {layers.issues &&
                issues.slice(0, 140).map((i) => (
                  <CircleMarker
                    key={i.issue_id}
                    center={[i.latitude, i.longitude]}
                    radius={4.5}
                    pathOptions={{ color: '#fff', weight: 1, fillColor: i.priority_band === 'CRITICAL' ? '#dc2626' : '#006fc7', fillOpacity: 0.85 }}
                  >
                    <Popup>
                      <div className="text-xs space-y-0.5">
                        <div className="font-bold">{i.issue_id} ({i.category})</div>
                        <div>{i.description}</div>
                        <div className="text-slate-500">{i.ward_label} • Priority {i.priority_score} • Synthetic</div>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}

              {layers.works &&
                gis.government_works.map((wk) => (
                  <CircleMarker
                    key={wk.work_id}
                    center={[wk.lat, wk.lng]}
                    radius={6.5}
                    pathOptions={{ color: '#064e3b', weight: 2, fillColor: '#10b981', fillOpacity: 0.95 }}
                  >
                    <Popup>
                      <div className="text-xs space-y-1">
                        <div className="font-bold text-emerald-800">{wk.work_id} (Government Work)</div>
                        <div>{wk.work_name}</div>
                        <div>Status: <strong>{wk.status}</strong> • Category: <strong>{wk.category}</strong></div>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}
            </MapContainer>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between text-[11px] text-slate-600 px-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-bold">Heatmap Legend:</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> GREEN (Low)</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-yellow-500" /> YELLOW (Medium)</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> ORANGE (High)</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-600" /> RED (Critical)</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-emerald-900" /> Govt Work</span>
            </div>
          </div>
        </div>

        <div className="xl:col-span-4 space-y-4">
          {selectedHotspot && (
            <div className="card p-5 border-l-4 border-l-red-600 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-500">{selectedHotspot.hotspot_id}</span>
                <HonestyBadge type="ai" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {selectedHotspot.ward_label} — {selectedHotspot.category}
              </h2>
              <div className="text-xs space-y-1 text-slate-700">
                <div>Related reports: <strong>{selectedHotspot.related_reports}</strong></div>
                <div>Average priority: <strong>{selectedHotspot.priority}</strong></div>
                <div>Recurrence: <strong>{selectedHotspot.recurrence}</strong> • Estimated risk: <strong>{selectedHotspot.estimated_risk}</strong></div>
              </div>
              <div className="p-3 rounded-lg bg-civic-50 border border-civic-200 text-xs text-civic-950">
                <strong>Recommended action:</strong> {selectedHotspot.recommended_action}
              </div>
            </div>
          )}

          <div className="card p-4 space-y-2 max-h-[300px] overflow-y-auto">
            <div className="text-xs font-bold uppercase text-slate-500">Detected Risk Hotspots ({gis.hotspots.length})</div>
            {gis.hotspots.map((h) => (
              <button
                key={h.hotspot_id}
                onClick={() => setSelectedHotspot(h)}
                className={`w-full text-left p-2.5 rounded-lg border text-xs cursor-pointer ${
                  selectedHotspot?.hotspot_id === h.hotspot_id ? 'bg-civic-50 border-civic-400' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex justify-between font-bold text-slate-900">
                  <span>{h.hotspot_id}: {h.ward_label} ({h.category})</span>
                  <span>{h.related_reports} reports</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Priority {h.priority} • Risk {h.estimated_risk}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

