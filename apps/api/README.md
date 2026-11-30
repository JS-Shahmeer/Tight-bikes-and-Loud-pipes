# API (Step 2)

NestJS + PostgreSQL backend, scaffolded in Step 2 of the plan:

- Auth: phone OTP, Google and Apple sign-in, sessions
- Riders, bikes, documents and availability
- Bookings with multi-stop routes, requests with expiry
- Trips, ratings, chat, earnings and payouts

Domain types live in `packages/shared` so the app and the API agree on shapes.
