# Shashwat Shukla · Personal Portfolio

A dynamic personal website built with **React (Vite)**, **Spring Boot 3** and **PostgreSQL**.
Every section, item, the profile/hero and the downloadable resume live in the database and can be
changed at any time from the built-in admin panel at **`/admin`** — no code changes needed.

```
personal-web/
├── backend/    Spring Boot API (Java 21, JPA, Spring Security + JWT, PostgreSQL)
└── frontend/   React site + admin panel (Vite)
```

## 1. Create the database (one time)

PostgreSQL is already installed on this machine (service `postgresql-x64-18`). Create an empty database:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -c "CREATE DATABASE portfolio;"
```

(or in pgAdmin: right-click *Databases → Create → Database…* and name it `portfolio`).
Tables are created automatically on first start, and the content of the resume is seeded into them.

## 2. Run the backend (port 8081)

Set your Postgres password and pick an admin password for the site, then start Spring Boot:

```powershell
$env:DB_PASSWORD="your-postgres-password"; $env:ADMIN_PASSWORD="pick-a-strong-password"; mvn -f backend spring-boot:run
```

Or open `backend` in IntelliJ, run `PortfolioApplication` and add those environment variables to the run configuration.

| Variable | Default | Purpose |
|---|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/portfolio` | JDBC URL |
| `DB_USERNAME` / `DB_PASSWORD` | `postgres` / `postgres` | Database login |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | `admin` / `change-me-please` | Admin panel login — **change it** |
| `JWT_SECRET` | dev value | Random string, 32+ chars, in production |
| `CORS_ORIGINS` | `http://localhost:5173,...` | Frontend URL(s) allowed to call the API |
| `PORT` | `8081` | API port (8080 is taken by Apache on this PC) |

## 3. Run the frontend (port 5173)

```powershell
npm --prefix frontend install
```

```powershell
npm --prefix frontend run dev
```

Open http://localhost:5173 for the site and http://localhost:5173/admin for the admin panel.

## Adding and changing content

In **`/admin`**:

- **Dashboard** — total visits, resume downloads, messages and content counts, plus 14-day charts.
- **Sections** — create a section, pick a layout, reorder with ↑/↓, hide/show with the eye, choose if it appears in the navbar, and add/edit/reorder its items.
- **Profile** — colour theme (Aurora, Emerald, Sunset, Ocean, Rose), photo upload, name, headline, typing roles in the hero, tagline, contact links, "open to opportunities" badge.
- **Resume** — upload a new PDF; every *Download Resume* button serves it from `/api/resume` right away.
- **Messages** — everything sent through the contact form.

Available layouts (`SectionType`):

| Type | Use it for | Item fields used |
|---|---|---|
| `TEXT` | About / any paragraphs | section *content*; optional highlight cards |
| `TIMELINE` | Experience, education | title, subtitle, period, location, bullets, tags, highlight |
| `SKILLS` | Skill groups | title (group), tags (skills) |
| `PROJECTS` | Project cards | title, subtitle, bullets, tags (stack), link, image, badge |
| `CARDS` | Certifications, awards, services | title, subtitle, description, link, image |
| `STATS` | Animated numbers | highlight (value, e.g. `20+`), title (label) |
| `QUOTES` | Testimonials, recommendations | description (quote), title (person), subtitle (role), image |

Descriptions take **one bullet per line**; tags are **comma separated**.

**New layout?** Add a value to `backend/.../entity/SectionType.java`, write a React component in
`frontend/src/sections/`, and register it in `frontend/src/sections/registry.js`.

## API

Public: `GET /api/profile`, `GET /api/sections`, `GET /api/photo`, `POST /api/track/visit`, `GET /api/resume` (download), `GET /api/resume/info`, `POST /api/contact`, `POST /api/auth/login`.
Admin (Bearer JWT): everything under `/api/admin/**` — profile, sections, items, reorder, resume upload, messages.

## Local settings file

Instead of environment variables you can put `DB_PASSWORD`, `ADMIN_PASSWORD` etc. in `backend/local.properties`
(git-ignored). It is read whether you start the app from IntelliJ or with Maven.

## Tests

```powershell
mvn -f backend test
```

Runs API tests against an in-memory H2 database (seeding, resume download, auth, section CRUD, resume upload, contact form).

## Production build

```powershell
npm --prefix frontend run build
```

Deploy `frontend/dist` to any static host (Netlify, Vercel, Nginx) with `VITE_API_URL` set to your API's URL at build time,
and the backend jar (`mvn -f backend package` → `backend/target/portfolio-1.0.0.jar`) with a managed PostgreSQL
(Render, Railway, Neon, Supabase…). Set `CORS_ORIGINS` to the site's URL and use strong `ADMIN_PASSWORD` / `JWT_SECRET` values.
Configure the static host to serve `index.html` for unknown paths so `/admin` works.

## Troubleshooting

- **`password authentication failed for user "postgres"`** — set `DB_PASSWORD` to the password chosen when PostgreSQL was installed.
- **`Unable to establish loopback connection`** on startup (Windows) — start the JVM with `-Djdk.net.unixdomain.tmpdir=C:/Users/Public`.
- **Reset to the resume content** — drop and recreate the `portfolio` database; it is re-seeded on the next start.
