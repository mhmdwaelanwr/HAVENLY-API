# HAVENLY API

Backend starter for the DEPI project. Source files are intentionally empty so that each member can implement and understand their own work using the course lectures.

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

The folder structure, dependencies, configuration templates and MongoDB Atlas accounts remain in place. The previous starter implementation and automated test code were removed intentionally. Express, database connection and all feature routes must be implemented by their owners using the course material. The application does not currently start an HTTP server, and no endpoint is currently verified against this empty starter. Previously successful tests apply to the earlier implementation only.

The Postman collection is a reference for proposed requests, not proof of implementation. Update and test requests after implementing the matching endpoints.

Frontend: https://github.com/mhmdwaelanwr/HAVENLY
