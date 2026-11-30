/** Mock data for the rider side (the signed-in rider's dashboard, requests, garage and earnings). */
import type {
  Bike,
  BookingRequest,
  Review,
  RiderBooking,
  RiderDocument,
  RiderProfile,
  RiderTrip,
  Urgency,
} from '@tblp/shared';
import type { MapPoint } from '@/components/MockMap';
import { colors } from '@/theme';
import { unsplash } from './passenger';

export const RIDER_ME: RiderProfile = {
  name: 'Tyler Johnson',
  photo: unsplash('1506794778202-cad84cf45f1d', 400),
  rating: 4.7,
  trips: 38,
  verified: true,
  memberSince: 2021,
  bio: 'LA-born throttle junkie. Ten years carving canyons and city streets. Smooth pillion rides, zero drama, all torque.',
  todaySlot: 'Today · 9:00 AM – 6:00 PM',
  todayEarnings: 280,
  weekEarnings: 1340,
  monthEarnings: 5210,
  pendingPayout: 890,
  hourlyRate: 45,
};

export const RIDER_BIKES: Bike[] = [
  {
    id: 'rb1',
    brand: 'Kawasaki',
    model: 'Ninja 400',
    year: 2022,
    engine: '399cc',
    color: 'Matte Black',
    plate: '7KJN234',
    photo: unsplash('1568772585407-9361f9bf3a87'),
  },
  {
    id: 'rb2',
    brand: 'Honda',
    model: 'CB500F',
    year: 2021,
    engine: '471cc',
    color: 'Pearl White',
    plate: '3TRP891',
    photo: unsplash('1591637333184-19aa84b3e01f'),
  },
];

export const RIDER_DOCS: RiderDocument[] = [
  { id: 'd1', label: "Driver's License", icon: 'card-account-details-outline', status: 'verified' },
  { id: 'd2', label: 'Bike Registration', icon: 'file-document-outline', status: 'verified' },
  { id: 'd3', label: 'State ID', icon: 'badge-account-outline', status: 'verified' },
  { id: 'd4', label: 'Insurance', icon: 'shield-check-outline', status: 'optional' },
];

export const MAP_COORDS: MapPoint[] = [
  { x: 0.2, y: 0.3 },
  { x: 0.48, y: 0.44 },
  { x: 0.72, y: 0.64 },
  { x: 0.4, y: 0.8 },
];

const people = {
  jordan: unsplash('1500648767791-00dcc994a43e', 300),
  casey: unsplash('1494790108377-be9c29b29330', 300),
  alex: unsplash('1507003211169-0a1dd7228f2d', 300),
  taylor: unsplash('1534528741775-53994a69daeb', 300),
};

export const REQUESTS: BookingRequest[] = [
  {
    id: 'q1',
    name: 'Jordan Blake',
    photo: people.jordan,
    rating: 4.8,
    trips: 64,
    pickup: 'Hollywood',
    stops: ['Santa Monica'],
    type: 'SCHEDULED',
    date: 'Jun 14',
    time: '9:00 AM',
    hours: 2.5,
    fare: 112.5,
    bike: 'Kawasaki Ninja 400',
    expires: '18:23:45',
    urgency: 'low',
    memberSince: 2021,
  },
  {
    id: 'q2',
    name: 'Casey Morgan',
    photo: people.casey,
    rating: 4.5,
    trips: 22,
    pickup: 'Downtown LA',
    stops: ['Beverly Hills'],
    type: 'ASAP',
    date: 'Today',
    time: 'Now',
    hours: 1.5,
    fare: 67.5,
    bike: 'Honda CB500F',
    expires: '00:24:10',
    urgency: 'high',
    memberSince: 2023,
  },
  {
    id: 'q3',
    name: 'Alex Kim',
    photo: people.alex,
    rating: 4.9,
    trips: 130,
    pickup: 'Silver Lake',
    stops: ['Los Feliz', 'Burbank'],
    type: 'SCHEDULED',
    date: 'Jun 15',
    time: '2:30 PM',
    hours: 3,
    fare: 135,
    bike: 'Kawasaki Ninja 400',
    expires: '01:45:00',
    urgency: 'mid',
    memberSince: 2020,
  },
  {
    id: 'q4',
    name: 'Taylor Reed',
    photo: people.taylor,
    rating: 4.6,
    trips: 41,
    pickup: 'Culver City',
    stops: ['Venice'],
    type: 'SCHEDULED',
    date: 'Jun 16',
    time: '11:00 AM',
    hours: 2,
    fare: 90,
    bike: 'Honda CB500F',
    expires: '22:10:33',
    urgency: 'low',
    memberSince: 2022,
  },
];

