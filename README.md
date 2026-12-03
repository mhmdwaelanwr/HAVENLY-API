# HAVENLY API

Backend starter for the DEPI real estate project, using Express, Mongoose and CommonJS. Feature source files are intentionally empty for each member to implement using the course lectures.

## Setup

Node.js 22 or later. Clone the repository and switch to your assigned branch.

```bash
git clone https://github.com/mhmdwaelanwr/HAVENLY-API.git
cd HAVENLY-API
git switch YOUR_BRANCH
git fetch origin
git merge origin/main
npm ci
cp -n .env.example .env
```

Edit your local .env with your own Atlas credentials. Get your password privately from the team leader. Do not share or commit .env. Use HavenlyCluster and havenly_dev.

```dotenv
PORT=5000
DB=mongodb+srv://YOUR_USERNAME:URL_ENCODED_PASSWORD@havenlycluster.yk1rzmn.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=havenly_dev
JWT_SECRET=YOUR_LOCAL_SECRET
CLIENT_ORIGIN=http://localhost:5173
```

Replace the placeholders locally; URL-encode special characters in the password. Generate a local JWT secret with `openssl rand -hex 32`. The authentication owner will implement token handling.

## Run and test

```bash
npm test
npm run dev
```

Expected startup: `DB Connected` and `Server running on port 5000`. Express starts only after a successful database connection.

In a second terminal:

```bash
curl -i http://localhost:5000/api/health
```

Expected HTTP 200 and `{"status":"ok","database":"connected"}`. The root route welcomes the user. The health route returns 503 if the database is unavailable. Import the existing Postman collection when ready to test.

The local unit test checks the disconnected health response, root route, 404 and malformed JSON without Atlas credentials. A real connected health check is still required. Individual account read/write tests remain pending verification.

## Team

| Member | Branch | Atlas username |
| --- | --- | --- |
| Mohamed Anwar | dev/mohamed-anwar | havenly-anwar |
| Abd Hafez Khaled | dev/abd-hafez-khaled | havenly-abd-hafez-khaled |
| Ahmed Said | dev/ahmed-said | havenly-ahmed-said |
| Ali Mokhtar | dev/ali-mokhtar | havenly-ali-mokhtar |
| Mohamed Ahmed | dev/mohamed-ahmed | havenly-mohamed-ahmed |
| Omar Said | dev/omar-said | havenly-omar-said |

See [TEAM.md](TEAM.md) for proposed responsibilities, pending instructor approval.

## Current status

The shared starter uses index.js to start the server, app.js for Express routes and middleware, and config/db.js for the database connection. The team will implement its own models, controllers, routers and authentication middleware. Mount routers before the 404 handler in app.js. No business feature is implemented by the starter.

No additional dependencies or GitHub Actions are needed for this setup. Do not commit secrets or push directly to main.

Frontend: https://github.com/mhmdwaelanwr/HAVENLY
