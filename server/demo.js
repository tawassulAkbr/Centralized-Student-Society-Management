// Disposable, loopback-only sample data. This script ignores .env and any existing database.
import { randomBytes } from "node:crypto";
import { createApp } from "./app.js";
import { fileURLToPath } from "node:url";
import { once } from "node:events";
const port = Number(process.env.DEMO_PORT || 4100);
const base = "http://localhost:" + port;
const password = randomBytes(12).toString("base64url");
const server = await createApp({
  directory: fileURLToPath(new URL("../web", import.meta.url)).replace(
    /[\\/]$/,
    "",
  ),
  env: {
    PUBLIC_URL: base,
    ADMIN_EMAIL: "admin@example.test",
    ADMIN_PASSWORD: password,
    DATABASE_FILE: ":memory:",
  },
});
server.listen(port, "127.0.0.1");
await once(server, "listening");
function session() {
  let cookie = "";
  return async (op, fields) => {
    const r = await fetch("http://127.0.0.1:" + port + "/api/" + op, {
      headers: { "Content-Type": "application/json", cookie },
      method: fields ? "POST" : "GET",
      body: fields ? JSON.stringify(fields) : undefined,
    });
    if (!r.ok)
      throw Error("Demo setup failed at " + op + " (" + r.status + ")");
    if (r.headers.has("set-cookie"))
      cookie = r.headers.get("set-cookie").split(";")[0];
    return r.json();
  };
}
try {
  const admin = session();
  await admin("login", { email: "admin@example.test", password });
  const heads = [];
  const clubs = [
    [
      "Ayesha",
      "Creative Computing",
      "Technology",
      "Build playful apps and explore the intersection of art and code.",
    ],
    [
      "Hassan",
      "Frame Society",
      "Photography",
      "Meet other photographers for campus photo walks and exhibitions.",
    ],
    [
      "Sara",
      "Debating Union",
      "Speaking",
      "Practice public speaking and prepare for inter-university debates.",
    ],
    [
      "Ahmed",
      "Green Campus",
      "Environment",
      "Organize campus cleanups and tree planting days with local volunteers.",
    ],
  ];
  for (const [
    i,
    [name, societyName, category, description],
  ] of clubs.entries()) {
    const h = session();
    await h("signup", {
      name,
      societyName,
      category,
      description,
      email: "head" + i + "@example.test",
      password,
      role: "head",
    });
    const id = (await h("state")).societies.find(
      (x) => x.status === "pending",
    ).id;
    await admin("society-decision", { id, status: "approved" });
    heads.push(h);
  }
  await session()("signup", {
    name: "Tawassul",
    email: "student@example.test",
    password,
    role: "student",
  });
  const events = [
    [
      "Golden Hour Walk",
      "Library courtyard",
      "Bring a camera or a phone. We will explore portraits in natural light.",
    ],
    [
      "Open Mic Night",
      "Main auditorium",
      "Try a three-minute speech and get feedback from the debating team.",
    ],
  ];
  for (const [i, [title, location, description]] of events.entries()) {
    const date = new Date(Date.now() + 86400000 * (62 + i))
      .toISOString()
      .slice(0, 10);
    await heads[i + 1]("propose", { title, location, description, date });
    const id = (await admin("state")).events.find(
      (e) => e.status === "pending",
    ).id;
    await admin("event-decision", { id, status: "approved" });
  }
  await admin("announce", {
    title: "Spring societies fair",
    body: "Visit the main lawn on Friday to meet club organizers.",
    audience: "all",
  });
  console.log("SocioSphere demo at " + base);
  console.log(
    "Head       head0@example.test\nAdmin      admin@example.test\nStudent    student@example.test",
  );
  console.log("Temporary password for these demo accounts only   " + password);
  console.log(
    "Stopping this server clears the demo. Use npm start for persistent data.",
  );
  if (process.argv.includes("--check")) server.close();
} catch (err) {
  server.close();
  throw err;
}
