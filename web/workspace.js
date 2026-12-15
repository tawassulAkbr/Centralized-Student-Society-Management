const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const brand =
  '<a href="/" class="brand"><img src="/icon.svg" alt="" width="38" height="38">SocioSphere</a>';
const input = (
  name,
  label,
  type = "text",
  value = "",
  required = true,
  attrs = "",
) =>
  `<label>${esc(label)}<input name="${name}" type="${type}" value="${esc(value)}" ${required ? "required" : ""} ${type === "password" ? 'minlength="10" maxlength="128"' : ""} ${attrs}></label>`;
const area = (name, label, max = 3000) =>
  `<label>${label}<textarea name="${name}" maxlength="${max}" rows="3" required></textarea></label>`;
const select = (name, label, options, selected) =>
  `<label>${label}<select name="${name}">${Object.entries(options)
    .map(
      ([k, v]) =>
        `<option value="${esc(k)}" ${k === selected ? "selected" : ""}>${esc(v)}</option>`,
    )
    .join("")}</select></label>`;
const form = (op, fields, submit, id = "") =>
  `<form data-op="${op}" data-id="${id}">${fields}<button>${submit}</button></form>`;
const action = (op, id, label, extra = "", type = "soft") =>
  `<button type="button" class="${type}" data-op="${op}" data-id="${id}" data-extra="${esc(extra)}">${label}</button>`;
const badge = (s) => `<span class="badge ${esc(s)}">${esc(s)}</span>`;
const date = (n) =>
  new Date(n).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
const card = (title, content, kicker = "") =>
  `<article>${kicker ? `<small>${kicker}</small>` : ""}<h3>${esc(title)}</h3>${content}</article>`;
const items = (xs, f, empty = "Nothing here yet.") =>
  xs.length ? xs.map(f).join("") : `<p class="empty">${esc(empty)}</p>`;
const links = (list, path) =>
  list
    .map(
      ([url, label]) =>
        `<a href="/${url}" ${url === path ? 'aria-current="page"' : ""}>${esc(label)}</a>`,
    )
    .join("");
