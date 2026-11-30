/**
 * Mock data for the passenger side. Replaced by API calls in Step 3;
 * shapes come from @tblp/shared so the swap is a drop-in.
 */
import type { Bike, ChatMessage, ChatPreview, PassengerRide, Review, Rider } from '@tblp/shared';

export const unsplash = (id: string, w = 600) =>
  `https://images.unsplash.com/photo-${id}?crop=entropy&cs=srgb&fm=jpg&q=85&w=${w}`;

const faces = {
  tyler: unsplash('1500648767791-00dcc994a43e', 400),
  marcus: unsplash('1506794778202-cad84cf45f1d', 400),
  jessica: unsplash('1494790108377-be9c29b29330', 400),
  alex: unsplash('1507003211169-0a1dd7228f2d', 400),
  jamie: unsplash('1534528741775-53994a69daeb', 400),
  chris: unsplash('1519085360753-af0119f7cbe7', 400),
};

export const bikePhotos = {
  sport1: unsplash('1568772585407-9361f9bf3a87'),
  sport2: unsplash('1449426468159-d96dbf08f19f'),
  cruiser1: unsplash('1558981403-c5f9899a28bc'),
  cruiser2: unsplash('1609630875171-b1321377ee65'),
  standard1: unsplash('1517524008697-84bbe3c3fd98'),
  standard2: unsplash('1591637333184-19aa84b3e01f'),
};

const bike = (id: string, brand: string, model: string, year: number, engine: string, color: string, photo: string): Bike => ({
  id,
  brand,
  model,
  year,
  engine,
  color,
  photo,
});

const review = (id: string, name: string, rating: number, date: string, text: string): Review => ({
  id,
  name,
  rating,
  date,
  text,
});

