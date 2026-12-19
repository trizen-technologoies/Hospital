import { HOSPITAL } from '../data/hospital.js';
import { ScrollTrigger, reducedMotion } from '../lib/motion.js';

// Real map data from OpenFreeMap (OpenStreetMap, no key needed), recoloured in Ellery's palette.
// OpenFreeMap allows commercial use as long as its credit stays visible: never hide the attribution.
const STYLE = 'https://tiles.openfreemap.org/styles/positron';

const C = {
  ground: '#f1ece3',
  residential: '#ece6db',
  green: '#d7e1d2',
  water: '#cfdde1',
  waterLine: '#b8cbd1',
  building: '#e4ddd1',
  minor: '#fdfbf7',
  major: '#ffffff',
  casing: '#dcd3c5',
  motorway: '#f4e7d0',
  rail: '#d6cec1',
  label: '#13233a',
  labelQuiet: '#6c7480',
  roadName: '#7a828d',
  waterName: '#5f7f86',
};

// Layers from the base style that a calm street map doesn't need.
const HIDE = /^(aeroway|boundary|landcover_(ice|glacier)|highway-shield|road_shield|airport|label_(state|country)|highway-name-path)/;

// New colours for the base style's layers, matched by layer id.
const PAINT = [
  [/^background$/, { 'background-color': C.ground }],
  [/^park$/, { 'fill-color': C.green }],
  [/^landcover_wood$/, { 'fill-color': C.green }],
  [/^landuse_residential$/, { 'fill-color': C.residential }],
  [/^water$/, { 'fill-color': C.water }],
  [/^waterway$/, { 'line-color': C.waterLine }],
  [/^building$/, { 'fill-color': C.building, 'fill-outline-color': '#d8cfc1' }],
  [/^highway_path$/, { 'line-color': '#e3dbcf', 'line-opacity': 0.9 }],
  [/^highway_minor$/, { 'line-color': C.minor }],
  [/^highway_major_casing$/, { 'line-color': C.casing }],
  [/^highway_major_inner$/, { 'line-color': C.major }],
  [/^highway_major_subtle$/, { 'line-color': C.major }],
  [/^(tunnel_)?highway_motorway(_bridge)?_casing$|^tunnel_motorway_casing$/, { 'line-color': C.casing }],
  [/^highway_motorway(_bridge)?_inner$|^tunnel_motorway_inner$/, { 'line-color': C.motorway }],
  [/^highway_motorway_subtle$/, { 'line-color': C.motorway }],
  [/^railway(_transit|_service)?$/, { 'line-color': C.rail }],
  [/^(waterway_line_label|water_name)/, { 'text-color': C.waterName, 'text-halo-color': C.ground }],
  [/^highway-name/, { 'text-color': C.roadName, 'text-halo-color': C.ground, 'text-halo-width': 1.2 }],
  [/^label_other$/, { 'text-color': C.labelQuiet, 'text-halo-color': C.ground }],
  [/^label_(village|town|city)/, { 'text-color': C.label, 'text-halo-color': C.ground, 'text-halo-width': 1.5 }],
];

/** Takes OpenFreeMap's light style and gives it Ellery's warm stone and sage. */
function restyle(style) {
  const layers = style.layers
    .filter((layer) => !HIDE.test(layer.id))
    .map((layer) => {
      const rule = PAINT.find(([pattern]) => pattern.test(layer.id));
      if (!rule) return layer;
      const paint = Object.fromEntries(
        Object.entries(rule[1]).filter(([key]) => key.startsWith(layer.type === 'symbol' ? 'text' : layer.type)),
      );
      const out = { ...layer, paint: { ...layer.paint, ...paint } };
      if (/^label_(village|town|city)/.test(layer.id)) {
        out.layout = { ...layer.layout, 'text-transform': 'uppercase', 'text-letter-spacing': 0.22 };
      }
      return out;
    });

  // Buildings rise in 3D when the camera tilts in: Marylebone's mansion blocks and squares.
  const firstLabel = layers.findIndex((l) => l.type === 'symbol');
  layers.splice(firstLabel, 0, {
    id: 'ellery-buildings-3d',
    type: 'fill-extrusion',
    source: 'openmaptiles',
    'source-layer': 'building',
    minzoom: 14,
    paint: {
      'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 8], 0, '#ebe5da', 40, '#d9d0c2'],
      'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 14, 0, 15.2, ['coalesce', ['get', 'render_height'], 8]],
      'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
      'fill-extrusion-opacity': 0.92,
    },
  });
  // A soft, even light, so the building walls stay pale stone rather than turning grey.
  return { ...style, layers, light: { anchor: 'viewport', color: '#ffffff', intensity: 0.22, position: [1.15, 200, 35] } };
}