const line = (t) => `<p>${esc(t)}</p>`;
async function api(path, body) {
  const r = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const data = await r.json();
  if (!r.ok) throw Object.assign(new Error(data.error), { status: r.status });
  return data;
}
function welcome() {
  return `<main class="public"><header>${brand}<a href="/login" class="button soft">Sign in ↗</a></header>
    <section class="hero"><div><small>UNITED SOCIETY HUB</small><h1>Find your<br><em>campus circle.</em></h1>
    <p>Discover student societies, plan events and build a team across universities.</p>
    <div class="row"><a class="button" href="/signup">Create account &nbsp; →</a><a href="/login">Sign in</a></div></div>
    <div class="orbit" aria-hidden="true"><i></i><i></i><i></i><b>✳</b><span>01 &nbsp; Societies</span><span>02 &nbsp; Events</span><span>03 &nbsp; Teams</span></div></section>
    <footer>SocioSphere &nbsp; / &nbsp; Student communities</footer></main>`;
}
function authView(path, session) {
  const signup = path === "signup",
    forgot = path === "forgot-password",
    reset = path === "reset-password";
  const title = signup
    ? "Create your account"
    : forgot
      ? "Recover your account"
      : reset
        ? "Choose a new password"
        : "Welcome back";
  const fields =
    (signup
      ? select("role", "Account type", {
          student: "Student",
          head: "Society head",
          team: "Team captain",
        }) + input("name", "Full name")
      : "") +
    (reset ? "" : input("email", "Email", "email")) +
    (forgot
      ? ""
      : input("password", "Password (10 or more characters)", "password")) +
    (signup || reset ? input("confirm", "Repeat password", "password") : "") +
    (signup ? '<div id="additional"></div>' : "");
  return `<main class="auth">${brand}<article><h2>${title}</h2>
    ${location.search === "?existing=1" ? line("This email already has a password account. Sign in with that password.") : ""}
    ${
      forgot && !session.recovery
        ? line(
            "Password recovery needs email delivery configured on the server.",
          )
        : form(
            forgot ? "forgot" : reset ? "reset" : path,
            fields,
            signup
              ? "Create account"
              : forgot
                ? "Send reset link"
                : reset
                  ? "Save password"
                  : "Sign in",
          )
    }
    ${session.google && !forgot && !reset ? '<a href="/api/google" class="button soft">Continue with Google as a student</a>' : ""}
    <div class="row">${path === "login" ? '<a href="/forgot-password">Forgot password?</a><a href="/signup">Create account</a>' : '<a href="/login">Back to sign in</a>'}</div>
    </article></main>`;
}
function additional(role) {
  if (role === "team")
    return (
      input("teamName", "Team name") +
      line("Share your private invite code with teammates after signup.")
    );
  if (role !== "head") return "";
  return (
    input("societyName", "Society name") +
    input("category", "Category") +
    area("description", "Society purpose", 2000) +
    input("mentor", "Mentor name", "text", "", false) +
    input("mentorEmail", "Mentor email", "email", "", false) +
    input(
      "expected",
      "Expected members",
      "number",
      "",
      false,
      'min="0" max="100000"',
    )
  );
}
const aliases = {
  "student-dashboard": "dashboard",
  "admin-dashboard": "dashboard",
  "head-dashboard": "dashboard",
  "admin-intro": "dashboard",
  teamanalytics: "reports",
  "team-analytics": "reports",
  teams: "team-details",
  "event-manager": "events",
  "announcement-manager": "announcements",
  "society-feedback": "feedback",
  "admin-feedback": "feedback",
  "society-notifications": "inbox",
};
function workspace(d, path) {
  const {
    me,
    societies,
    announcements,
    teams,
    people,
    events,
    members,
    attendees,
    threads,
    replies,
    tasks,
    reports,
    users,
  } = d;
  const head = !!me.sid,
    admin = me.role === "admin",
    student = me.role === "student",
    manage = head || admin;
  const mine = societies.find((s) => s.id === me.sid);
  const ownEvents = events.filter((e) => admin || e.sid === me.sid);
  const nav = [
    ["dashboard", "Overview"],
    ["communities", "Societies"],
    ...(student ? [["my-societies", "My societies"]] : []),
    ["events", "Events"],
    ["announcements", "Announcements"],
    ...(student
      ? [
          ["team-details", "My teams"],
          ["team-chat", "Team chat"],
        ]
      : []),
    ...(head
      ? [
          ["event-proposal", "Propose event"],
          ["team-management", "Members"],
        ]
      : []),
    ...(manage
      ? [
          ["event-attendees", "Attendees"],
          ["reports", "Analytics"],
          ["feedback", admin ? "Reports & feedback" : "Feedback"],
        ]
      : []),
    ...(!student
      ? [
          [
            "inbox",
            "Inbox" + (!admin && threads.some((t) => t.unread) ? " •" : ""),
          ],
        ]
      : []),
    ...(admin ? [["users", "Users"]] : []),
    ["settings", "Settings"],
  ];
  const title = nav.find(([k]) => k === path)?.[1];
  const buttons = (kind, id) =>
    `<div class="row">${action(kind + "-decision", id, "Approve", "approved", "primary")}${action(kind + "-decision", id, "Reject", "rejected", "danger")}</div>`;
  const societyView = (s) =>
    card(
      s.name,
      `${line(s.description)}<p>${esc(s.presidentName)} · ${s.members} members</p>
    ${admin ? line([s.presidentEmail, s.mentor, s.mentorEmail, s.expected ? "Expected members " + s.expected : ""].filter(Boolean).join(" · ")) : ""}
    ${admin && s.status === "pending" ? buttons("society", s.id) : ""}
    ${admin && s.status === "approved" ? `<details><summary>Send warning</summary>${form("warning", area("body", "Message"), "Send", s.id)}</details>` : ""}
    ${
      student
        ? `<div class="row">${action("membership", s.id, s.joined ? "Leave" : "Join society", !s.joined, s.joined ? "soft" : "primary")}
      ${action("favorite", s.id, s.favorite ? "★ Saved" : "☆ Save", !s.favorite)}</div>
      ${s.duty ? line("Your team · " + s.duty) : ""}
      <details><summary>Feedback or report</summary>${form("feedback", select("kind", "Send as", { feedback: "Anonymous feedback to society and admin", report: "Named report to admin only" }) + area("body", "Message"), "Submit", s.id)}</details>`
        : ""
    }`,
      esc(s.category) + " " + badge(s.status),
    );
  const eventView = (e) =>
    card(
      e.title,
      `${line(e.description)}<p>${esc(e.location)} · ${e.attendees} registered</p>
    ${admin && e.status === "pending" ? buttons("event", e.id) : ""}
    ${(admin || e.sid === me.sid) && (e.status === "approved" || (head && e.status === "pending")) ? action("cancel-event", e.id, "Cancel event", "", "danger") : ""}
    ${student ? (e.registered ? badge("registered") : e.date < d.today ? badge("past") : `<details><summary>Register</summary>${form("register", input("teamName", "New team name (optional)", "text", "", false), "Confirm registration", e.id)}<a href="/team-details">Join with an invite instead</a></details>`) : ""}`,
      esc(e.date) + " · " + esc(e.society) + " " + badge(e.status),
    );
  const announcementView = (a) =>
    card(
      a.title,
      line(a.body) +
        `<p>${esc(a.authorName)} · ${esc(a.society || "Administration")}</p>` +
        (admin || a.author === me.id
          ? action("delete-announcement", a.id, "Delete", "", "danger")
          : ""),
      date(a.created) + " · " + esc(a.audience),
    );
  const metrics = (entries) =>
    '<div class="metrics">' +
    entries
      .map(([n, l]) => `<div><strong>${n}</strong>${esc(l)}</div>`)
      .join("") +
    "</div>";
  const filter =
    '<input type="search" id="filter" placeholder="Search by name or keyword" aria-label="Search">';
  const grid = (content) => '<section class="grid">' + content + "</section>";
  const summary = student
    ? [
        [societies.filter((s) => s.joined).length, "Societies joined"],
        [events.filter((e) => e.registered).length, "Registrations"],
        [teams.length, "Teams"],
      ]
    : admin
      ? [
          [users.length, "Accounts"],
          [
            societies.filter((s) => s.status === "pending").length,
            "Societies to review",
          ],
          [
            events.filter((e) => e.status === "pending").length,
            "Event proposals",
          ],
        ]
      : [
          [members.length, "Members"],
          [ownEvents.length, "Event proposals"],
          [attendees.length, "Registrations"],
        ];
  const taskView = card(
    "My tasks",
    form("task", input("body", "New task"), "Add task") +
      items(
        tasks,
        (t) =>
          `<div class="row">${action("toggle-task", t.id, t.done ? "Undo" : "Done")}<span class="${t.done ? "done" : ""}">${esc(t.body)}</span>${action("delete-task", t.id, "Remove", "", "danger")}</div>`,
        "No open tasks.",
      ),
  );
  function page() {
    if (!title)
      return card(
        "This page is unavailable",
        '<a href="/dashboard">Go to overview</a>',
      );
    switch (path) {
      case "dashboard":
        return (
          `<section class="banner"><small>${esc(mine?.name || "SOCIOSPHERE")}</small><h2>Hi, ${esc(me.name)}.</h2>
        ${me.role === "head" && !head ? line("Your society application is " + me.application + ". Management tools open after approval.") : ""}
        <a href="${head ? "/event-proposal" : admin ? "/communities" : "/events"}">${head ? "Propose an event" : admin ? "Review societies" : "Explore events"} →</a></section>` +
          metrics(summary) +
          (admin
            ? "<h2>Awaiting review</h2>" +
              grid(
                items(
                  [...societies, ...events].filter(
                    (x) => x.status === "pending",
                  ),
                  (x) => (x.sid ? eventView(x) : societyView(x)),
                  "All reviews are complete.",
                ),
              )
            : "") +
          "<h2>Coming up</h2>" +
          grid(
            items(
              events
                .filter((e) => e.date >= d.today && e.status === "approved")
                .slice(0, 3),
              eventView,
              "No upcoming approved events.",
            ),
          ) +
          "<h2>Latest announcements</h2>" +
          grid(
            items(
              announcements.slice(0, 3),
              announcementView,
              "No announcements yet.",
            ),
          ) +
          taskView
        );
      case "communities":
        return (
          filter +
          grid(items(societies, societyView, "No societies available yet."))
        );
      case "my-societies":
        return (
          "<h2>Joined</h2>" +
          grid(
            items(
              societies.filter((s) => s.joined),
              societyView,
              "Join a society to see it here.",
            ),
          ) +
          "<h2>Saved</h2>" +
          grid(
            items(
              societies.filter((s) => s.favorite),
              societyView,
              "Save societies to revisit them.",
            ),
          )
        );
      case "events":
        return filter + grid(items(events, eventView, "No events yet."));
      case "event-proposal":
        return card(
          "Submit for admin review",
          form(
            "propose",
            input("title", "Title") +
              input(
                "date",
                "Event date",
                "date",
                "",
                true,
                'min="' + d.today + '"',
              ) +
              input("location", "Venue") +
              area("description", "Description", 2000),
            "Submit proposal",
          ),
        );
      case "announcements":
        return (
          (manage
            ? card(
                "New announcement",
                form(
                  "announce",
                  input("title", "Title") +
                    select(
                      "audience",
                      "Audience",
                      admin
                        ? { all: "Everyone", heads: "Society heads" }
                        : { all: "Everyone", members: "My members" },
                    ) +
                    area("body", "Message"),
                  "Publish",
                ),
              )
            : "") + grid(items(announcements, announcementView))
        );
      case "team-management":
        return (
          filter +
          grid(
            items(
              members,
              (m) =>
                card(
                  m.name,
                  line(m.email) +
                    form(
                      "duty",
                      input(
                        "duty",
                        "Team or duty (clear to remove)",
                        "text",
                        m.duty,
                        false,
                      ),
                      "Save duty",
                      m.uid,
                    ),
                ),
              "No students have joined yet.",
            ),
          )
        );
      case "team-details":
        return (
          grid(
            [
              card(
                "Create a team",
                form("create-team", input("teamName", "Team name"), "Create"),
              ),
              card(
                "Join a team",
                form(
                  "join-team",
                  input("invite", "Private invite code"),
                  "Join team",
                ),
              ),
            ].join(""),
          ) +
          grid(
            items(teams, (t) =>
              card(
                t.name,
                line(t.title || "Independent team") +
                  line(
                    people
                      .filter((p) => p.tid === t.id)
                      .map((p) => p.name)
                      .join(", "),
                  ) +
                  (t.invite
                    ? `<details><summary>Private invite code</summary><code>${esc(t.invite)}</code>${action("renew-invite", t.id, "Replace code")}</details>`
                    : "") +
                  `<a class="button" href="/team-chat?team=${t.id}">Open chat</a>`,
              ),
            ),
          )
        );
      case "team-chat": {
        const id = Number(new URLSearchParams(location.search).get("team"));
        const team = teams.find((t) => t.id === id) || teams[0];
        return team
          ? card(
              team.name,
              select(
                "team",
                "Team",
                Object.fromEntries(teams.map((t) => [t.id, t.name])),
                String(team.id),
              ) +
                '<div id="messages" aria-live="polite"></div>' +
                form("message", input("body", "Message"), "Send", team.id),
            )
          : card("Join a team first", '<a href="/team-details">My teams →</a>');
      }
      case "event-attendees":
        return (
          "<button data-print>Print / Save PDF</button>" +
          items(ownEvents, (e) =>
            card(
              e.title,
              items(
                attendees.filter((a) => a.eid === e.id),
                (a) =>
                  line(
                    [
                      a.name,
                      a.email,
                      a.team || "Individual",
                      date(a.created),
                    ].join(" · "),
                  ),
                "No registrations.",
              ),
            ),
          )
        );
      case "reports":
        return (
          metrics(summary) +
          "<button data-print>Print / Save PDF</button><h2>Event registrations</h2>" +
          items(ownEvents, (e) =>
            card(
              e.title,
              `<meter value="${e.attendees}" max="${Math.max(1, ...ownEvents.map((x) => x.attendees))}"></meter> ${e.attendees} registrations`,
              esc(e.society) + " · " + esc(e.status),
            ),
          ) +
          "<h2>Society participation</h2>" +
          items(
            societies.filter((s) => admin || s.id === me.sid),
            (s) =>
              card(
                s.name,
                line(
                  s.members +
                    " members · " +
                    ownEvents.filter(
                      (e) => e.sid === s.id && e.status === "approved",
                    ).length +
                    " approved events",
                ),
              ),
          )
        );
      case "feedback":
        return grid(
          items(reports, (r) =>
            card(
              r.society,
              line(r.body) +
                line(r.email ? r.name + " · " + r.email : "Anonymous student") +
                badge(r.status) +
                (admin
                  ? '<div class="row">' +
                    (r.status === "open"
                      ? action("resolve-report", r.id, "Resolve")
                      : "") +
                    action("delete-report", r.id, "Delete", "", "danger") +
                    "</div>"
                  : ""),
              date(r.created) + " · " + esc(r.kind),
            ),
          ),
        );
      case "inbox":
        return items(threads, (t) =>
          card(
            t.title + " · " + t.society,
            items(
              replies.filter((r) => r.thread === t.id),
              (r) =>
                `<blockquote><small>${esc(r.name)} · ${date(r.created)}</small>${line(r.body)}</blockquote>`,
            ) +
              (!admin && t.unread ? action("read", t.id, "Mark read") : "") +
              (t.closed
                ? badge("closed")
                : form("reply", area("body", "Reply"), "Send reply", t.id) +
                  (admin ? action("resolve-thread", t.id, "Resolve") : "")),
          ),
        );
      case "users":
        return (
          filter +
          grid(
            items(users, (u) =>
              card(u.name, line(u.email) + badge(u.role), date(u.created)),
            ),
          )
        );
      case "settings":
        return (
          card(
            "Account",
            line(me.email) +
              form(
                "profile",
                input("name", "Full name", "text", me.name) +
                  Object.entries({
                    phone: "Phone",
                    dob: "Date of birth",
                    university: "University",
                    department: "Department",
                    gender: "Gender",
                    interests: "Interests",
                  })
                    .map(([k, l]) =>
                      input(
                        k,
                        l,
                        k === "dob" ? "date" : "text",
                        me.profile[k],
                        false,
                      ),
                    )
                    .join("") +
                  '<label>Profile image (PNG or JPEG, up to 250 KB)<input name="photo" type="file" accept="image/png,image/jpeg"></label>' +
                  '<label><input type="checkbox" name="notifications" ' +
                  (me.profile.notifications !== false ? "checked" : "") +
                  "> Show new activity notices</label>",
                "Save profile",
              ),
          ) +
          card(
            "Change password",
            form(
              "password",
              input("current", "Current password", "password") +
                input("password", "New password", "password") +
                input("confirm", "Repeat password", "password"),
              "Save and sign out",
            ),
          )
        );
    }
  }
  return `<div class="shell"><aside>${brand}<nav>${links(nav, path)}</nav><a class="signout" href="/logout">Sign out ↗</a></aside>
    <main class="content"><header><h1>${esc(title || "SocioSphere")}</h1><a class="account" href="/settings">${me.avatar ? `<img src="${esc(me.avatar)}" alt="">` : ""}${esc(me.name)} ${badge(me.role)}</a></header>
    <div id="updates" hidden><button data-refresh>New activity · Refresh</button></div>${page()}</main></div>`;
}

