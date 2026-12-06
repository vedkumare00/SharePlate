# SharePlate

### Turning Surplus Food into Shared Opportunities.

Reducing Food Waste. Fighting Hunger. Building a Sustainable Future.

---

## About SharePlate

**SharePlate** is a real-time food redistribution platform connecting restaurants, hotels, and bakeries with NGOs and verified volunteers/collection partners so edible surplus food reaches people in need before it expires.

## Project Structure

```text
SharePlate/
├── .gitignore
├── README.md
├── Frontend/
│   ├── src/
│   ├── package.json
│   └── .env.example
└── Backend/
    ├── src/
    ├── package.json
    └── .env.example
```

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express.js, Mongoose (MongoDB Atlas), JWT, bcryptjs

## Local Setup

### 1. Backend

```bash
cd Backend
cp .env.example .env
# Set PORT, MONGO_URI, and JWT_SECRET in Backend/.env
npm install
npm run dev
```

### 2. Frontend

```bash
cd Frontend
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:5000 in Frontend/.env.local
npm install
npm run dev
```
