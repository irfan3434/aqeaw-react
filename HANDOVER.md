# Handover — running and deploying this site

Everything someone needs to pick this up, make a change, and put it live.

## What the site is made of

| Part | Where it lives | Deployed to |
| --- | --- | --- |
| Frontend (Next.js 16, App Router) | repository root | Vercel |
| Backend API (Express, Mongoose) | `server/` | Heroku, app `aq2026` |
| Database + uploaded files (GridFS) | — | MongoDB Atlas |
| User-guide video | — | Cloudflare Stream |
| Source of both halves | `github.com/irfan3434/aqeaw-react` | — |

The two halves deploy **separately and in either order**, with one rule: if a
change needs both, put the backend up first, so the frontend never calls an
endpoint that is not there yet.

## Access to grant

Each of these is a different account, granted in a different place. Send
invitations to the person's own email — never share a password.

| System | Where to add them | Level | Needed for |
| --- | --- | --- | --- |
| GitHub | repo → Settings → Collaborators → Add people | **Write** | everything below starts here |
| Heroku | dashboard → `aq2026` → Access → Add member | **Collaborator** (free) | deploying the API, reading its config and logs |
| MongoDB Atlas | Project → Access Manager → Invite to Project | **Project Data Access Read/Write** | reading and fixing live data |
| Vercel | project → Settings → Members | Member | *usually not needed* — see below |
| Cloudflare | account → Members → Invite | Member | only if the guide video changes |

**Vercel is probably not needed.** If the project is linked to the GitHub repo
— the normal setup, confirm it under Vercel → Project → Settings → Git — then
every push to `main` deploys the frontend on its own. Your associate ships
frontend changes with `git push`, with no Vercel account at all. They only need
Vercel access to change environment variables, touch the domain, or roll a
deploy back. Check the plan before promising this: Vercel's free Hobby
tier has no members, so adding one means moving the project to a paid Team.

Inside the app itself, give them **their own dashboard account** rather than
your login: sign in, open `/admin/users` (superadmin only) and create one.

## Setting up on their machine

```bash
git clone https://github.com/irfan3434/aqeaw-react.git
cd aqeaw-react
npm install
```

Node 20 or newer. Two env files, neither of which is in the repo:

**`.env.local`** in the root, for the frontend:

```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

That is the local value. The live value is set in Vercel's own environment
settings, not in any file.

**`server/.env`** for the API. Copy the template and fill it in:

```bash
cd server && npm install && cp .env.example .env
```

Every variable is documented in `server/.env.example`. The live values can be
read straight from Heroku once they have access, so **nothing secret needs to
be sent over email or WhatsApp**:

```bash
heroku config -a aq2026
```

### Do not develop against the live database

Point `MONGODB_URI` at their own free Atlas cluster or a local `mongod`, and
leave `SMTP_HOST`, `SMTP_USER` and `SMTP_PASS` **empty** so no mail goes out
while testing. The variable is `MONGODB_URI` — code that reads `MONGO_URI`
silently falls back to whatever is in `server/.env`, which is how test rows end
up in the live collection.

Run the two halves in separate terminals:

```bash
npm run dev            # frontend on http://localhost:3000
cd server && npm run dev   # API on http://localhost:5000
```

## Deploying

**Frontend** — push, and Vercel builds it:

```bash
git push origin main
```

Check the build finished in the Vercel dashboard before telling anyone it is live.

**Backend** — the API is a subdirectory of this repo, so it goes up as a
subtree. Add the Heroku remote once:

```bash
heroku git:remote -a aq2026
```

then for each deploy:

```bash
git subtree push --prefix server heroku main
```

Changes under `server/` do nothing on the live site until this command runs.
To confirm the deploy landed, open `/health` on the API, which answers
`{ "ok": true }` when it is up. Its address is whatever Vercel's
`NEXT_PUBLIC_API_URL` is set to, and `heroku apps:info -a aq2026` prints it as
the Web URL.

## Before pushing anything

```bash
npx tsc --noEmit    # type errors
npm run build       # the build Vercel will run
```

Both must be clean. The build is what Vercel runs, so if it fails locally it
will fail there.

## Things that break other people

- **`ADMIN_SECRET`** signs dashboard sessions. Changing it on Heroku signs
  everyone out immediately, judges included.
- **`CORS_ORIGINS`** must list the live site exactly — scheme and host, no
  trailing slash. Get it wrong and every form on the site stops working while
  the pages still load.
- **`ALLOW_LAN_ORIGINS`** is for local work only. It must never be set on Heroku.
- Dashboard roles are `superadmin`, `admin` and `judge`, explained in
  `server/README.md`. Judges see candidates anonymised; do not hand a judge an
  admin account to "make it easier".

## When you are back

Remove the access you no longer want to leave open: GitHub collaborator,
Heroku member, Atlas project member. Rotate `ADMIN_SECRET` only if you want
every session invalidated, and remember it logs everyone out when you do.
