# ShareBite — Full-stack food rescue MVP

ShareBite connects food donors with NGO/community partners. This version includes a component-based React frontend, FastAPI backend, SQLite persistence, food-photo uploads, the six-hour listing rule, food-safety declarations, NGO review, and **separate donor/NGO accounts with authenticated role-based access**.

## Project structure

```text
sharebite/
├── frontend/
│   └── src/
│       ├── components/       # Common, dashboard, donations, verification
│       ├── context/          # AuthContext and session state
│       ├── pages/            # Login/signup screen
│       ├── services/         # Authenticated API client
│       ├── App.jsx           # Application composition and page state
│       └── main.jsx
└── backend/
    ├── app/
    │   ├── core/security.py  # Password hashing and signed access tokens
    │   ├── routers/          # Authentication, donations, verification
    │   ├── models/           # User and donation database models
    │   ├── schemas/          # Request/response validation
    │   ├── services/         # Food-safety eligibility checks
    │   ├── database.py
    │   └── main.py
    ├── uploads/
    └── run.py
```

## Requirements

- Node.js 18+ and npm
- Python 3.10+

## Run the backend (Terminal 1)

Windows PowerShell:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:SHAREBITE_SECRET_KEY = "replace-with-a-long-random-secret-before-sharing"
python run.py
```

Backend: http://127.0.0.1:8000  
Swagger API docs: http://127.0.0.1:8000/docs

If PowerShell blocks activation, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` in that terminal and activate again.

## Run the frontend (Terminal 2)

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open http://localhost:5173.

## Create accounts and test role separation

1. Open ShareBite and choose **Create account**.
2. Select **Food donor** or **NGO partner**.
3. Enter the contact person, organization name, email and password (minimum 8 characters). Phone, location and NGO registration number can also be entered.
4. Create a second account using the other role to test both workspaces.
5. Log in as a donor: only that donor account's donations are returned; it can create donations and mark its own claimed donations collected.
6. Log in as an NGO: it can see available verified donations, review pending submissions and claim approved donations.
7. Log out to return to the login screen. Each account has its own session.

## Food donation workflow

1. A donor creates a listing and uploads a JPG, PNG or WEBP photo (max 5 MB).
2. The backend checks that the listing is submitted no more than six hours after the declared cooking time, the collection deadline is in the future, and required safety declarations and storage details are supplied.
3. The donation starts as **Pending NGO Review** and is not claimable.
4. An NGO reviews the donor-provided details and evidence and approves, rejects or requests more information.
5. Approved donations become available for claiming. The claiming NGO can see its claimed donations.
6. The donor who owns the listing marks it collected after handover.

## Authentication and authorization

- Registration creates a donor or NGO account with a unique email.
- Passwords are stored as salted PBKDF2-HMAC-SHA256 hashes; raw passwords are never stored.
- Login issues a signed, expiring bearer token. The frontend stores the token and sends it with authenticated API requests.
- The backend derives the user's role from the verified token and database record; it does not trust role headers sent by the browser.
- Donors can create and update only their own donations. NGO accounts can review and claim, but cannot create donor listings or mark a donor's listing collected.
- The UI no longer has a demo role-switch button. Log out and sign in with the other account to change workspaces.

## API endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/donations`
- `POST /api/donations` (multipart form + required food photo)
- `GET /api/donations/{id}/photo` (authenticated)
- `PATCH /api/donations/{id}/claim` (NGO only)
- `PATCH /api/donations/{id}/collected` (owning donor only)
- `GET /api/verification/pending` (NGO only)
- `POST /api/verification/{id}/review` (NGO only)

## Food safety logic and limitations

- The six-hour rule means **the donation must be listed within six hours after the stated cooking time**.
- The backend checks declared cooking time, collection deadline and storage declarations. The current MVP applies simplified screening thresholds for hot-held and refrigerated submissions.
- Donors must upload a photograph and confirm hygiene and safe-packaging declarations.
- NGO review is a human review of submitted information, not a laboratory test, official certification or guarantee that food is safe. Real distribution requires local food-safety compliance, physical inspection, appropriate temperature monitoring and verified organizations.
- NGO registration details are collected but are not independently verified by an administrator in this MVP. Do not treat self-registration as proof of NGO legitimacy.

## Before public deployment

This is a hackathon MVP. Before production use, replace the demo secret with a securely managed secret, use HTTPS, add email verification and password reset, independently verify donor/NGO organizations, add admin moderation, rate limiting, audit logs, stronger upload validation and malware scanning, use managed object storage, and migrate SQLite to PostgreSQL. Review the authentication and food-safety design before handling real donations.
