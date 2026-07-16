import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Clock, Phone, ExternalLink, ChevronRight } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

const branches = [
  { key: 'bole', lat: 8.9936, lng: 38.7878, color: '#D97706' },
  { key: 'piassa', lat: 9.0330, lng: 38.7469, color: '#D97706' },
  { key: 'kazanchis', lat: 9.0167, lng: 38.7611, color: '#D97706' },
  { key: 'sarBet', lat: 9.0014, lng: 38.7522, color: '#D97706' },
  { key: 'megenagna', lat: 9.0232, lng: 38.8011, color: '#D97706' },
  { key: 'gerjiMebrat', lat: 9.0102, lng: 38.8155, color: '#D97706' },
  { key: 'ayat', lat: 8.9741, lng: 38.8221, color: '#D97706' },
];

export function FindUsSection() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const [selected, setSelected] = useState<string | null>(null);
  const [MapComponents, setMapComponents] = useState<{
    MapContainer: React.ComponentType<any>;
    TileLayer: React.ComponentType<any>;
    Marker: React.ComponentType<any>;
    Popup: React.ComponentType<any>;
    L: any;
  } | null>(null);

  // Dynamically import leaflet components to allow tree-shaking
  useEffect(() => {
    Promise.all([
      import('react-leaflet'),
      import('leaflet'),
    ]).then(([rl, L]) => {
      // Fix default icon paths
      delete (L.default.Icon.Default.prototype as any)._getIconUrl;
      L.default.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });
      setMapComponents({ ...rl, L: L.default });
    });
  }, []);

  const selectedBranch = selected
    ? branches.find((b) => b.key === selected)
    : null;

  const branchData = (key: string) =>
    t(`findUs.branches.${key}`, { returnObjects: true }) as {
      name: string;
      address: string;
      hours: string;
      phone: string;
    };

  return (
    <section
      id="find-us"
      className="py-24 md:py-32 bg-gradient-to-b from-muted/30 to-background"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-foreground mb-4">
            {t('findUs.title')}
          </h2>
          <div className="w-24 h-1 bg-primary mx-auto mb-6" />
          <p className="text-lg text-muted-foreground">{t('findUs.subtitle')}</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Branch list */}
          <div className="lg:col-span-2 space-y-3 overflow-y-auto max-h-[520px] pr-1">
            {branches.map((branch) => {
              const data = branchData(branch.key);
              const isActive = selected === branch.key;
              return (
                <button
                  key={branch.key}
                  onClick={() => setSelected(isActive ? null : branch.key)}
                  className={`w-full text-${isRTL ? 'right' : 'left'} p-4 rounded-xl border transition-all duration-200 ${
                    isActive
                      ? 'border-primary bg-primary/10 shadow-md'
                      : 'border-card-border bg-card hover:border-primary/50 hover:shadow'
                  }`}
                >
                  <div className={`flex items-start gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <div className={`mt-1 w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${isActive ? 'bg-primary' : 'bg-primary/20'}`}>
                      <MapPin className={`w-4 h-4 ${isActive ? 'text-white' : 'text-primary'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`flex items-center justify-between gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <h3 className="font-semibold text-foreground text-sm">{data.name}</h3>
                        <ChevronRight className={`w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform ${isActive ? 'rotate-90' : ''} ${isRTL ? 'rotate-180' : ''}`} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{data.address}</p>
                      {isActive && (
                        <div className="mt-3 space-y-1.5 border-t border-border pt-3">
                          <div className={`flex items-center gap-2 text-xs text-muted-foreground ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <Clock className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                            <span>{data.hours}</span>
                          </div>
                          <div className={`flex items-center gap-2 text-xs text-muted-foreground ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <Phone className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                            <span>{data.phone}</span>
                          </div>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${branch.lat},${branch.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1.5 mt-1 text-xs text-primary font-medium hover:underline ${isRTL ? 'flex-row-reverse' : ''}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink className="w-3 h-3" />
                            {t('findUs.getDirections')}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Map */}
          <div className="lg:col-span-3 rounded-2xl overflow-hidden border border-card-border shadow-lg" style={{ height: '520px' }}>
            {MapComponents ? (
              <MapComponents.MapContainer
                center={selectedBranch ? [selectedBranch.lat, selectedBranch.lng] : [9.005401, 38.763611]}
                zoom={selectedBranch ? 15 : 12}
                style={{ height: '100%', width: '100%' }}
                key={selected ?? 'all'}
              >
                <MapComponents.TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {branches.map((branch) => {
                  const data = branchData(branch.key);
                  const icon = MapComponents.L.divIcon({
                    className: '',
                    html: `<div style="background:#D97706;width:32px;height:32px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
                      <div style="transform:rotate(45deg);color:white;font-size:14px;font-weight:bold;margin-top:2px;margin-left:1px;">K</div>
                    </div>`,
                    iconSize: [32, 32],
                    iconAnchor: [16, 32],
                    popupAnchor: [0, -36],
                  });
                  return (
                    <MapComponents.Marker
                      key={branch.key}
                      position={[branch.lat, branch.lng]}
                      icon={icon}
                      eventHandlers={{ click: () => setSelected(branch.key) }}
                    >
                      <MapComponents.Popup>
                        <div className="text-sm font-semibold">{data.name}</div>
                        <div className="text-xs text-gray-600 mt-1">{data.address}</div>
                        <div className="text-xs mt-1">{data.hours}</div>
                        <div className="text-xs mt-0.5">{data.phone}</div>
                      </MapComponents.Popup>
                    </MapComponents.Marker>
                  );
                })}
              </MapComponents.MapContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-muted">
                <div className="text-center text-muted-foreground">
                  <MapPin className="w-12 h-12 mx-auto mb-3 text-primary/50" />
                  <p>Loading map…</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
