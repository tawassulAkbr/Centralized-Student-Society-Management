import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const pass = "example-passphrase";
const env = {
  DATABASE_FILE: ":memory:",
  ADMIN_EMAIL: "admin@example.test",
  ADMIN_PASSWORD: pass,
};
const account = (name, role = "student") => ({
  name,
  role,
  email: name + "@example.test",
  password: pass,
  societyName: name + " society",
  description: "Welcome to the club",
});
async function setup(t, options = {}) {
  const server = await createApp({ env, ...options });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() =>
    server.listening ? new Promise((r) => server.close(r)) : undefined,
  );
  const base = "http://127.0.0.1:" + server.address().port;
  function client() {
    let cookie = "";
    async function api(route, body, status = 200) {
      const r = await fetch(base + "/api/" + route, {
        method: body ? "POST" : "GET",
        body: body ? JSON.stringify(body) : undefined,
        headers: { cookie, "Content-Type": "application/json" },
      });
      const data = await r.json();
      assert.equal(
        r.status,
        status,
        route + " " + r.status + " " + (data.error || ""),
      );
      if (r.headers.has("set-cookie")) {
        const set = r.headers.get("set-cookie");
        if (route === "login" || route === "signup")
          assert.match(set, /HttpOnly; SameSite=Lax/);
        cookie = set.split(";")[0];
      }
      return data;
    }
    return api;
  }
  return { client, server, base };
}
async function campus(t) {
  const { client } = await setup(t);
  const [a, h, s, b] = [client(), client(), client(), client()];
  await a("login", account("admin"));
  await h("signup", account("Arts", "head"));
  await s("signup", account("Ali"));
  await b("signup", account("Noor"));
  const id = (await a("state")).societies[0].id;
  const approve = () => a("society-decision", { id, status: "approved" });
  const propose = () =>
    h("propose", {
      title: "Arts Day",
      date: "2099-01-01",
      location: "Hall",
      description: "Art show",
    });
  return { a, h, s, b, id, approve, propose, client };
}
test("No browser role or signup field can grant administration", async (t) => {
  const { client, base } = await setup(t);
  const c = client();
  await c("state", null, 401);
  await c("signup", account("fake", "admin"), 400);
  await c("signup", { ...account("fake"), password: "bad" }, 400);
  await c("signup", account("fake"));
  await c("profile", { name: "Ali", role: "admin" });
  assert.equal((await c("state")).me.role, "student");
  await c("society-decision", { id: 1, status: "approved" }, 403);
  assert.equal(
    (
      await fetch(base + "/api/logout", {
        method: "POST",
        headers: {
          origin: "https://other.invalid",
          "Content-Type": "application/json",
        },
        body: "{}",
      })
    ).status,
    403,
  );
  await c("logout", {});
  await c("state", null, 401);
  await c("login", { ...account("fake"), password: "invalid" }, 401);
  await c("forgot", { email: "fake@example.test" }, 503);
});
test("Pending heads have no management access and decisions are final", async (t) => {
  const { h, s, a, id, approve } = await campus(t);
  assert.equal((await s("state")).societies.length, 0);
  await h("announce", { title: "abc" }, 403);
  await approve();
  await a("society-decision", { id, status: "approved" }, 409);
  assert.equal((await h("state")).me.sid, id);
  assert.equal((await s("state")).societies.length, 1);
  assert.equal((await h("state")).threads.length, 1);
});
test("Repeated joins, favorites and scoped duties do not alter global roles", async (t) => {
  const { h, s, b, id, approve } = await campus(t);
  await approve();
  await Promise.all(
    [1, 2, 3].map(() => s("membership", { id, enabled: true })),
  );
  await s("favorite", { id, enabled: true });
  const x = await h("state");
  assert.equal(x.societies[0].members, 1);
  await h("duty", { uid: x.members[0].uid, duty: "Media" });
  await h("announce", {
    title: "New project",
    body: "Join",
    audience: "members",
  });
  assert.equal((await s("state")).announcements.length, 1);
  assert.equal((await b("state")).announcements.length, 0);
  await s("membership", { id, enabled: false });
  const y = await s("state");
  assert.equal(y.societies[0].members, 0);
  assert.equal(y.societies[0].favorite, 1);
  assert.equal(y.societies[0].duty, null);
  assert.equal(y.me.role, "student");
});
test("Pending events only reach reviewers and owners, one registration per person", async (t) => {
  const { a, h, s, b, approve, propose } = await campus(t);
  await approve();
  await propose();
  const e = (await a("state")).events[0];
  assert.equal(e.status, "pending");
  assert.equal((await s("state")).events.length, 0);
  await s("register", { id: e.id }, 409);
  await h("event-decision", { id: e.id, status: "approved" }, 403);
  await a("event-decision", { id: e.id, status: "approved" });
  await s("register", { id: e.id, teamName: "Lions" });
  await s("register", { id: e.id, teamName: "Ghosts" }, 409);
  const x = await s("state");
  assert.equal(x.teams.length, 1);
  assert.equal(x.events[0].attendees, 1);
  assert.equal(x.attendees.length, 0);
  await b("join-team", { invite: x.teams[0].invite });
  assert.equal((await h("state")).attendees.length, 2);
  await h("cancel-event", { id: e.id });
  assert.equal((await s("state")).events.length, 0);
});
test("Private chat, rotation of invitations and server-derived authors", async (t) => {
  const { s, b, h } = await campus(t);
  await s("create-team", { teamName: "Tigers" });
  const { id, invite } = (await s("state")).teams[0];
  await s("message", { id, body: "Hello", uid: 9999 });
  await b("messages?team=" + id, null, 403);
  await h("message", { id, body: "Test" }, 403);
  await s("renew-invite", { id });
  await b("join-team", { invite }, 404);
  await b("join-team", { invite: (await s("state")).teams[0].invite });
  assert.equal((await b("messages?team=" + id))[0].name, "Ali");
  assert.equal((await b("state")).teams[0].invite, null);
});
test("Anonymous feedback hides author, named reports stay with admin", async (t) => {
  const { a, h, s, id, approve } = await campus(t);
  await approve();
  for (const kind of ["feedback", "report"])
    await s("feedback", { id, kind, body: "A concern" });
  const heads = (await h("state")).reports;
  assert.equal(heads.length, 1);
  assert.equal(heads[0].email, null);
  const reports = (await a("state")).reports;
  assert.equal(reports.length, 2);
  assert.equal(reports[0].name, "Ali");
  assert.equal(reports[1].name, null);
  await h("resolve-report", { id: reports[0].id }, 403);
  await a("resolve-report", { id: reports[0].id });
  assert.equal((await a("state")).reports[0].status, "resolved");
});
test("Other societies cannot read warnings, rosters, tasks or cancel events", async (t) => {
  const { client, h, s, a, id, approve, propose } = await campus(t);
  await approve();
  await propose();
  const other = client();
  await other("signup", account("Tech", "head"));
  await a("society-decision", {
    id: (await other("state")).societies.find((x) => x.status === "pending").id,
    status: "approved",
  });
  await s("membership", { id, enabled: true });
  await h("task", { body: "Private" });
  await a("warning", { id, body: "A warning" });
  const x = await other("state");
  assert.equal(x.tasks.length + x.members.length + x.events.length, 0);
  assert.equal(x.threads.length, 1);
  const thread = (await h("state")).threads[0].id;
  await other("reply", { id: thread, body: "Oops" }, 403);
  await other("cancel-event", { id: (await h("state")).events[0].id }, 403);
  await h("reply", { id: thread, body: "Acknowledged" });
  await a("resolve-thread", { id: thread });
  await h("reply", { id: thread, body: "More" }, 409);
});
test("Password reset links work once and invalidate all prior sessions", async (t) => {
  let link;
  const { client } = await setup(t, {
    mail: async (_, url) => {
      link = url;
    },
  });
  const c = client(),
    d = client(),
    b = account("user");
  await c("signup", b);
  await d("login", b);
  const anon = client();
  await anon("forgot", b);
  const token = new URL(link).hash.slice(1);
  await anon("reset", { token, password: "replacement-pass" });
  await anon("reset", { token, password: pass }, 400);
  await c("state", null, 401);
  await d("state", null, 401);
  await d("login", b, 401);
  await d("login", { ...b, password: "replacement-pass" });
});
test("Invalid calendars, duplicate society signup rollback and account uniqueness", async (t) => {
  const { client, h, approve } = await campus(t);
  await approve();
  await h("propose", { date: "2099-02-29" }, 400);
  const c = client();
  await c(
    "signup",
    { ...account("Other", "head"), societyName: "Arts society" },
    409,
  );
  await c("signup", account("Other"));
  await client()("signup", account("OTHER"), 409);
});
test("Database and signed-in accounts persist after restart", async (t) => {
  const tmp = mkdtempSync(join(tmpdir(), "sociosphere-"));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  const options = { env: { DATABASE_FILE: join(tmp, "test.sqlite") } };
  const x = await setup(t, options);
  await x.client()("signup", account("Test"));
  await new Promise((r) => x.server.close(r));
  const y = await setup(t, options),
    c = y.client();
  await c("login", account("Test"));
  assert.equal((await c("state")).me.name, "Test");
});
test("Google sign-in checks state and creates a student with a verified identity (mock provider)", async (t) => {
  const { base } = await setup(t, {
    env: { ...env, GOOGLE_CLIENT_ID: "test", GOOGLE_CLIENT_SECRET: "test" },
    request: async (url) =>
      Response.json(
        url.endsWith("token")
          ? { access_token: "sample" }
          : {
              sub: "user123",
              email_verified: true,
              email: "person@example.test",
              name: "Test",
            },
      ),
  });
  const r = await fetch(base + "/api/google", { redirect: "manual" });
  const state = new URL(r.headers.get("location")).searchParams.get("state");
  const callback = base + "/api/google/callback?code=code&state=" + state;
  assert.equal((await fetch(callback)).status, 400);
  const result = await fetch(callback, {
    redirect: "manual",
    headers: { cookie: r.headers.get("set-cookie").split(";")[0] },
  });
  assert.equal(result.status, 303);
  const data = await (
    await fetch(base + "/api/state", {
      headers: { cookie: result.headers.get("set-cookie").split(";")[0] },
    })
  ).json();
  assert.equal(data.me.role, "student");
});
