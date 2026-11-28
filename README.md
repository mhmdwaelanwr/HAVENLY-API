# HAVENLY-API

DEPI backend using Node.js 22+, Express and MongoDB. The current app provides a
database-aware health endpoint. Team authentication, property, dashboard and
other feature routes are not connected in `app.js` yet; their completion is pending.

## Local setup

Use your assigned `dev/...` branch. Dependencies are already installed on the
coordinator's laptop; a fresh clone needs `npm ci`.

### أوامر عمل `.env` لكل عضو

افتح Terminal داخل فولدر `HAVENLY-API` وعلى فرعك. لو أول مرة تشغّل النسخة،
شغّل `npm ci` لتثبيت المكتبات الموجودة في `package-lock.json`.

| العضو | الفرع | حساب Atlas |
| --- | --- | --- |
| محمد أنور | `dev/mohamed-anwar` | `havenly-anwar` |
| عبد الحافظ | `dev/abd-hafez-khaled` | `havenly-abd-hafez-khaled` |
| أحمد سعيد | `dev/ahmed-said` | `havenly-ahmed-said` |
| علي مختار | `dev/ali-mokhtar` | `havenly-ali-mokhtar` |
| محمد أحمد | `dev/mohamed-ahmed` | `havenly-mohamed-ahmed` |
| عمر سعيد | `dev/omar-said` | `havenly-omar-said` |

انسخ البلوك كامل في Bash أو Zsh أو Git Bash. هيختار حسابك من اسم الفرع،
ويطلب كلمة مرور Atlas بإدخال مخفي. استخدم كلمة مرور الحساب الجديد اللي وصلتك
بشكل خاص. البلوك بيحافظ على إعداداتك، وبيولّد `JWT_SECRET` محليًا لو ناقص.
كلمة مرور GitHub أو كلمة مرور الدخول لموقع Atlas مختلفة عن كلمة مرور حساب قاعدة البيانات.

```bash
bash <<'BASH'
set -e
git check-ignore -q .env || { echo '.env must be ignored by Git'; exit 1; }
if git ls-files --error-unmatch .env >/dev/null 2>&1; then
  echo '.env is tracked: stop and ask the coordinator'; exit 1
fi
branch=$(git branch --show-current)
case "$branch" in
  dev/mohamed-anwar) HAVENLY_DB_USER=havenly-anwar ;;
  dev/abd-hafez-khaled|dev/ahmed-said|dev/ali-mokhtar|dev/mohamed-ahmed|dev/omar-said)
    HAVENLY_DB_USER="havenly-${branch#dev/}" ;;
  *) echo 'Switch to your assigned dev/... branch first'; exit 1 ;;
esac
IFS= read -r -s -p "Atlas password for $HAVENLY_DB_USER: " HAVENLY_DB_PASSWORD </dev/tty
printf '\n'
test -n "$HAVENLY_DB_PASSWORD" || { echo 'Empty password: nothing changed'; exit 1; }
export HAVENLY_DB_USER HAVENLY_DB_PASSWORD
trap 'unset HAVENLY_DB_PASSWORD HAVENLY_DB_USER' EXIT
node <<'NODE'
const fs = require('node:fs');
const crypto = require('node:crypto');
const dotenv = require('dotenv');
if (fs.existsSync('.env') && fs.lstatSync('.env').isSymbolicLink()) {
  throw new Error('Use a regular .env file');
}
const source = fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8')
  : fs.existsSync('.env.example') ? fs.readFileSync('.env.example', 'utf8') : '';
const env = dotenv.parse(source);
const uri = 'mongodb+srv://' + encodeURIComponent(process.env.HAVENLY_DB_USER)
  + ':' + encodeURIComponent(process.env.HAVENLY_DB_PASSWORD)
  + '@havenlycluster.yk1rzmn.mongodb.net/havenly_dev?retryWrites=true&w=majority&authSource=admin';
const updates = { DB: uri, MONGODB_DB: 'havenly_dev' };
if (Object.hasOwn(env, 'MONGODB_URI')) updates.MONGODB_URI = uri;
if (!env.JWT_SECRET) updates.JWT_SECRET = crypto.randomBytes(48).toString('hex');
if (!env.PORT) updates.PORT = '5000';
if (!env.CLIENT_ORIGIN) updates.CLIENT_ORIGIN = 'http://localhost:5173';
const seen = new Set();
const lines = source.split(/\r?\n/).filter((line, i, all) => line || i < all.length - 1)
  .flatMap(line => {
    const key = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/)?.[1];
    if (!Object.hasOwn(updates, key)) return [line];
    if (seen.has(key)) return [];
    seen.add(key);
    return [key + '=' + JSON.stringify(updates[key])];
  });
for (const [key, value] of Object.entries(updates)) {
  if (!seen.has(key)) lines.push(key + '=' + JSON.stringify(value));
}
const temporary = '.env.setup-' + crypto.randomUUID();
try {
  fs.writeFileSync(temporary, lines.join(source.includes('\r\n') ? '\r\n' : '\n') + '\n',
    { mode: 0o600, flag: 'wx' });
  fs.renameSync(temporary, '.env');
} finally {
  if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
}
console.log('.env saved privately for ' + process.env.HAVENLY_DB_USER + '. No credentials printed.');
NODE
BASH
```

