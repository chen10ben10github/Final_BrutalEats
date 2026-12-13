# Final-Project

BrutalEats is a Node.js and Express API backed by MongoDB. The backend source and its setup instructions are in [`brutaleats-api/`](./brutaleats-api/).

## Requirements

- Node.js 20.19 or later
- MongoDB running locally or a MongoDB Atlas connection string

## Run the API

In PowerShell, from the project root:

```powershell
Set-Location .\brutaleats-api
npm install
Copy-Item .env.example .env
npm run dev
```

Update `MONGODB_URI` in `brutaleats-api/.env` if your MongoDB connection differs from the local default. When the server is running, check `http://localhost:3000/api/health`.

To load the sample data, run `npm run seed` from `brutaleats-api`. **Seeding deletes existing documents in the seeded collections before inserting the sample data.**

See [`brutaleats-api/README.md`](./brutaleats-api/README.md) for additional backend and Postman instructions.
