/** Domain model shared by the mobile app and the API. */

export type Role = 'passenger' | 'rider';

export type BikeType = 'sport' | 'cruiser' | 'standard';

export type User = {
  name: string;
  handle: string;
  phone?: string;
  email?: string;
  avatar: string;
};

export type Bike = {
  id: string;
  brand: string;
  model: string;
  year: number;
  engine: string;
  color: string;
  photo: string;
  plate?: string;
};

export type Review = {
  id: string;
  name: string;
  rating: number;
  date?: string;
  text: string;
};

/** A rider as a passenger sees them when browsing and booking. */
export type Rider = {
  id: string;
  name: string;
  photo: string;
  verified: boolean;
  bikeType: BikeType;
  bikeLabel: string;
  bikeThumb: string;
  rating: number;
  hourlyRate: number;
  totalRides: number;
  memberSince: number;
  bio: string;
  zones: string[];
  bikes: Bike[];
  reviews: Review[];
};

export type Place = {
  id: string;
  name: string;
  address: string;
  /** Position on the stylised map, 0..1. Real coordinates arrive with Google Maps in Step 3. */
  x: number;
  y: number;
  icon: string;
};

export type StopRole = 'pickup' | 'stop' | 'dropoff';

export type RideType = 'asap' | 'schedule';

export type RideStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

/** A passenger's booked ride. */
export type PassengerRide = {
  id: string;
  riderId: string;
  when: string;
  route: string;
  fare: number;
  status: Extract<RideStatus, 'confirmed' | 'completed'>;
};

export type ChatPreview = {
  id: string;
  riderId: string;
  last: string;
  time: string;
  unread: number;
};

export type ChatMessage = {
  id: string;
  me: boolean;
  text: string;
  time: string;
};

export type Urgency = 'low' | 'mid' | 'high';

/** A booking request waiting for a rider to accept or decline. */
export type BookingRequest = {
  id: string;
  name: string;
  photo: string;
  rating: number;
  trips: number;
  pickup: string;
  stops: string[];
  type: 'SCHEDULED' | 'ASAP';
  date: string;
  time: string;
  hours: number;
  fare: number;
  bike: string;
  expires: string;
  urgency: Urgency;
  memberSince: number;
};

/** A ride from the rider's side. */
export type RiderBooking = {
  id: string;
  name: string;
  photo: string;
  stops: string[];
  date: string;
  time: string;
  fare: number;
  status: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  when: string;
  past?: boolean;
};

export type RiderTrip = {
  id: string;
  name: string;
  route: string;
  date: string;
  hours: number;
  gross: number;
  net: number;
};

export type DocStatus = 'verified' | 'pending' | 'optional' | 'rejected';

export type RiderDocument = {
  id: string;
  label: string;
  icon: string;
  status: DocStatus;
};

/** The signed-in rider's own profile and earnings summary. */
export type RiderProfile = {
  name: string;
  photo: string;
  rating: number;
  trips: number;
  verified: boolean;
  memberSince: number;
  bio: string;
  todaySlot: string;
  todayEarnings: number;
  weekEarnings: number;
  monthEarnings: number;
  pendingPayout: number;
  hourlyRate: number;
};

export type RatingTag = { id: string; label: string; icon: string };
