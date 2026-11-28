# HAVENLY API

Backend starter for the DEPI project. The starter contains only the Express server and MongoDB connection. Feature source files are intentionally empty so that each member can implement and understand their own work using the course lectures.

## Setup

Node.js 22 or later. Clone the repository and switch to your assigned branch.

```bash
git clone https://github.com/mhmdwaelanwr/HAVENLY-API.git
cd HAVENLY-API
git switch YOUR_BRANCH
npm ci
cp -n .env.example .env
```

Edit your local .env using your own MongoDB credentials. Do not share or commit .env. MongoDB Atlas was already provisioned; use HavenlyCluster and havenly_dev. Credentials were shared privately. See .env.example for the setting names.

## Run

```bash
npm run dev
```

Expected startup messages: `DB Connected` and `Server running on port 5000`. Set PORT, DB and MONGODB_DB in your local .env first. No HTTP routes are implemented yet.

## Team

| Member | Branch | Atlas username |
| --- | --- | --- |
| Mohamed Anwar | dev/mohamed-anwar | havenly-anwar |
| Abd Hafez Khaled | dev/abd-hafez-khaled | havenly-abd-hafez-khaled |
| Ahmed Said | dev/ahmed-said | havenly-ahmed-said |
| Ali Mokhtar | dev/ali-mokhtar | havenly-ali-mokhtar |
| Mohamed Ahmed | dev/mohamed-ahmed | havenly-mohamed-ahmed |
| Omar Said | dev/omar-said | havenly-omar-said |

See TEAM.md for the proposed responsibilities, pending instructor approval.

## Current status

The folder structure, dependencies, configuration templates and MongoDB Atlas accounts remain in place. The previous expanded implementation and automated tests were removed. The minimal server and database connection are in index.js and config/db.js. The current connection and startup still need to be tested locally. No feature route, including /api/health, is implemented. Previously successful tests apply to the earlier implementation only.

The Postman collection is a reference for proposed requests, not proof of implementation. Update and test requests after implementing the matching endpoints.

Frontend: https://github.com/mhmdwaelanwr/HAVENLY
