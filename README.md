# HAVENLY API

Backend for HAVENLY, built with Node.js, Express and MongoDB.

## Getting started

Use Node.js 22 or later. Work on your own branch. For example, Ali would run:

```bash
cd ~/HAVENLY-API
git switch dev/ali-mokhtar
npm ci
```

Replace the branch name with yours from the table below. Run `npm ci` when setting
up a fresh clone or after the lockfile changes.

## Set up your .env file

Run this from the project folder:

```bash
[ -f .env ] || cp .env.example .env
nano .env
```

This creates `.env` if it does not already exist, then opens it for editing.
You can use `code .env` instead if you prefer VS Code.

Fill in your own database account details:

```dotenv
PORT=5000
DB=mongodb+srv://<your-atlas-username>:<url-encoded-password>@havenlycluster.yk1rzmn.mongodb.net/havenly_dev?retryWrites=true&w=majority&authSource=admin
MONGODB_DB=havenly_dev
JWT_SECRET=
CLIENT_ORIGIN=http://localhost:5173
```

Replace both placeholders in `DB`, including the angle brackets. Use the database
password shared with you privately. It is not your GitHub password or the password
you use to sign in to the Atlas website. Special characters in the database
password must be URL-encoded, for example `@` becomes `%40` and `#` becomes `%23`.
Do not use an online encoder for a real password.

Keep any other settings you already have. If your file also defines `MONGODB_URI`,
update it to match `DB` so you do not leave an old connection string behind.

To save in nano, press Ctrl+O, Enter, then Ctrl+X.

Generate your own JWT secret with the command below. It writes the secret straight
to `.env` and leaves an existing non-empty secret alone:

```bash
node <<'NODE'
const fs = require('node:fs');
const crypto = require('node:crypto');
const source = fs.readFileSync('.env', 'utf8');
if (!require('dotenv').parse(source).JWT_SECRET) {
  const lines = source.split(/\r?\n/).filter(line => !/^\s*(?:export\s+)?JWT_SECRET\s*=/.test(line));
  lines.push('JWT_SECRET=' + crypto.randomBytes(48).toString('hex'));
  fs.writeFileSync('.env', lines.join('\n') + '\n');
}
fs.chmodSync('.env', 0o600);
NODE
```

Do not share your `.env` file or commit it. `.env.example` is the shared template
and must stay free of real passwords and secrets.

Check that Git ignores your file:

```bash
git check-ignore .env
```

It should print `.env`.

## Team accounts

| Member | Git branch | Atlas username |
| --- | --- | --- |
| Mohamed Anwar | `dev/mohamed-anwar` | `havenly-anwar` |
| Abd Hafez Khaled | `dev/abd-hafez-khaled` | `havenly-abd-hafez-khaled` |
| Ahmed Said | `dev/ahmed-said` | `havenly-ahmed-said` |
| Ali Mokhtar | `dev/ali-mokhtar` | `havenly-ali-mokhtar` |
| Mohamed Ahmed | `dev/mohamed-ahmed` | `havenly-mohamed-ahmed` |
| Omar Said | `dev/omar-said` | `havenly-omar-said` |

Each account has read/write access to `havenly_dev` on `HavenlyCluster` only.
Use your own account. The old accounts without the `havenly-` prefix were deleted.

## Run the backend

```bash
npm test
npm start
```

Keep that terminal open. To restart automatically when files change, use
`npm run dev` instead of `npm start`.

Open another terminal and check the server:

```bash
curl -i http://localhost:5000/api/health
```

Expected result: HTTP 200 with:

```json
{"status":"ok","database":"connected"}
```

If you changed `PORT`, use that port in the URL. Restart the backend after editing
`.env`; a running process will not reload the file automatically.

If authentication fails, check your database username and password. If the port
is already in use, check whether you already have the backend running. Do not
post passwords or full connection strings in the group when asking for help.

## What the .env settings do

| Setting | Purpose |
| --- | --- |
| `PORT` | The local port Express listens on. |
| `DB` | The private MongoDB connection string for your account. |
| `MONGODB_DB` | The database the backend uses: `havenly_dev`. |
| `JWT_SECRET` | A private signing key for the team's authentication implementation. |
| `CLIENT_ORIGIN` | The frontend origin allowed by the backend's CORS settings. |

The app loads these values through `dotenv` when it starts. Keep configuration
outside the source code so each person can run the same code with their own
credentials and local settings.

## Current status

Verified on 28 November 2026:

- `HavenlyCluster` is on the free plan. The existing network access list is unchanged.
- All six database accounts passed authentication, ping, insert, read, delete and cleanup checks on the coordinator's laptop.
- The coordinator's backend returned HTTP 200 from `/api/health` using `havenly-anwar`.
- `npm test` passed: 1 test, 0 failures. This checks the scaffold, not all project features.
- Postman testing is postponed.

The app currently exposes the database health endpoint. Team feature routes are
not connected in `app.js` yet. Authentication, properties, dashboard and the
other assigned features still need to be completed by their owners. See `TEAM.md`
for responsibilities; its older Atlas-pending note predates the checks above.

The separate handoff helper can check a member's account with
`python3 /path/to/havenly-setup.py --user THEIR_USERNAME --repo /path/to/HAVENLY-API`.
That mode tests credentials and read/write access; it does not configure `.env`.

`npm run test:integration` requires a separate `havenly_ci` database. Do not run
it against `havenly_dev` or expand the team's Atlas permissions to make it pass.

Frontend: https://github.com/mhmdwaelanwr/HAVENLY
