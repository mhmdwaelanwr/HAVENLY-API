# HAVENLY API

Node.js backend for the DEPI real estate project, using Express, Mongoose and CommonJS.

## Saved properties (Ali Mokhtar)

This checkout implements all 11 favorites, compare and recently-viewed endpoints in the table below. Authentication uses the team's Auth branch implementation, and saved lists use the team's Property model.

Send a Bearer token from `POST /api/auth/login`. A list GET returns `{ "data": [...] }` with public, published properties in saved order. A successful POST or DELETE returns 204. A malformed propertyId returns 400, an unavailable or draft listing on POST returns 404, and a fourth distinct compare entry returns 409. Posting a view moves that listing to the front of the ten-entry history. Repeating a favorite or compare addition keeps a single entry.

All favorites requests share a quota of 30 per authenticated member per minute on each server process. Excess requests return 429 with Retry-After. Import `postman/SavedProperties.postman_collection.json` for the feature checks. Set baseUrl, accessToken and propertyId locally and use a disposable member with an empty compare list.

For the HTTP integration tests, set `HAVENLY_TEST_URI` to a disposable MongoDB database and run `npm test`. The listing management test creates and drops a separate test database on the same server, so the MongoDB test user needs access to it.

## Setup

Node.js 22 or later. Clone the repository and switch to your assigned branch.

```bash
git clone https://github.com/mhmdwaelanwr/HAVENLY-API.git
cd HAVENLY-API
git switch YOUR_BRANCH
git fetch origin
git merge origin/main
npm ci
npm run setup
```

Edit your local .env with your own Atlas credentials. Get your password privately from the team leader. Do not share or commit .env. Use HavenlyCluster and havenly_dev.

```dotenv
PORT=5000
DB=mongodb+srv://YOUR_USERNAME:URL_ENCODED_PASSWORD@havenlycluster.yk1rzmn.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=havenly_dev
JWT_SECRET=YOUR_LOCAL_SECRET
CLIENT_ORIGIN=http://localhost:5173
```

Replace the placeholders locally; URL-encode special characters in the password. The setup script generates a local JWT secret for a new .env and never overwrites an existing file.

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

Expected HTTP 200 and `{"status":"ok","database":"connected"}`. The root route welcomes the user. The health route returns 503 if the database is unavailable. Import [postman/HAVENLY.postman_collection.json](postman/HAVENLY.postman_collection.json) into Postman. The shared [Postman workspace](https://go.postman.co/workspace/0c53b1a4-d78e-4d90-8d1e-f19326e6d0c2) contains the same collection. Import `postman/HAVENLY.local.postman_environment.json` if you need a local environment template. Select HAVENLY Local or use the default baseUrl (http://localhost:5000). Run Starter Checks for connectivity. Use the Saved Properties collection described above for Ali's endpoints. Set tokens and credentials locally.

## API routes

The table lists the API routes.

| Method | Path | Owner |
| --- | --- | --- |
| GET | /api/health | Anwar |
| POST | /api/auth/register | Anwar |
| POST | /api/auth/login | Anwar |
| GET, PATCH | /api/users/me | Anwar |
| GET | /api/properties | Ahmed |
| GET | /api/properties/:id | Ahmed |
| GET | /api/properties/mine | Signed-in listing owner |
| GET, POST | /api/favorites | Ali |
| DELETE | /api/favorites/:propertyId | Ali |
| GET, POST, DELETE | /api/compare | Ali |
| DELETE | /api/compare/:propertyId | Ali |
| GET, POST, DELETE | /api/recently-viewed | Ali |
| DELETE | /api/recently-viewed/:propertyId | Ali |
| POST | /api/enquiries | Abd Hafez |
| GET | /api/enquiries | Signed-in listing owner |
| GET | /api/enquiries/all | Admin |
| PATCH | /api/enquiries/:id/status | Listing owner or admin |
| GET, POST | /api/admin/properties | Mohamed Ahmed / Omar |
| GET, PATCH, DELETE | /api/admin/properties/:id | Mohamed Ahmed / Omar |
| GET | /api/admin/dashboard | Admin |
| GET | /api/admin/users | Admin |
| GET | /api/admin/users/:id | Admin |
| PATCH | /api/admin/users/:id/status | Admin |

Property fields: id (string representation of MongoDB _id), title, location, purpose (buy or rent), type, price, bedrooms, bathrooms, area, image, images, description, amenities, agent, featured, status (Published or Draft), owner. Use the existing frontend property types and form limits.

GET /api/properties accepts purpose, type, location, minPrice, maxPrice, bedrooms, bathrooms, sortBy (default, low, high), and featured (true or false). Public requests only return Published listings. Property, enquiry and admin user lists accept `page` and `limit` (default 1 and 10, maximum limit 100) and return `{ data, pagination }`. The pagination object has `currentPage`, `limit`, `totalProperties`, `totalPages`, `hasPrevPage` and `hasNextPage`. Detail responses use `{ data: item }`.

Register accepts full_name, email, password, phone and role (member or owner); login accepts email and password. Register and login return { token, user }. Profile returns the public user object. Never return passwords or allow public registration as admin. Protect profile, saved lists and owner/admin routes with authentication. Owners may only manage their own listings; admin access must be authorized on the server.

Saved-list POST requests use { propertyId }. Compare is limited to 3 listings and recently viewed to 10. Enquiry accepts propertyId, fullName, email, phone and message. Never expose other users' saved lists or private enquiries.

Listing creation assigns ownership to the caller. Only that account can edit the listing, attach images or delete it. Admins can view all listings and change another user's status to `active` or `suspended`. A suspended account cannot sign in or make authenticated requests during suspension.

MongoDB allows a single account with the `admin` role. Admin accounts are provisioned separately from public registration.

An enquiry can be `pending`, `read` or `resolved`. MongoDB shares the quota across API instances. It allows five public submissions per IP and 30 authenticated enquiry management requests per account per minute. Excess requests return 429 with `Retry-After`.

## Team

| Member | Branch | Atlas username |
| --- | --- | --- |
| Mohamed Anwar | dev/mohamed-anwar | havenly-anwar |
| Abd Hafez Khaled | dev/abd-hafez-khaled | havenly-abd-hafez-khaled |
| Ahmed Said | dev/ahmed-said | havenly-ahmed-said |
| Ali Mokhtar | dev/ali-mokhtar | havenly-ali-mokhtar |
| Mohamed Ahmed | dev/mohamed-ahmed | havenly-mohamed-ahmed |
| Omar Said | dev/omar-said | havenly-omar-said |

See [TEAM.md](TEAM.md) for the instructor's updated responsibilities.

## Current status

index.js connects to MongoDB before starting Express locally. Do not commit .env or push directly to main.

Frontend: https://github.com/mhmdwaelanwr/HAVENLY

## Image services

Configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in your local .env. Image upload uses Multer memory storage and Cloudinary services. Upload endpoints require security review before public deployment. Never commit credentials.

The listing create and edit endpoints accept JSON for listing fields, or multipart form data with a `property` field containing those fields as JSON and one file in `images`. The API keeps the asset ID returned by Cloudinary. Deleting a listing first hides it, then removes its tracked assets. If cleanup fails, the owner can retry deletion. Earlier images saved as URLs without a recorded asset ID require ownership verification before manual cleanup.
