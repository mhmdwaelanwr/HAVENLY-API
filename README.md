# HAVENLY API

Backend starter for the DEPI real estate project, using Express, Mongoose and CommonJS. Shared router files define the planned endpoints. Models, feature controllers and authentication middleware are intentionally empty for their owners to implement.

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

Expected HTTP 200 and `{"status":"ok","database":"connected"}`. The root route welcomes the user. The health route returns 503 if the database is unavailable. Import [postman/HAVENLY.postman_collection.json](postman/HAVENLY.postman_collection.json) into Postman. The shared [Postman workspace](https://go.postman.co/workspace/0c53b1a4-d78e-4d90-8d1e-f19326e6d0c2) contains the same collection. Select HAVENLY Local or use the default baseUrl (http://localhost:5000). Run only the Starter Checks folder (Root, Health Check and Unknown route) to verify startup. The other 23 requests document proposed feature contracts and are expected to fail until their owners implement the routes. Update the tests as response contracts are agreed. Use disposable test accounts and listings only; set testEmail, testPassword, accessToken, propertyId, ownedPropertyId and imageUrl locally without sharing secrets. Dashboard summary and image upload are deferred until their routes exist. Keep the JSON export synchronized with the workspace when routes change.

The local test checks the disconnected health response, root route, registered pending endpoints (501), 404 and malformed JSON without Atlas credentials. A real connected health check is still required. Individual account read/write tests remain pending verification.

## API routes

The Express routers are registered. Feature handlers intentionally return HTTP 501 until their owners implement them. The following contract is proposed from the current frontend; confirm it with the team before implementing.

| Method | Path | Owner |
| --- | --- | --- |
| GET | /api/health | Anwar |
| POST | /api/auth/register | Abd Hafez |
| POST | /api/auth/login | Abd Hafez |
| GET, PATCH | /api/users/me | Abd Hafez |
| GET | /api/properties | Ahmed |
| GET | /api/properties/:id | Ahmed |
| GET, POST | /api/favorites | Ali |
| DELETE | /api/favorites/:propertyId | Ali |
| GET, POST, DELETE | /api/compare | Ali |
| DELETE | /api/compare/:propertyId | Ali |
| GET, POST, DELETE | /api/recently-viewed | Ali |
| DELETE | /api/recently-viewed/:propertyId | Ali |
| POST | /api/enquiries | Ali |
| GET, POST | /api/admin/properties | Mohamed Ahmed / Omar |
| GET, PATCH, DELETE | /api/admin/properties/:id | Mohamed Ahmed / Omar |

Property fields: id (string representation of MongoDB _id), title, location, purpose (buy or rent), type, price, bedrooms, bathrooms, area, image, images, description, amenities, agent, featured, status (Published or Draft), owner. Use the existing frontend property types and form limits.

GET /api/properties accepts purpose, type, location, minPrice, maxPrice, bedrooms, bathrooms, sortBy (default, low, high), and featured (true). Public requests only return Published listings. Home can request featured listings through this endpoint. Listing responses use { data: [...] } and detail responses use { data: property }.

Register accepts full_name, email, password, phone and role (member or owner); login accepts email and password. Register and login return { token, user }. Profile returns the public user object. Never return passwords or allow public registration as admin. Protect profile, saved lists and owner/admin routes with authentication. Owners may only manage their own listings; admin access must be authorized on the server.

Saved-list POST requests use { propertyId }. Compare is limited to 3 listings and recently viewed to 10. Enquiry accepts propertyId, fullName, email, phone and message. Never expose other users' saved lists or private enquiries.

Image upload is not implemented. Omar and Mohamed Ahmed must agree on image storage and request format; do not treat browser-local data URLs as a finished upload integration.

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

The shared starter uses index.js to start the server, app.js for Express routes and middleware, and config/db.js for the database connection. The team will implement its own models, controllers and authentication middleware, replacing notImplemented in its assigned router as each endpoint is ready. The routers are already mounted before the 404 handler in app.js. No business feature is implemented by the starter.

No additional dependencies or GitHub Actions are needed for this setup. Do not commit secrets or push directly to main.

Frontend: https://github.com/mhmdwaelanwr/HAVENLY
