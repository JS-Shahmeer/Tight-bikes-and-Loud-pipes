import type { Place, RatingTag } from '@tblp/shared';
import type { MapPoint } from '@/components/MockMap';

export const PLACES: Place[] = [
  { id: 'p_home', name: 'The Garage (Home)', address: '22 Piston Alley, Eastside', x: 0.22, y: 0.72, icon: 'home-variant' },
  { id: 'p_work', name: 'Chrome Works Co.', address: '8 Foundry Rd, Irontown', x: 0.74, y: 0.28, icon: 'briefcase-variant' },
  { id: 'p_cafe', name: 'Tappet Coffee Bar', address: '5 Carburettor St', x: 0.4, y: 0.5, icon: 'coffee' },
  { id: 'p_gym', name: 'Redline Gym', address: '19 Torque Lane', x: 0.6, y: 0.66, icon: 'dumbbell' },
  { id: 'p_mall', name: 'Manifold Mall', address: '100 Exhaust Ave', x: 0.5, y: 0.24, icon: 'shopping' },
  { id: 'p_bar', name: 'Loud Pipes Tavern', address: '3 Kickstand Ct', x: 0.3, y: 0.34, icon: 'glass-mug-variant' },
  { id: 'p_stadium', name: 'Nitro Arena', address: '77 Grid Blvd', x: 0.82, y: 0.58, icon: 'stadium' },
  { id: 'p_airport', name: 'Skyway Terminal', address: 'Skyway Fwy, Gate 4', x: 0.88, y: 0.86, icon: 'airplane' },
  { id: 'p_park', name: 'Dyno Park', address: 'Greenline Loop', x: 0.16, y: 0.42, icon: 'tree' },
  { id: 'p_studio', name: 'Sprocket Studios', address: '44 Clutch Way', x: 0.66, y: 0.44, icon: 'music' },
];

export const SAVED_PLACES = [PLACES[0], PLACES[1]];
export const RECENT_PLACES = [PLACES[2], PLACES[4], PLACES[6], PLACES[8]];

export const NEARBY_BIKES: MapPoint[] = [
  { x: 0.35, y: 0.4 },
  { x: 0.55, y: 0.55 },
  { x: 0.62, y: 0.35 },
  { x: 0.48, y: 0.66 },
  { x: 0.28, y: 0.58 },
];

export const MATCHED_RIDER = {
  name: 'Rooster Vega',
  photo:
    'https://images.unsplash.com/photo-1591260035149-2829f11fdefe?crop=entropy&cs=srgb&fm=jpg&q=85&w=400',
  rating: 4.9,
  trips: 3128,
  bikeModel: 'Kawasaki Vulcan S',
  bikeCc: '650cc',
  plate: 'LP · 66 · RVG',
  etaMin: 3,
};

export const RATING_TAGS: RatingTag[] = [
  { id: 'smooth', label: 'Smooth', icon: 'gauge' },
  { id: 'safe', label: 'Safe', icon: 'shield-check' },
  { id: 'loud', label: 'Loud 🔥', icon: 'volume-high' },
  { id: 'fast', label: 'Fast', icon: 'speedometer' },
  { id: 'clean', label: 'Clean Bike', icon: 'star-four-points' },
  { id: 'friendly', label: 'Friendly', icon: 'emoticon-happy' },
];