export const RIDERS: Rider[] = [
  {
    id: 'r_tyler',
    name: 'Tyler Johnson',
    photo: faces.tyler,
    verified: true,
    bikeType: 'sport',
    bikeLabel: 'Kawasaki Ninja 400',
    bikeThumb: bikePhotos.sport1,
    rating: 4.7,
    hourlyRate: 45,
    totalRides: 1284,
    memberSince: 2021,
    bio: 'Ten years carving LA canyons and city streets. Smooth on the throttle, loud on the pipes. Spare helmet always packed for the pillion.',
    zones: ['Hollywood', 'Santa Monica', 'Downtown'],
    bikes: [
      bike('b1', 'Kawasaki', 'Ninja 400', 2022, '399cc', 'Matte Black', bikePhotos.sport1),
      bike('b2', 'Yamaha', 'MT-03', 2020, '321cc', 'Racing Blue', bikePhotos.sport2),
    ],
    reviews: [
      review('rv1', 'Emily R.', 4.8, '2d ago', 'Super smooth ride through Hollywood. Felt safe the whole way.'),
      review('rv2', 'Jordan S.', 4.5, '1w ago', 'On time and knows every shortcut. Loud pipes, love it.'),
      review('rv3', 'Nina P.', 4.9, '2w ago', 'Best rider on the app. Polite and quick.'),
    ],
  },
  {
    id: 'r_marcus',
    name: 'Marcus Webb',
    photo: faces.marcus,
    verified: true,
    bikeType: 'sport',
    bikeLabel: 'Yamaha R7',
    bikeThumb: bikePhotos.sport2,
    rating: 4.9,
    hourlyRate: 55,
    totalRides: 2960,
    memberSince: 2019,
    bio: 'Track-day junkie turned city rider. If you like it fast and clean, hop on. Full gear provided for every ride.',
    zones: ['Downtown', 'Santa Monica', 'Venice'],
    bikes: [
      bike('b3', 'Yamaha', 'R7', 2023, '689cc', 'Lime Green', bikePhotos.sport2),
      bike('b4', 'Kawasaki', 'Ninja 650', 2021, '649cc', 'Ebony', bikePhotos.sport1),
    ],
    reviews: [
      review('rv4', 'Derek A.', 5, '1d ago', 'Rocket. Got me to LAX with time to spare.'),
      review('rv5', 'Maria K.', 4.8, '4d ago', 'Confident rider, felt totally safe even at speed.'),
      review('rv6', 'Tom M.', 4.9, '1w ago', "Cleanest bike I've seen. Absolute pro."),
    ],
  },
  {
    id: 'r_jessica',
    name: 'Jessica Carter',
    photo: faces.jessica,
    verified: true,
    bikeType: 'standard',
    bikeLabel: 'Honda CB500F',
    bikeThumb: bikePhotos.standard2,
    rating: 4.95,
    hourlyRate: 48,
    totalRides: 1533,
    memberSince: 2020,
    bio: "LA's top-rated rider. Careful, courteous, and quick. Preferred by solo travellers and first-timers.",
    zones: ['Hollywood', 'Silver Lake', 'Downtown'],
    bikes: [
      bike('b6', 'Honda', 'CB500F', 2023, '471cc', 'Pearl White', bikePhotos.standard2),
      bike('b7', 'Honda', 'CB300R', 2021, '286cc', 'Storm Grey', bikePhotos.standard1),
    ],
    reviews: [
      review('rv9', 'Ashley B.', 5, '1d ago', 'Finally a rider I trust. 10/10.'),
      review('rv10', 'Rachel S.', 4.9, '5d ago', 'Punctual and so kind. Booking again.'),
      review('rv11', 'Justin.', 4.9, '1w ago', 'Smoothest ride across town.'),
    ],
  },
  {
    id: 'r_alex',
    name: 'Alex Rivera',
    photo: faces.alex,
    verified: true,
    bikeType: 'cruiser',
    bikeLabel: 'Harley Iron 883',
    bikeThumb: bikePhotos.cruiser1,
    rating: 4.6,
    hourlyRate: 52,
    totalRides: 842,
    memberSince: 2022,
    bio: 'Cruiser life only. Relaxed pace, big comfy seat, and the best sunset routes along the coast.',
    zones: ['Santa Monica', 'Venice', 'Malibu'],
    bikes: [bike('b5', 'Harley-Davidson', 'Iron 883', 2022, '883cc', 'Deep Maroon', bikePhotos.cruiser1)],
    reviews: [
      review('rv7', 'Nicole F.', 4.7, '3d ago', 'So comfortable, felt like a couch on wheels.'),
      review('rv8', 'Kevin J.', 4.4, '2w ago', 'Chill ride, great vibes.'),
    ],
  },
  {
    id: 'r_jamie',
    name: 'Jamie Torres',
    photo: faces.jamie,
    verified: false,
    bikeType: 'sport',
    bikeLabel: 'Suzuki GSX-R600',
    bikeThumb: bikePhotos.sport1,
    rating: 4.3,
    hourlyRate: 42,
    totalRides: 318,
    memberSince: 2023,
    bio: 'New but hungry. Sport rider who knows the fast lines through Downtown and Silver Lake.',
    zones: ['Downtown', 'Silver Lake'],
    bikes: [bike('b8', 'Suzuki', 'GSX-R600', 2022, '599cc', 'Lime Green', bikePhotos.sport1)],
    reviews: [
      review('rv12', 'Sean.', 4.2, '6d ago', 'Quick and fun, still learning the polite bits.'),
      review('rv13', 'Megan.', 4.5, '2w ago', 'Good ride, fast responder.'),
    ],
  },
  {
    id: 'r_chris',
    name: 'Chris Morgan',
    photo: faces.chris,
    verified: true,
    bikeType: 'cruiser',
    bikeLabel: 'Indian Scout Bobber',
    bikeThumb: bikePhotos.cruiser2,
    rating: 4.8,
    hourlyRate: 50,
    totalRides: 2104,
    memberSince: 2019,
    bio: 'Loud pipes, louder personality. Cruiser specialist for long comfy runs across the city.',
    zones: ['Hollywood', 'Downtown', 'Pasadena'],
    bikes: [
      bike('b9', 'Indian', 'Scout Bobber', 2021, '1133cc', 'Gunmetal', bikePhotos.cruiser2),
      bike('b10', 'Harley-Davidson', 'Iron 883', 2020, '883cc', 'Black', bikePhotos.cruiser1),
    ],
    reviews: [
      review('rv14', 'Brooke.', 4.9, '2d ago', 'Those pipes are a whole experience. Loved it.'),
      review('rv15', 'Adam.', 4.7, '1w ago', 'Comfy and reliable, always on time.'),
    ],
  },
];

export const getRider = (id?: string): Rider => RIDERS.find((r) => r.id === id) ?? RIDERS[0];

export const MY_RIDES: PassengerRide[] = [
  { id: 'ride1', riderId: 'r_marcus', when: 'Today · 6:30 PM', route: 'Downtown → The Grove', fare: 110, status: 'confirmed' },
  { id: 'ride2', riderId: 'r_jessica', when: 'Tomorrow · 9:00 AM', route: 'Hollywood → LAX', fare: 96, status: 'confirmed' },
  {
    id: 'ride3',
    riderId: 'r_tyler',
    when: 'Jun 12 · 4:00 PM',
    route: 'Santa Monica → The Grove → Home',
    fare: 90,
    status: 'completed',
  },
];

export const CHATS: ChatPreview[] = [
  { id: 'c1', riderId: 'r_marcus', last: 'On my way, 5 mins out 🏍', time: '6:12 PM', unread: 2 },
  { id: 'c2', riderId: 'r_jessica', last: 'Confirmed for 9 AM tomorrow!', time: 'Yesterday', unread: 0 },
];

export const CHAT_THREAD: ChatMessage[] = [
  { id: 'm1', me: false, text: "Hey! I've accepted your booking 🤝", time: '6:02 PM' },
  { id: 'm2', me: true, text: "Great! I'll be waiting at the main entrance.", time: '6:03 PM' },
  { id: 'm3', me: false, text: "Perfect. Riding the green Yamaha, you'll hear me 😎", time: '6:04 PM' },
  { id: 'm4', me: false, text: 'On my way, 5 mins out 🏍', time: '6:12 PM' },
];