export const RIDER_BOOKINGS: RiderBooking[] = [
  {
    id: 'bk1',
    name: 'Jordan Blake',
    photo: people.jordan,
    stops: ['Hollywood', 'The Grove', 'Santa Monica'],
    date: 'Jun 14',
    time: '9:00 AM',
    fare: 112.5,
    status: 'CONFIRMED',
    when: 'Tomorrow',
  },
  {
    id: 'bk2',
    name: 'Casey Morgan',
    photo: people.casey,
    stops: ['Downtown LA', 'Beverly Hills'],
    date: 'Today',
    time: '6:30 PM',
    fare: 67.5,
    status: 'CONFIRMED',
    when: 'Today',
  },
  {
    id: 'bk3',
    name: 'Alex Kim',
    photo: people.alex,
    stops: ['Silver Lake', 'Burbank'],
    date: 'Jun 8',
    time: '2:30 PM',
    fare: 135,
    status: 'COMPLETED',
    when: '',
    past: true,
  },
  {
    id: 'bk4',
    name: 'Taylor Reed',
    photo: people.taylor,
    stops: ['Culver City', 'Venice'],
    date: 'Jun 5',
    time: '11:00 AM',
    fare: 0,
    status: 'CANCELLED',
    when: '',
    past: true,
  },
];

export const RIDER_TRIPS: RiderTrip[] = [
  { id: 't1', name: 'Jordan Blake', route: 'Hollywood → Santa Monica', date: 'Jun 14', hours: 2.5, gross: 112.5, net: 101.25 },
  { id: 't2', name: 'Casey Morgan', route: 'Downtown → Beverly Hills', date: 'Jun 13', hours: 1.5, gross: 67.5, net: 60.75 },
  { id: 't3', name: 'Alex Kim', route: 'Silver Lake → Burbank', date: 'Jun 11', hours: 3, gross: 135, net: 121.5 },
  { id: 't4', name: 'Taylor Reed', route: 'Culver City → Venice', date: 'Jun 9', hours: 2, gross: 90, net: 81 },
  { id: 't5', name: 'Jordan Blake', route: 'Downtown → Pasadena', date: 'Jun 7', hours: 1, gross: 45, net: 40.5 },
  { id: 't6', name: 'Casey Morgan', route: 'Venice → Malibu', date: 'Jun 5', hours: 2.5, gross: 112.5, net: 101.25 },
];

export const WEEK_BARS = [120, 90, 160, 210, 140, 260, 340];
export const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const RIDER_REVIEWS: Review[] = [
  { id: 'r1', name: 'Jordan B.', rating: 4.8, text: 'Super smooth ride, felt safe the whole time.' },
  { id: 'r2', name: 'Casey M.', rating: 4.5, text: 'Knew all the shortcuts, great conversation.' },
  { id: 'r3', name: 'Alex K.', rating: 5, text: "Best moto experience I've had in LA." },
  { id: 'r4', name: 'Taylor R.', rating: 4.6, text: 'On time, clean bike, smooth throttle.' },
];

export const urgencyColor = (u: Urgency) =>
  u === 'high' ? colors.error : u === 'mid' ? colors.warning : colors.brandPrimary;