بعدها شغّل:

```bash
git check-ignore .env
npm test
npm start
```

سيب السيرفر شغال وافتح Terminal تاني:

```bash
curl -i http://localhost:5000/api/health
```

لو غيّرت `PORT` استخدم نفس الرقم في الرابط. المطلوب HTTP 200 والرد
`{"status":"ok","database":"connected"}`. لو ظهر خطأ مصادقة، راجع كلمة مرور
حسابك في Atlas؛ متبعتهاش في الجروب أو ترفع `.env` على GitHub.

الأوامر دي بتعمل الإعداد المحلي فقط؛ نجاح Health هو اللي يؤكد الاتصال.
اختبار الكتابة والقراءة والحذف متاح في سكربت التسليم المنفصل.

### Setup reference

1. Create `.env` from `.env.example` only if `.env` does not already exist.
2. Set `DB` privately to your own Atlas connection string, using your new
   `havenly-...` account. Use database `havenly_dev` and authentication source
   `admin`; percent-encode the username and password in a URI.
3. Set `MONGODB_DB=havenly_dev`, keep your existing `PORT` (default `5000`) and
   `CLIENT_ORIGIN`, and generate a private random `JWT_SECRET` if it is missing.
   Do not copy another member's JWT secret.
4. Run `npm test`, then `npm start`. Keep the server running.
5. Request `GET http://localhost:5000/api/health`, using the configured port.
   A successful live database check returns HTTP 200 with
   `{"status":"ok","database":"connected"}`. An unavailable database returns 503
   if Express is running; startup can fail before listening when MongoDB cannot connect.

The separately supplied `havenly-setup.py` asks for passwords with hidden input,
checks each supplied account with ping/insert/read/delete and verifies cleanup.
In coordinator mode it configures `.env` only after `havenly-anwar` passes,
preserves other settings, and starts Express if the port is free. It installs
nothing. Keep it outside this repository. Run it with `python3 /path/to/havenly-setup.py`.
Members can run it with `--user THEIR_USERNAME --repo /path/to/HAVENLY-API` for a
credential check only; this mode does not configure `.env` or start Express.

`.env` is ignored by Git. Never commit credentials, private keys, authenticated
connection strings, or handoff archives. Receive account passwords privately.
Deleted legacy accounts and their old encrypted handoff files must not be used.

## Verified status — 28 November 2026

- Local branch: `dev/mohamed-anwar`; working tree was clean before this README edit.
- `npm test`: 1 passed, 0 failed. This tests the scaffold, not live Atlas credentials.
- Atlas `HavenlyCluster`: FREE, IDLE. Network access remains `0.0.0.0/0` unchanged.
- Six new accounts exist with `readWrite` on `havenly_dev`, scoped to `HavenlyCluster`.
  All six accounts passed authentication, ping, insert, read, delete and cleanup.
  Anwar and Omar have saved test IDs; the other four successful results were
  recovered from the user's terminal transcript after an interrupted run.
- The coordinator's `.env` uses `havenly-anwar`; the private JWT secret is configured.
  Express is running on port 5000. The helper recorded HTTP 200 with
  `{"status":"ok","database":"connected"}`; a separate local request confirmed it.
- Mohamed Ahmed (`MOHAMED-BON`) and Omar (`omarrsaidd18`) have GitHub Write access.
  Ali (`3lymokh`), Ahmed (`AhmedElsayedoscar`) and Abd Hafez (`ABDOelmasry6677`)
  have unexpired pending invitations granting Write; they must accept them.
- Postman execution is postponed; no passing Postman result is claimed.

`npm run test:integration` requires the separate `havenly_ci` database. Team
accounts are limited to `havenly_dev`; do not expand permissions or run that
integration command against the development database.

Responsibilities are listed in `TEAM.md`; its older Atlas-pending note predates
the account verification above. Each member owns their assigned features.

Frontend: https://github.com/mhmdwaelanwr/HAVENLY
