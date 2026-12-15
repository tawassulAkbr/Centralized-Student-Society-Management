# SocioSphere

A campus society portal with a Node.js 24 HTTP server, SQLite, and a responsive browser client. Start the standalone build without any package installation. The database is created automatically. The code and the video use the same application. The video uses temporary accounts.

## Try the recorded workflow

With Node.js 24 or later, run `npm run demo` in this directory. Open [http://localhost:4100](http://localhost:4100). The terminal shows the three sign-in addresses and a random password for that run. Start with the society head, propose an event for a future date, sign out and approve it as admin. Then sign in as the student to register. Return to the head account to view Attendees. The server discards demo data when stopped. No .env file is needed.

## Run on Windows, macOS or Linux

Open a terminal in this folder. Use Node.js 24 or later.

```sh
node --version
npm test
npm start
```

Open [http://localhost:4000](http://localhost:4000). Use that exact origin, or update PUBLIC_URL to match your host and port. The server binds to loopback by default. Use Ctrl+C to stop it.

### Set up an administrator

Copy .env.example to .env. In PowerShell, run the following command once.

```powershell
Copy-Item .env.example .env
```

Set ADMIN_EMAIL and ADMIN_PASSWORD to a new email and a unique, strong password in .env. Never reuse the old admin password or commit the file. Start the app, verify admin sign-in, then clear both variables and restart. The account remains in the database. Startup never promotes an existing student or changes an existing password.

### Exercise the workflow

1. Register a society head with the society name, category and purpose. Pending applicants can check their inbox.
2. Sign in as the admin in a separate browser profile. Approve the society from Overview.
3. Refresh the head account and propose a future event. Approve the proposal as admin.
4. Sign up as a student. Join the society and register for the event. Leave the team name empty for an individual registration. Enter one to create a team.
5. Open My teams. The owner can share or rotate the private code. Joining an event team also registers that student. The chat shows the latest 100 messages. The head can check Attendees and Analytics.
6. Send anonymous feedback or a named report from a society card. Reports are admin-only. Admins can send warnings to approved heads and resolve the resulting conversations.

## React entry and production build

The Node server serves the standalone client from web/ by default. To build the React version with the original public landing page and intro, run the following commands in the project root.

```sh
npm ci
npm run build
npm start
```

The server serves dist/ when a build exists. Rebuild after changing the frontend. The React router serves the original landing page at / and /home, the intro at /intro and the API-backed workspace on the other routes. The demo always serves the standalone client with a temporary database.

See [original project notes](docs/Original-README.md) for the university project and contributor credits. The setup instructions there describe the earlier version.

## Data and deployment

- Keep data/societies.sqlite and its SQLite sidecar files on a persistent volume. Stop the server for a file-level backup or use SQLite online backup. Store backups separately and test restores.
- This application starts with a fresh database. This branch changes the application code only. Existing hosted accounts and data need a separate export and reconciliation plan.
- For Google sign-in, set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET and register the exact PUBLIC_URL plus /api/google/callback. The first login creates a student. Existing password accounts are never silently linked.
- To send password reset mail, set RESEND_API_KEY and MAIL_FROM using a verified sender. Without configuration, recovery is visibly disabled. Live delivery and Google login require a provider account and network access.
- The current setup targets local use and modest, single-instance deployments. Before public deployment, configure HTTPS and PUBLIC_URL, trusted proxy and rate limits, controlled backups, verified email enrollment and administrator recovery. Check identity and affiliation before approving a head. Date cutoffs use Pakistan time.
- Shared pages poll for changes every 15 seconds and chat every 2.5 seconds. Open forms keep drafts and can show a refresh notice. The API returns a role-filtered snapshot. Large installations should paginate it and use shared throttling.
- See AUDIT.md for evidence and changes. The manual workflow and automatic tests are a starting point for release review, not a guarantee that every bug is resolved.

## Automated checks

Run npm test for the isolated Node test suite. For the standalone browser test, install Python Playwright and Chromium in a test environment, then run python test/browser.py from this folder. If necessary set CHROMIUM_PATH to your browser executable. Tests create disposable accounts and do not reuse the live database. Google and reset mail tests use test doubles.
