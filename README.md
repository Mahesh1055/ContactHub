# ContactHub – Smart Contact Management System

ContactHub is a responsive contact manager for keeping personal and professional connections organized. Users can create an account, manage their own contacts, and see dashboard statistics calculated from their MongoDB data.

## Features

- Register and sign in with password hashing and JWT session cookies.
- Protected application access and user-scoped contact data.
- Create, view, edit, and move contacts to trash.
- Restore contacts from trash.
- Search by name, email, or company; filter by category; sort and paginate results.
- Organize contacts into Personal, Work, Family, and Other categories.
- Mark contacts as favorites.
- View live totals for contacts, favorites, categories, and trash.
- Responsive dashboard layout for desktop and mobile.
- Request validation, rate limiting for authentication endpoints, and centralized API error handling.

## Technologies

- **Frontend:** React, Vite, Tailwind CSS, React Router, Lucide icons
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Authentication and validation:** JWT, bcryptjs, Zod
- **Development checks:** Oxlint, Node.js test runner

## Application architecture

The frontend is organized around app features and reusable UI. The backend follows MVC-style separation: routes connect HTTP requests to controllers, controllers coordinate Mongoose models, and middleware handles authentication, validation, and errors.

```text
ContactHub/
├── client/
│   └── src/
│       ├── features/
│       │   ├── auth/          # Registration, login, and session state
│       │   └── contacts/      # Contact form and contact workflows
│       ├── services/          # API client
│       ├── App.jsx            # Protected dashboard and navigation
│       └── index.css
└── server/
    └── src/
        ├── config/            # MongoDB connection
        ├── controllers/       # Authentication, contacts, dashboard
        ├── middleware/        # Authentication, validation, errors
        ├── models/            # User and Contact schemas
        ├── routes/            # API endpoints
        ├── validators/        # Zod request schemas
        ├── app.js
        └── server.js
```

Each contact stores its owning user ID. Contact queries and mutations include that owner ID so users cannot access other users' contacts. Dashboard statistics are aggregated from MongoDB; they are not mock data.

## Requirements

- Node.js 20.19 or newer
- MongoDB running locally, or a MongoDB connection string

## Setup and installation

From the project root, copy the example API environment file only if you do not already have one:

```powershell
if (-not (Test-Path .\server\.env)) {
  Copy-Item .\server\.env.example .\server\.env
}
```

Edit `server\.env` and set `MONGODB_URI` to your database connection string. Replace `JWT_SECRET` with a long random value. Generate one with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

The example configuration uses API port `5001` and allows the Vite origins `http://localhost:5173` and `http://127.0.0.1:5173`. If your frontend uses another origin, update `CLIENT_ORIGIN`; multiple origins can be comma-separated. Keep `.env` files private and do not commit them.

Install dependencies and start the API in one PowerShell terminal:

```powershell
Set-Location .\server
npm install
npm run dev
```

In a second terminal, start the frontend from the project root:

```powershell
Set-Location .\client
npm install
npm run dev
```

Open the Vite URL printed in the terminal, usually `http://localhost:5173`. The frontend calls `http://localhost:5001/api` by default. To change it, create `client\.env` from `client\.env.example` and set `VITE_API_URL`.

## Demo walkthrough

1. Register a local account and sign in.
   <img width="1917" height="973" alt="image" src="https://github.com/user-attachments/assets/4cd15844-114a-4532-b91a-aeb1e2051174" />

2. Add several contacts with different categories, companies, and job titles.
<img width="1916" height="962" alt="image" src="https://github.com/user-attachments/assets/378d4d7e-b3ea-43e3-8883-0bfdd56b336e" />

3. Search for a name or company, filter to **Work**, and change the sort order.
   <img width="1915" height="948" alt="image" src="https://github.com/user-attachments/assets/b7b9b9b0-78ae-4d2f-95ef-42f98692f171" />

4. Mark contacts as favorites and open the Favorites view.
   <img width="1917" height="962" alt="image" src="https://github.com/user-attachments/assets/f95beb96-a42b-499b-9595-bca540dd247c" />

5. Move a contact to Trash, restore it, and observe the dashboard totals update.
<img width="1917" height="913" alt="image" src="https://github.com/user-attachments/assets/6833546d-48a9-4b8a-96db-7cc5758d983f" />


## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/contacts` supports `search`, `category`, `favorite`, `sort`, `order`, `page`, and `limit`
- `POST /api/contacts`, `GET /api/contacts/:id`, `PATCH /api/contacts/:id`, `DELETE /api/contacts/:id`
- `GET /api/contacts/trash`, `PATCH /api/contacts/:id/restore`, `PATCH /api/contacts/:id/favorite`
- `GET /api/dashboard/stats`

Passwords are stored as bcrypt hashes. JWTs are sent in HTTP-only cookies. Deleting a contact moves it to trash; restoring it returns it to the active list.

## Validation

Run the frontend checks:

```powershell
Push-Location .\client
npm run build
npm run lint
Pop-Location
```

Run the backend tests and dependency audit:

```powershell
Push-Location .\server
npm test
npm audit
Pop-Location
```

## AI development experience – Code0

I used Code0 as an AI development assistant to plan and implement ContactHub. I reviewed the generated changes and used builds, linting, and tests to validate them.

Specific tasks where I used Code0:

1. Broke the requirements into a frontend/backend architecture and manageable development phases.
2. Built the responsive React dashboard, authentication screens, and reusable contact form.
3. Implemented the Express/Mongoose models, JWT authentication, request validation, and user-owned contact APIs.
4. Added database-backed dashboard statistics, category filters, favorites, and trash/restore workflows.
5. Diagnosed and fixed development CORS/port configuration and an Express 5 GET-validation issue, then added regression tests.