export function mount(root) {
  const path =
    location.pathname.slice(1).toLowerCase().replace(/\/+$/, "") || "home";
  const view = Object.hasOwn(aliases, path) ? aliases[path] : path;
  let revision = 0,
    alive = true,
    working = false,
    timer,
    resetToken = "",
    snapshot = "",
    selected = 0;
  const ctrl = new AbortController();
  const listen = (event, handler) =>
    root.addEventListener(event, handler, { signal: ctrl.signal });
  function notice(text, error = false) {
    let n = root.querySelector("#notice");
    if (!n) {
      n = document.createElement("div");
      n.id = "notice";
      n.role = "alert";
      root.prepend(n);
    }
    n.textContent = text;
    n.className = error ? "error" : "";
    clearTimeout(timer);
    timer = setTimeout(() => n.remove(), 6000);
  }
  function fail(e) {
    if (e.status === 401 && !["login", "signup"].includes(path))
      return location.replace("/login");
    notice(e.message || "Could not complete the request.", true);
  }
  async function messages(force = false) {
    const box = root.querySelector("#messages");
    if (!box) return;
    const id = Number(root.querySelector("select[name=team]").value);
    const turn = ++selected;
    const list = await api("messages?team=" + id);
    if (turn !== selected || !alive) return;
    const bottom = box.scrollHeight - box.clientHeight - box.scrollTop < 55;
    const last = String(list.at(-1)?.id || 0);
    if (force || box.dataset.last !== last) {
      box.dataset.last = last;
      box.innerHTML = items(
        list,
        (m) =>
          `<blockquote><small>${esc(m.name)} · ${date(m.created)}</small>${line(m.body)}</blockquote>`,
        "Start the conversation.",
      );
      if (force || bottom) box.scrollTop = box.scrollHeight;
    }
  }
  async function render() {
    const n = ++revision;
    const d = await api("state");
    if (n !== revision || !alive) return;
    snapshot = JSON.stringify(d);
    root.innerHTML = workspace(d, view);
    const active = root.querySelector("nav [aria-current]");
    if (active && innerWidth <= 900)
      active.parentElement.scrollLeft = active.offsetLeft - 30;
    await messages(true);
  }
  async function init() {
    if (path === "logout") {
      await api("logout", {});
      return location.replace("/login");
    }
    if (path === "reset-password") {
      resetToken = location.hash.slice(1);
      if (resetToken) history.replaceState(null, "", location.pathname);
    }
    if (
      ["home", "signup", "login", "forgot-password", "reset-password"].includes(
        path,
      )
    ) {
      const session = await api("session");
      if (!alive) return;
      if (
        session.signedIn &&
        !["forgot-password", "reset-password"].includes(path)
      )
        return location.replace("/dashboard");
      root.innerHTML = path === "home" ? welcome() : authView(path, session);
      return;
    }
    await render();
  }
  async function perform(op, data, button) {
    if (working) return;
    if (
      [
        "delete-announcement",
        "delete-report",
        "cancel-event",
        "renew-invite",
      ].includes(op) &&
      !confirm("Confirm this change?")
    )
      return;
    working = true;
    button.disabled = true;
    try {
      if ("confirm" in data && data.password !== data.confirm)
        throw Error("Passwords do not match.");
      delete data.confirm;
      if (op === "reset") data.token = resetToken;
      if (op === "profile") {
        const file = data.photo;
        delete data.photo;
        data.notifications = !!data.notifications;
        if (file?.size) {
          if (file.size > 256000) throw Error("Select an image under 250 KB.");
          data.avatar = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        }
      }
      await api(op, data);
      if (["login", "signup"].includes(op))
        return location.replace("/dashboard");
      if (["reset", "password"].includes(op)) return location.replace("/login");
      if (op === "forgot")
        return notice(
          "If an account exists, check your email for a reset link.",
        );
      if (op === "propose") return location.assign("/events");
      if (op === "message") {
        root.querySelector("[name=body]").value = "";
        await messages(true);
        return;
      }
      await render();
      notice("Saved.");
    } catch (e) {
      fail(e);
    } finally {
      button.disabled = false;
      working = false;
    }
  }
  listen("submit", (e) => {
    e.preventDefault();
    const f = e.target,
      op = f.dataset.op,
      data = Object.fromEntries(new FormData(f));
    if (f.dataset.id) data[op === "duty" ? "uid" : "id"] = Number(f.dataset.id);
    perform(op, data, f.querySelector("button"));
  });
  listen("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-print")) return window.print();
    if (b.hasAttribute("data-refresh")) return render().catch(fail);
    const { op, id, extra } = b.dataset;
    if (op)
      perform(
        op,
        { id: Number(id), enabled: extra === "true", status: extra },
        b,
      );
  });
  listen("change", (e) => {
    if (e.target.name === "role")
      root.querySelector("#additional").innerHTML = additional(e.target.value);
    if (e.target.name === "team")
      location.assign("/team-chat?team=" + Number(e.target.value));
  });
  listen("input", (e) => {
    if (e.target.id === "filter") {
      const q = e.target.value.trim().toLowerCase();
      for (const a of root.querySelectorAll("article"))
        a.hidden = !a.textContent.toLowerCase().includes(q);
    }
  });
  let polling = false;
  const interval = setInterval(
    async () => {
      if (!snapshot || working || polling || document.hidden) return;
      polling = true;
      try {
        if (view === "team-chat" && root.querySelector("#messages"))
          await messages();
        else {
          const n = revision,
            d = await api("state");
          if (
            n !== revision ||
            !alive ||
            working ||
            JSON.stringify(d) === snapshot
          )
            return;
          if (
            !root.querySelector(
              "form,details[open],input[type=search]:not(:placeholder-shown)",
            ) ||
            JSON.parse(snapshot).me.id !== d.me.id
          )
            await render();
          else if (d.me.profile.notifications !== false)
            root.querySelector("#updates").hidden = false;
        }
      } catch (e) {
        fail(e);
      } finally {
        polling = false;
      }
    },
    view === "team-chat" ? 2500 : 15000,
  );
  init().catch((e) => {
    root.innerHTML =
      '<main class="auth"><a href="/login">Return to sign in</a></main>';
    fail(e);
  });
  return () => {
    alive = false;
    ctrl.abort();
    clearInterval(interval);
    clearTimeout(timer);
  };
}
