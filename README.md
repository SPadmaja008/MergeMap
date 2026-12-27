# MergeMap

MergeMap is a local, beginner friendly open source contributor analytics dashboard. It uses public GitHub data and does not need a database, API key, login, or paid service.

PUBLIC URL: https://mergemap-dashboard.vercel.app/

## Features

- GitHub profile and public repository details
- Pull request search with status and repository filters
- Merge percentage and repository activity summaries
- Public event timeline and monthly activity chart
- Repository language chart
- Rule based follow up signals for draft PRs and open PRs idle for more than 7 or 14 days
- Responsive dark interface

## Stack

Java 21, Spring Boot 3, Maven, GitHub REST API, React, Vite, Axios, Recharts, and standard CSS.

## Prerequisites

Install Java 21, Maven, and Node.js 20 or newer. No GitHub token is required for public data.

## Start in VS Code

Open this folder in VS Code. Create two integrated terminals.

Terminal 1, start the backend:

```powershell
cd backend
mvn spring-boot:run
```

Terminal 2, start the frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The backend API runs at http://localhost:8080. The backend port can be changed with the `PORT` environment variable.

## Configure the API URL

The frontend defaults to `http://localhost:8080/api`. To change it, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL`. Restart Vite after changing environment variables.

## API endpoints

- `GET /api/contributors/{username}`
- `GET /api/contributors/{username}/pull-requests`
- `GET /api/contributors/{username}/repositories`
- `GET /api/contributors/{username}/activity`
- `GET /api/contributors/{username}/analytics`
- `GET /api/contributors/{username}/bottlenecks`

## GitHub API limitations

Unauthenticated public GitHub REST API requests are rate limited. If the limit is reached, wait before trying again. Pull request search returns at most 100 results in this first version and GitHub Search itself has a maximum of 1,000 matching results. Repository listing and public events each request up to 100 items. Public events are a recent sample, not full historical contributions. Review requests are not included in the PR search response used here, so the dashboard does not infer that a PR is waiting for review or blocked. Search API merge metadata can be incomplete for some results.

## Troubleshooting

- `mvn` or Java not found: install Java 21 and Maven, then reopen the terminal.
- `npm` not found: install Node.js and reopen the terminal.
- API rate limit message: wait and retry; unauthenticated requests have a low limit.
- Network or CORS error: keep the backend on port 8080 and frontend on port 5173, or adjust the backend CORS origin for your local Vite port.
- Blank or partial data: GitHub may return no recent public events or no repositories with language metadata for a profile.
