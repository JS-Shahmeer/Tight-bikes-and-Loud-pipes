# Tight Bikes & Loud Pipes

Motorcycle ride-hailing app: passengers book a pillion ride with a verified rider, riders accept requests and earn. One app serves both roles, with a mode switch in the profile.

## Layout

| Path | What it is |
| --- | --- |
| `apps/mobile` | Expo (React Native + TypeScript) app, Expo Router routes in `src/app` |
| `packages/shared` | Types and money helpers shared by the app and the API |
| `apps/api` | NestJS + PostgreSQL API (Step 2, not built yet) |

## Run the app

```bash
npm install
npm run mobile          # Expo dev server; press i / a / w for iOS, Android or web
npm run typecheck
```

## Build plan

1. **Foundation + UI** (done): monorepo, design system, every screen from the mock with mock data.
2. **DB + backend**: NestJS + PostgreSQL schema and API, phone OTP, Google/Apple sign-in.
3. **Wire-up and real-time**: Google Maps, WebSocket trip tracking and chat, push notifications, SOS.
4. **Payments, verification and release**: card/cash, tips, 10% commission, payouts, rider document checks with a small web admin panel, EAS builds.

Everything that is simulated today (live bike movement, the other side's confirmations, payments, saving) is marked in code comments with the step that replaces it.
