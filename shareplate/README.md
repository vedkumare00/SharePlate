# SharePlate (Phase 1: backend core)
Express + MongoDB + Socket.IO API. **Written but not yet run or tested** (built in an offline sandbox).

## Run
1. Install Node 18+ and MongoDB (or use a free MongoDB Atlas URI).
2. `cd server && cp .env.example .env` and set `JWT_SECRET` and `MONGO_URI`.
3. `npm install && npm run dev`  ->  API at http://localhost:5000/api

## Already implemented
- JWT auth, bcrypt hashing, role-based access (restaurant / ngo / volunteer / admin), zod validation, helmet, rate-limited auth.
- Admin verification gate: donors and NGOs must be verified before posting or claiming.
- Geo search (2dsphere) with category/quantity/text filters, sorted by expiry, distance or quantity.
- **Overclaim-safe claiming**: quantity check + decrement is one atomic MongoDB update; one claim per NGO per donation.
- Claim approve/reject, volunteer assignment, ordered pickup statuses with timestamps.
- Notifications saved to DB and pushed live over Socket.IO; expired listings auto-marked every minute.
- Admin stats with the CO2/meal assumptions returned alongside the numbers.

## Still to build (not done, not faked)
- React/Vite/Tailwind frontend (the HTML prototype is the design reference), Recharts, Framer Motion.
- Image/proof uploads (needs Cloudinary credentials), email notifications (needs SMTP), maps (OpenStreetMap needs no key).
- Models for Reviews and ImpactRecords; seed/demo-data script; automated tests.
