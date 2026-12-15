# SocioSphere · Source review

I reviewed the public main branch of [Centralized-Student-Society-Management](https://github.com/tawassulAkbr/Centralized-Student-Society-Management/tree/fe4e3d51a0ef987073ea2177f03a11c73d34b4ba) through GitHub. This is a source review of the original and a tested replacement for the application flows. I did not run the old build or touch any deployed services.

| Original location | Observed issue | Replacement behavior |
| --- | --- | --- |
| src/Login.jsx, admin sign-in | Client code contains a static administrator credential. Treat the value as compromised. Rotate it wherever it is still used. Removing it from the next revision cannot erase older commits. | An operator provisions a new admin on the server. Passwords are salted and hashed using scrypt. |
| src/App.jsx 48–49, src/components/protectedRoute.jsx 3 | The import casing differs from AuthContext.jsx and protectedRoute.jsx. This can break builds on case-sensitive file systems. | The replacement does not import those files. The optional React entry uses exact case. |
| src/App.jsx 99, src/components/protectedRoute.jsx 10–21 | Management views lack a consistent guard. The component accepts local storage as evidence of a login. | The API derives identity from an expiring, revocable session. Write operations check roles and ownership again. |
| src/Signup.jsx 182, src/pages/EventProposal.jsx 40 | The head is stored under presidentId while several pages query headId. | A unique society-to-head relationship is authoritative. |
| src/pages/EventProposal.jsx 91, src/pages/AdminDashboard.jsx 91 | Submitted and queried status strings differ. | A single pending state feeds the review queue. Admin decisions are transactional. |
| src/pages/Events.jsx 95 | Registration and counter updates are separate. A second submission can increase the count again. Team creation also changes the global role. | A student can register once per event. Counts come from rows. Event team membership does not grant management rights. |
| src/pages/CommunitiesPage.jsx and MySocieties.jsx | Separate writes maintain counts, and the membership view uses example societies. | Join and leave are idempotent. Favorites and joined societies persist. |
| src/pages/TeamAnalytics.jsx 94, Reports.jsx, TeamDetails.jsx | Sample percentages, people and scores appear as real data. | Analytics use actual records. Teams and participants come from the database. |
| src/ResetPassword.jsx 11 | The reset page requests another email instead of setting a password. | Reset tokens expire after 20 minutes. A successful reset consumes the token and revokes all sessions. |
| src/components/HeadSidebar.jsx, src/pages/HeadDashboard.jsx | Some navigation targets differ from the registered route names. | The workspace includes aliases for /teams, /teamanalytics and other previous paths. |
| src/pages/SocietyFeedback.jsx, FeedbackModal.jsx | Audience restrictions depend on the original client queries and any separately deployed rules. | The server stores anonymous feedback without an author ID. Only admins receive named reports. |

## Scope and limitations

The result uses a new client for the signed-in flows. It changes layout, replaces shared team signup with private invitation codes, and uses polling for updates. Event totals are calculated from registrations. They do not establish physical attendance. The optional React migration retains the public landing and intro components. It replaces the coupled application pages instead of preserving their exact markup.

The recorded browser run used the standalone version and test data. No old users, passwords, files, Firestore collections or provider settings were imported. Old Firebase rules, production hosting, real email delivery and real OAuth credentials were outside the test environment. Do not shut down an existing project until you have exported, mapped, reconciled and backed up any data you need.

## Verification

- All 11 Node integration tests passed against isolated SQLite databases, including rejection of role changes, duplicate registrations, cross-society access checks, password reset, and a server restart.
- Chromium passed the end-to-end head, admin and student workflow plus layout checks on eight student views at 390 × 844.
- The demo bootstrap completed with a temporary database. The standalone server requires Node.js 24 or later.
- A Vite production build and Chromium smoke test passed for the optional React integration using a small fixture project with substitute public screens. The actual GitHub checkout was not downloaded or built. The optional integration remains to be verified against that checkout.
- The MP4 is a captioned screen recording of the standalone application with temporary test data. The timestamps in the demo are examples.
