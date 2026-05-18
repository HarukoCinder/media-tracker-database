# Media Tracker Database

A full-stack media tracking app for logging books, movies, games, shows, reviews, ratings, and personal progress.

This was built for a database systems course project. The goal was not just to make a CRUD app, but to design a normalized MySQL schema, connect it to a backend API, and build a usable interface on top of it.

![Tracking tab screenshot](docs/screenshots/tracking-tab.png)

## What it does

Users can:

- create an account and log in
- track media they are watching, reading, playing, or planning
- update progress and completion dates
- write/edit/delete reviews and ratings
- organize tracked media into collections
- view average rating reports and per-media review reports

Admins can also:

- add, edit, and delete media from the global media list
- view users
- create users
- promote/demote users
- delete non-admin users

## Tech stack

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:** MySQL
- **Database driver:** mysql2
- **Auth/session:** bcrypt + express-session
- **Architecture:** React frontend -> Express REST API -> MySQL database

## Features I would point out

- Passwords are hashed with bcrypt before being stored.
- Session cookies are handled through `express-session` and marked `httpOnly`.
- SQL queries use parameterized inputs instead of string concatenation.
- The database schema uses primary keys, foreign keys, uniqueness constraints, and checks such as rating/progress bounds.
- The frontend never talks directly to MySQL; all reads/writes go through the Express backend.
- Admin-only routes are separated from regular logged-in user routes.

## My contribution

My main work was on the first working version of the system and the database/backend side.

I designed and wrote the SQL schema, set up the MySQL database tables with primary keys, foreign keys, constraints, and seed data, and wrote the Express backend that connects to MySQL through `mysql2`. I also got the first frontend/backend flow working, maintained the repository, and contributed to the report sections about database setup and system connection.

This repo keeps the full team context in [CONTRIBUTIONS.md](CONTRIBUTIONS.md).

## Screenshots

### Login

![Login screenshot](docs/screenshots/login.png)

### Admin user management

![Admin users screenshot](docs/screenshots/admin-users-tab.png)

### Average ratings report

![Average ratings report screenshot](docs/screenshots/average-ratings-report.png)

### Media reviews report

![Media reviews report screenshot](docs/screenshots/media-reviews-report.png)

## Database design

The schema models users, media, user media entries, reviews, libraries, collections, and collection items.

![Final schema](docs/screenshots/final-schema.png)

Main tables:

- `User`
- `Media`
- `UserMediaEntry`
- `Review`
- `Library`
- `Collection`
- `CollectionItem`

The final schema avoids storing redundant author information inside reviews. Reviews are tied to entries, and entries point back to users and media.

## Running locally

### Prerequisites

- Node.js
- npm
- MySQL

### 1. Clone the repo

```bash
git clone git@github.com:HarukoCinder/media-tracker-database.git
cd media-tracker-database
```

### 2. Create the MySQL database

From the project root:

```bash
mysql -u root -p < db/media_tracker.sql
mysql -u root -p < db/phase5_extra_data.sql
```

The first script creates the `media_tracker` database and base tables. The second script adds extra sample data for reports and testing.

### 3. Set up backend environment variables

```bash
cp backend/.env.example backend/.env
```

Then edit `backend/.env` for your local MySQL setup:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=media_tracker
PORT=3000
SESSION_SECRET=replace-this-in-local-dev
```

### 4. Install dependencies

```bash
npm install
npm run install-all
```

### 5. Start the app

```bash
npm run dev
```

Then open:

```text
http://localhost:5173/
```

The backend runs on port `3000`, and the Vite frontend proxies `/api` requests to it.

## Demo login

The seed data includes demo users with hashed passwords. For local testing:

```text
Username: demo_admin
Password: pass123
Role: admin
```

```text
Username: testuser5
Password: pass123
Role: user
```

## Project structure

```text
backend/      Express API, auth, sessions, MySQL queries
frontend/     React/Vite user interface
db/           MySQL schema and seed data
docs/         Screenshots used in the README
reports/      Note about the original course report
```

## Note on the original course report

The submitted report PDF is not included in this public-ready version because it contains teammate contact information. The README and screenshots summarize the parts most useful for a public GitHub repo.
