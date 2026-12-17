# Tight Bikes & Loud Pipes

Motorcycle ride-hailing app: passengers book a pillion ride with a verified rider, riders accept requests and earn. One app serves both roles, with a mode switch in the profile.

## Layout

| Path | What it is |
| --- | --- |
| `apps/mobile` | Expo (React Native + TypeScript) app, Expo Router routes in `src/app` |
| `packages/shared` | Types and money helpers shared by the app and the API |
| `apps/api` | NestJS + PostgreSQL API (Drizzle ORM), REST under `/v1` |

## Run the app

```bash
npm install
npm run mobile          # Expo dev server; press i / a / w for iOS, Android or web
npm run typecheck
```

## Run the API

Needs Node 22 and PostgreSQL 16.

```bash
cp apps/api/.env.example apps/api/.env   # then fill in
createdb tblp
npm run api                              # applies migrations, serves http://localhost:3000
npm run test:api                         # creates tblp_test and runs the suite
```

With `SMS_PROVIDER=dev` the sign-in code is printed in the API log and returned as `devCode`, so no SMS account is needed locally. Production requires Twilio Verify (`TWILIO_*`), a real `JWT_SECRET`, and the Google/Apple client ids for social sign-in.

Main endpoints (all need `Authorization: Bearer <token>` except auth and health):

| Area | Endpoints |
| --- | --- |
| Auth | `POST /v1/auth/otp/start`, `otp/verify`, `google`, `apple`, `refresh`, `logout` |
| Me | `GET/PATCH /v1/me`, `POST /v1/me/rider` (become a rider) |
| Riders (passenger side) | `GET /v1/riders`, `GET /v1/riders/:id` |
| Rider tools | `/v1/rider` profile, `bikes`, `documents/:kind`, `availability`, `earnings` |
| Bookings | `POST/GET /v1/bookings`, `GET /v1/bookings/:id`, then `accept`, `decline`, `cancel`, `start`, `stops/:seq/confirm`, `payment`, `cash-received`, `rating` |
| Chat | `GET /v1/chats`, `GET/POST /v1/bookings/:id/messages` |

Money is stored in cents; the platform keeps 10% of the fare, tips go to the rider in full. Card payments arrive with Stripe in Step 4; until then only cash is accepted.

## Build plan

1. **Foundation + UI** (done): monorepo, design system, every screen from the mock with mock data.
2. **DB + backend** (done): NestJS + PostgreSQL schema and API, phone OTP, Google/Apple sign-in.
3. **Wire-up and real-time**: Google Maps, WebSocket trip tracking and chat, push notifications, SOS.
4. **Payments, verification and release**: card/cash, tips, 10% commission, payouts, rider document checks with a small web admin panel, EAS builds.

Everything that is simulated today (live bike movement, the other side's confirmations, payments, saving) is marked in code comments with the step that replaces it.
