import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { promisify } from "node:util";
import { scrypt, randomBytes, createHash, timingSafeEqual } from "node:crypto";
import {
  readFileSync,
  existsSync,
  mkdirSync,
  statSync,
  createReadStream,
} from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, extname, resolve, sep } from "node:path";
import { check, field, email, domain } from "./domain.js";

const derive = promisify(scrypt);
const digest = (t) => createHash("sha256").update(t).digest("hex");
const secret = () => randomBytes(32).toString("hex");
const root = fileURLToPath(new URL("../", import.meta.url));
const hour = 3600000;
const key = (p, s) =>
  derive(p, s, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 });
async function hash(password) {
  check(
    typeof password === "string" &&
      password.length >= 10 &&
      password.length <= 128,
    "Password must be 10–128 characters.",
    400,
  );
  const salt = secret();
  return salt + ":" + (await key(password, salt)).toString("hex");
}
async function matches(p, stored) {
  const [salt, value] = (stored || "").split(":");
  const test = await key(p, salt || secret());
  return !!value && timingSafeEqual(test, Buffer.from(value, "hex"));
}
async function jsonBody(req) {
  check(
    req.headers["content-type"]?.split(";")[0] === "application/json",
    "JSON required.",
    415,
  );
  let size = 0;
  const chunks = [];
  for await (const c of req) {
    size += c.length;
    check(size <= 400000, "Payload too large.", 413);
    chunks.push(c);
  }
  let b;
  try {
    b = JSON.parse(Buffer.concat(chunks).toString());
  } catch {}
  check(b && typeof b === "object" && !Array.isArray(b), "Invalid JSON.", 400);
  return b;
}
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
};
function serveStatic(res, path, dir) {
  const asset = extname(path) !== "";
  const filename = resolve(dir, asset ? "." + path : "index.html");
  check(
    filename.startsWith(dir + sep) &&
      types[extname(filename)] &&
      existsSync(filename) &&
      statSync(filename).isFile(),
    "Not found.",
    404,
  );
  res.setHeader("Content-Type", types[extname(filename)]);
  createReadStream(filename)
    .on("error", () => res.destroy())
    .pipe(res);
}
export async function createApp({
  env = process.env,
  mail,
  request = fetch,
  directory,
} = {}) {
  const url = new URL(
      env.PUBLIC_URL || "http://localhost:" + (env.PORT || 4000),
    ),
    base = url.origin;
  const secure = url.protocol === "https:";
  check(
    secure || ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname),
    "Use HTTPS for public URLs.",
    400,
  );
  const dir =
    directory ||
    resolve(root, existsSync(join(root, "dist/index.html")) ? "dist" : "web");
  const file = env.DATABASE_FILE || join(root, "data/societies.sqlite");
  if (file !== ":memory:")
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(file);
  db.exec(readFileSync(new URL("schema.sql", import.meta.url), "utf8"));
  const { one, run, transaction, signup, state, chat, act } = domain(db);
  if (env.ADMIN_EMAIL || env.ADMIN_PASSWORD) {
    const address = email(env.ADMIN_EMAIL);
    const existing = one("SELECT role FROM users WHERE email=?", address);
    check(
      !existing || existing.role === "admin",
      "Admin email already belongs to another account.",
      409,
    );
    if (!existing)
      run(
        "INSERT INTO users(name,email,role,password,created) VALUES(?,?,'admin',?,?)",
        "Administrator",
        address,
        await hash(env.ADMIN_PASSWORD),
        Date.now(),
      );
  }
  const google = !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
  const redirect = base + "/api/google/callback";
  const send =
    mail ||
    (env.RESEND_API_KEY && env.MAIL_FROM
      ? async (to, link) => {
          const result = await request("https://api.resend.com/emails", {
            method: "POST",
            signal: AbortSignal.timeout(10000),
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + env.RESEND_API_KEY,
            },
            body: JSON.stringify({
              from: env.MAIL_FROM,
              to: [to],
              subject: "Reset your SocioSphere password",
              text:
                "Open this link within 20 minutes to set a new password. If you did not request it, ignore this email.\n" +
                link,
            }),
          });
          if (!result.ok) throw Error("Delivery failed");
        }
      : null);
  const limits = new Map(),
    oauth = new Map();
  function clean() {
    for (const m of [limits, oauth])
      for (const [k, v] of m) if (v.until < Date.now()) m.delete(k);
    run("DELETE FROM sessions WHERE expires<=?", Date.now());
    run("DELETE FROM resets WHERE expires<=?", Date.now());
  }
  clean();
  const cleanup = setInterval(clean, 60000);
  cleanup.unref();
  function limit(key, max, period = 60000) {
    const entry = limits.get(key);
    if (!entry || entry.until <= Date.now())
      limits.set(key, { n: 1, until: Date.now() + period });
    else
      check(
        ++entry.n <= max,
        "Too many requests. Please try again later.",
        429,
      );
  }
  const cookie = (k, v, age) =>
    k +
    "=" +
    v +
    "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" +
    age +
    (secure ? "; Secure" : "");
  const server = createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    );
    function json(obj, status = 200) {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(obj));
    }
    function go(location) {
      res.writeHead(303, { Location: location });
      res.end();
    }
    try {
      const { pathname: path, searchParams: q } = new URL(req.url, base);
      const method = req.method,
        ip = req.socket.remoteAddress;
      if (!path.startsWith("/api/")) {
        check(method === "GET", "Method not allowed.", 405);
        return serveStatic(res, path, dir);
      }
      check(
        !req.headers.origin || req.headers.origin === base,
        "Origin does not match PUBLIC_URL.",
        403,
      );
      const cookies = Object.fromEntries(
        (req.headers.cookie || "").split(";").map((c) => c.trim().split("=")),
      );
      const token = digest(cookies.ss || "");
      const user = () =>
        one(
          "SELECT u.* FROM sessions s JOIN users u ON s.uid=u.id WHERE s.hash=? AND s.expires>?",
          token,
          Date.now(),
        );
      const requireUser = () => {
        const u = user();
        check(u, "Please sign in.", 401);
        return u;
      };
      function session(uid) {
        const t = secret();
        run("DELETE FROM sessions WHERE hash=?", token);
        run(
          "INSERT INTO sessions VALUES(?,?,?)",
          digest(t),
          uid,
          Date.now() + 7 * 24 * hour,
        );
        res.setHeader("Set-Cookie", [
          cookie("ss", t, 604800),
          cookie("state", "", 0),
        ]);
      }
      if (method === "GET") {
        if (path === "/api/session") {
          const u = user();
          return json({ signedIn: !!u, google, recovery: !!send });
        }
        if (path === "/api/google" && google) {
          limit("google" + ip, 20);
          const value = secret(),
            verifier = secret();
          oauth.set(value, { verifier, until: Date.now() + 600000 });
          res.setHeader("Set-Cookie", cookie("state", value, 600));
          return go(
            "https://accounts.google.com/o/oauth2/v2/auth?" +
              new URLSearchParams({
                client_id: env.GOOGLE_CLIENT_ID,
                redirect_uri: redirect,
                response_type: "code",
                scope: "openid email profile",
                state: value,
                code_challenge_method: "S256",
                code_challenge: createHash("sha256")
                  .update(verifier)
                  .digest("base64url"),
              }),
          );
        }
        if (path === "/api/google/callback" && google) {
          const value = q.get("state"),
            entry = oauth.get(value);
          check(
            entry &&
              entry.until > Date.now() &&
              cookies.state === value &&
              q.get("code"),
            "Invalid sign-in request.",
            400,
          );
          oauth.delete(value);
          const r = await request("https://oauth2.googleapis.com/token", {
            method: "POST",
            signal: AbortSignal.timeout(10000),
            body: new URLSearchParams({
              client_id: env.GOOGLE_CLIENT_ID,
              client_secret: env.GOOGLE_CLIENT_SECRET,
              code: q.get("code"),
              code_verifier: entry.verifier,
              grant_type: "authorization_code",
              redirect_uri: redirect,
            }),
          });
          check(r.ok, "Google sign-in failed.", 401);
          const info = await request(
            "https://openidconnect.googleapis.com/v1/userinfo",
            {
              signal: AbortSignal.timeout(10000),
              headers: {
                Authorization: "Bearer " + (await r.json()).access_token,
              },
            },
          );
          check(info.ok, "Google sign-in failed.", 401);
          const g = await info.json();
          check(g.email_verified === true && g.sub);
          const existing = one("SELECT id FROM users WHERE google=?", g.sub);
          if (
            !existing &&
            one("SELECT id FROM users WHERE email=?", email(g.email))
          )
            return go("/login?existing=1");
          transaction(() =>
            session(
              existing?.id ??
                signup(
                  { email: g.email, name: g.name || g.email },
                  null,
                  g.sub,
                ),
            ),
          );
          return go("/dashboard");
        }
        const u = requireUser();
        if (path === "/api/state") return json(state(u));
        if (path === "/api/messages")
          return json(
            chat(
              u.id,
              Number(q.get("team")),
              q.has("before") ? Number(q.get("before")) : undefined,
            ),
          );
        check(false, "Unknown route.", 404);
      }
      check(method === "POST", "Method not allowed.", 405);
      limit("post" + ip, 240);
      const op = path.slice(5);
      const b = await jsonBody(req);
      if (["login", "signup", "reset", "forgot", "password"].includes(op))
        limit("auth" + ip, 30);
      switch (op) {
        case "signup": {
          const password = await hash(b.password);
          transaction(() => session(signup(b, password)));
          break;
        }
        case "login": {
          const address = email(b.email);
          limit("login" + address + ip, 10, 5 * 60000);
          const u = one("SELECT * FROM users WHERE email=?", address);
          check(
            typeof b.password === "string" &&
              b.password.length <= 128 &&
              (await matches(b.password, u?.password)) &&
              one(
                "SELECT id FROM users WHERE id=? AND password=?",
                u.id,
                u.password,
              ),
            "Email or password is incorrect.",
            401,
          );
          transaction(() => session(u.id));
          break;
        }
        case "logout":
          run("DELETE FROM sessions WHERE hash=?", token);
          res.setHeader("Set-Cookie", cookie("ss", "", 0));
          break;
        case "forgot": {
          check(send, "Email delivery is not configured.", 503);
          const address = email(b.email);
          limit("forgot" + address, 3, 15 * 60000);
          const u = one("SELECT id FROM users WHERE email=?", address);
          if (u) {
            const t = secret();
            run(
              "INSERT OR REPLACE INTO resets VALUES(?,?,?)",
              digest(t),
              u.id,
              Date.now() + 1200000,
            );
            Promise.resolve()
              .then(() => send(address, base + "/reset-password#" + t))
              .catch(() => {
                if (db.isOpen)
                  run("DELETE FROM resets WHERE hash=?", digest(t));
                console.error("Could not deliver password reset email.");
              });
          }
          break;
        }
        case "reset":
        case "password": {
          const reset = op === "reset";
          const code = reset ? digest(field(b.token, 100)) : null;
          const lookup = () =>
            one(
              "SELECT uid FROM resets WHERE hash=? AND expires>?",
              code,
              Date.now(),
            );
          const u = reset ? null : requireUser();
          if (reset) check(lookup(), "Expired or invalid reset link.", 400);
          else
            check(
              typeof b.current === "string" &&
                b.current.length <= 128 &&
                (await matches(b.current, u.password)),
              "Incorrect current password.",
              400,
            );
          const password = await hash(b.password);
          transaction(() => {
            const id = reset ? lookup()?.uid : requireUser().id;
            check(id, "Expired or invalid reset link.", 400);
            run("UPDATE users SET password=? WHERE id=?", password, id);
            run("DELETE FROM resets WHERE uid=?", id);
            run("DELETE FROM sessions WHERE uid=?", id);
          });
          res.setHeader("Set-Cookie", cookie("ss", "", 0));
          break;
        }
        default: {
          const u = requireUser();
          transaction(() => act(u, op, b));
        }
      }
      return json({ ok: true });
    } catch (e) {
      if (e.status) return json({ error: e.message }, e.status);
      if (
        e.errcode === 2067 ||
        e.errcode === 1555 ||
        /UNIQUE constraint failed/.test(e.message)
      )
        return json(
          { error: "Already registered or that name or email is in use." },
          409,
        );
      console.error("Request failed:", e.code || e.name);
      json({ error: "Request failed. Please try again." }, 500);
    }
  });
  server.on("close", () => {
    clearInterval(cleanup);
    db.close();
  });
  return server;
}
