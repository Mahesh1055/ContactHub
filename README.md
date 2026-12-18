# ContactHub

ContactHub is a personal contact manager built with React, Vite, Tailwind CSS, Express, and MongoDB.

## Requirements

- Node.js 20.19 or newer
- MongoDB running locally, or a MongoDB connection string

## Run locally

1. Configure the API environment:

   ```powershell
   Copy-Item server\.env.example server\.env
   ```

   Set `MONGODB_URI` to your MongoDB connection string, replace `JWT_SECRET` with a long random value, and adjust `CLIENT_ORIGIN` if the frontend uses a different origin. Multiple allowed origins can be comma-separated. For example, generate a secret with:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
   ```

2. Install and start the API in one terminal:

   ```powershell
   cd server
   npm install
   npm run dev
   ```

3. Install and start the frontend in a second terminal:

   ```powershell
   cd client
   npm install
   npm run dev
   ```

   The frontend uses `http://localhost:5001/api` by default to avoid conflicts with other local services. To change it, copy `client\.env.example` to `client\.env` and set `VITE_API_URL`.

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/contacts` supports `search`, `category`, `favorite`, `sort`, `order`, `page`, and `limit`
- `POST /api/contacts`, `GET /api/contacts/:id`, `PATCH /api/contacts/:id`, `DELETE /api/contacts/:id`
- `GET /api/contacts/trash`, `PATCH /api/contacts/:id/restore`, `PATCH /api/contacts/:id/favorite`
- `GET /api/dashboard/stats`

The API stores passwords as bcrypt hashes and keeps JWT sessions in HTTP-only cookies. Contact queries and mutations are scoped to the signed-in user. Delete moves a contact to trash; restore returns it to the active list. Dashboard totals are queried from MongoDB and exclude trashed contacts.

## Validation

```powershell
cd client
npm run build
npm run lint
cd ..\server
npm test
npm audit
```