function pin() {
  const el = document.createElement('div');
  el.className = 'pin';
  el.innerHTML = `
    <div class="pin__card"><strong>${HOSPITAL.fullName}</strong><em>${HOSPITAL.address[0]}</em></div>
    <div class="pin__mark"><i class="pin__pulse"></i><i class="pin__dot"></i></div>`;
  return el;
}

const VIEW = {
  // Where the map starts: wide enough to see Oxford Circus and the hospital.
  start: {
    center: [(HOSPITAL.location.lng + HOSPITAL.approach.lng) / 2, (HOSPITAL.location.lat + HOSPITAL.approach.lat) / 2],
    zoom: 14.2,
    pitch: 0,
    bearing: 0,
  },
  // Where it glides to: tilted, close in over the hospital.
  end: { center: [HOSPITAL.location.lng, HOSPITAL.location.lat], zoom: 16.8, pitch: 58, bearing: -24 },
};

/**
 * The map in the Visit section. MapLibre and the map data only load as the section comes near, so
 * the opening stays quick. When the map comes into view the camera glides from Oxford Circus to
 * the hospital. Until the map has drawn, or if it can't (no WebGL, offline), the drawn map stays.
 */
export function initMap(root) {
  const holder = root.querySelector('[data-map]');
  const live = root.querySelector('[data-map-live]');
  let map = null;
  let flown = false;
  let wantFly = false;

  const fly = () => {
    if (!map || flown) return;
    flown = true;
    if (reducedMotion) map.jumpTo(VIEW.end);
    else map.flyTo({ ...VIEW.end, duration: 4200, curve: 1.2, essential: true });
  };

  async function load() {
    try {
      // MapLibre 6 is a module of named exports, and its worker is a separate file whose address
      // it must be told.
      const [maplibregl, style, , worker] = await Promise.all([
        import('maplibre-gl'),
        fetch(STYLE).then((response) => {
          if (!response.ok) throw new Error(`Map style ${response.status}`);
          return response.json();
        }),
        import('maplibre-gl/dist/maplibre-gl.css'),
        import('maplibre-gl/dist/maplibre-gl-worker.mjs?url'),
      ]);
      maplibregl.setWorkerUrl(worker.default);
      map = new maplibregl.Map({
        container: live,
        style: restyle(style),
        ...(reducedMotion ? VIEW.end : VIEW.start),
        attributionControl: false,
        // Scrolling the page over the map scrolls the page; zooming takes Ctrl, or two fingers.
        cooperativeGestures: true,
        maxPitch: 70,
        fadeDuration: 0,
      });
      map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
      // The map data's own credits (OpenFreeMap, OpenMapTiles, OpenStreetMap) show here.
      map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
      new maplibregl.Marker({ element: pin(), anchor: 'bottom' }).setLngLat(VIEW.end.center).addTo(map);
      map.once('load', () => {
        holder.classList.add('has-map');
        if (wantFly) setTimeout(fly, 400);
      });
      map.on('error', (event) => console.warn('Map:', event.error?.message ?? event));
    } catch (error) {
      // The drawn map stays.
      console.warn('The live map could not load:', error.message);
    }
  }

  // Made before the opening's height is final, so they measure after it (refreshPriority -1).
  ScrollTrigger.create({ trigger: holder, start: 'top bottom+=120%', once: true, refreshPriority: -1, onEnter: load });
  ScrollTrigger.create({
    trigger: holder,
    start: 'top 70%',
    once: true,
    refreshPriority: -1,
    onEnter: () => {
      wantFly = true;
      if (holder.classList.contains('has-map')) fly();
    },
  });
}
