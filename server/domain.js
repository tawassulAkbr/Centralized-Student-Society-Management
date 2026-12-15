import { randomBytes } from "node:crypto";

export function check(condition, message = "Access denied", status = 403) {
  if (!condition) throw Object.assign(new Error(message), { status });
}
export function field(value, max = 100, required = true) {
  check(
    typeof value === "string" &&
      (!required || value.trim()) &&
      value.trim().length <= max &&
      !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value),
    "Missing or invalid field (limit " + max + ").",
    400,
  );
  return value.trim();
}
export function email(value) {
  const result = field(value, 254).toLowerCase();
  check(
    /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(result),
    "Enter a valid email address.",
    400,
  );
  return result;
}
export function isoDate(s) {
  check(
    typeof s === "string" &&
      /^\d{4}-\d\d-\d\d$/.test(s) &&
      Number.isFinite(Date.parse(s)) &&
      new Date(s).toISOString().slice(0, 10) === s,
    "Enter a valid calendar date.",
    400,
  );
  return s;
}
const today = () =>
  new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
const identifier = (x) => {
  check(Number.isSafeInteger(x) && x > 0, "Invalid identifier.", 400);
  return x;
};
export function domain(db) {
  const run = (q, ...p) => db.prepare(q).run(...p);
  const all = (q, ...p) => db.prepare(q).all(...p);
  const one = (q, ...p) => db.prepare(q).get(...p);
  const row = (table, id) => {
    const item = one("SELECT * FROM " + table + " WHERE id=?", identifier(id));
    check(item, "Record not found.", 404);
    return item;
  };
  function transaction(fn) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = fn();
      db.exec("COMMIT");
      return result;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  const society = (id) => one("SELECT * FROM societies WHERE head=?", id);
  function team(name, uid, eid = null) {
    const tid = run(
      "INSERT INTO teams(name,owner,eid,invite) VALUES(?,?,?,?)",
      field(name, 80),
      uid,
      eid,
      randomBytes(16).toString("hex"),
    ).lastInsertRowid;
    run("INSERT INTO teammates VALUES(?,?)", tid, uid);
    return tid;
  }
  function signup(b, hash, google = null) {
    const role = b.role ?? "student";
    check(
      ["student", "head", "team"].includes(role),
      "Invalid signup role.",
      400,
    );
    const id = run(
      "INSERT INTO users(name,email,password,google,role,created) VALUES(?,?,?,?,?,?)",
      field(b.name),
      email(b.email),
      hash,
      google,
      role === "head" ? "head" : "student",
      Date.now(),
    ).lastInsertRowid;
    if (role === "head") {
      const n = Number(b.expected || 0);
      check(
        Number.isInteger(n) && n >= 0 && n <= 100000,
        "Invalid expected membership.",
        400,
      );
      run(
        "INSERT INTO societies(head,name,description,category,mentor,mentorEmail,expected,created) VALUES(?,?,?,?,?,?,?,?)",
        id,
        field(b.societyName),
        field(b.description, 2000),
        field(b.category || "General", 60),
        field(b.mentor || "", 100, false),
        b.mentorEmail ? email(b.mentorEmail) : null,
        n,
        Date.now(),
      );
    }
    if (role === "team") team(b.teamName, id);
    return id;
  }
  function state(u) {
    const uid = u.id,
      admin = u.role === "admin",
      own = society(uid),
      sid = own?.status === "approved" ? own.id : 0;
    const societies = all(
      `SELECT s.id,s.name,s.description,s.category,s.status,s.created,
      u.name AS presidentName, m.joined,m.favorite,m.duty,
      (SELECT count(*) FROM memberships WHERE sid=s.id AND joined=1) AS members
      ${admin ? ",s.mentor,s.mentorEmail,s.expected,u.email AS presidentEmail" : ""}
      FROM societies s JOIN users u ON s.head=u.id LEFT JOIN memberships m ON m.uid=? AND m.sid=s.id
      WHERE s.status='approved' OR s.head=? OR ? ORDER BY s.id DESC`,
      uid,
      uid,
      +admin,
    );
    const events = all(
      `SELECT e.*,s.name society,
      (SELECT count(*) FROM registrations r WHERE r.eid=e.id) AS attendees,
      EXISTS (SELECT 1 FROM registrations r WHERE r.uid=? AND r.eid=e.id) AS registered
      FROM events e JOIN societies s ON e.sid=s.id
      WHERE (e.status='approved' AND s.status='approved') OR ? OR e.sid=? ORDER BY e.date,e.id`,
      uid,
      +admin,
      sid,
    );
    const announcements = all(
      `SELECT a.*,u.name authorName,s.name society FROM announcements a JOIN users u ON u.id=a.author
      LEFT JOIN societies s ON a.sid=s.id WHERE ? OR a.author=? OR audience='all' OR (audience='heads' AND ?>0)
      OR (audience='members' AND EXISTS(SELECT 1 FROM memberships WHERE uid=? AND joined=1 AND sid=a.sid))
      ORDER BY a.id DESC`,
      +admin,
      uid,
      sid,
      uid,
    );
    const teams = all(
      `SELECT t.id,t.name,t.owner,t.eid,e.title,CASE WHEN t.owner=? THEN t.invite END invite
      FROM teams t JOIN teammates m ON m.tid=t.id LEFT JOIN events e ON e.id=t.eid WHERE m.uid=?`,
      uid,
      uid,
    );
    const people = all(
      `SELECT m.tid,u.name FROM teammates m JOIN users u ON m.uid=u.id
      WHERE m.tid IN(SELECT tid FROM teammates WHERE uid=?)`,
      uid,
    );
    const members = all(
      `SELECT m.uid,m.sid,m.duty,u.name,u.email FROM memberships m JOIN users u ON m.uid=u.id
      WHERE joined=1 AND (m.sid=? OR ?)`,
      sid,
      +admin,
    );
    const attendees = all(
      `SELECT r.eid,r.created,u.name,u.email,t.name AS team FROM registrations r
      JOIN events e ON e.id=r.eid JOIN users u ON u.id=r.uid LEFT JOIN teams t ON t.id=r.tid
      WHERE e.sid=? OR ? ORDER BY r.created`,
      sid,
      +admin,
    );
    const reports = all(
      `SELECT r.id,r.kind,r.status,r.body,r.created,s.name society,u.name,u.email
      FROM reports r JOIN societies s ON s.id=r.sid LEFT JOIN users u ON u.id=r.uid
      WHERE ? OR (r.kind='feedback' AND r.sid=?) ORDER BY r.id DESC`,
      +admin,
      sid,
    );
    const threads = all(
      `SELECT t.*,s.name society FROM threads t JOIN societies s ON t.sid=s.id
      WHERE ? OR s.head=? ORDER BY t.id DESC`,
      +admin,
      uid,
    );
    const replies = all(
      `SELECT r.thread,r.body,r.created,u.name FROM replies r JOIN threads t ON t.id=r.thread
      JOIN societies s ON t.sid=s.id JOIN users u ON u.id=r.uid WHERE ? OR s.head=? ORDER BY r.id`,
      +admin,
      uid,
    );
    const tasks = all(
      "SELECT id,body,done FROM tasks WHERE uid=? ORDER BY id DESC",
      uid,
    );
    const users = admin
      ? all("SELECT id,name,email,role,created FROM users ORDER BY id DESC")
      : [];
    return {
      me: {
        id: uid,
        name: u.name,
        email: u.email,
        role: u.role,
        sid,
        application: own?.status,
        profile: JSON.parse(u.profile),
        avatar: u.avatar,
      },
      societies,
      events,
      announcements,
      teams,
      people,
      members,
      attendees,
      reports,
      threads,
      replies,
      tasks,
      users,
      today: today(),
    };
  }
  function chat(uid, tid, before = Number.MAX_SAFE_INTEGER) {
    check(
      one(
        "SELECT 1 FROM teammates WHERE uid=? AND tid=?",
        uid,
        identifier(tid),
      ),
    );
    return all(
      `SELECT m.id,m.body,m.created,m.uid,u.name FROM messages m JOIN users u ON m.uid=u.id
      WHERE m.tid=? AND m.id<? ORDER BY m.id DESC LIMIT 100`,
      tid,
      identifier(before),
    ).reverse();
  }
  function act(u, op, b) {
    const uid = u.id,
      admin = u.role === "admin",
      student = u.role === "student",
      own = society(uid);
    const sid = own?.status === "approved" ? own.id : 0,
      now = Date.now();
    const text = () => field(b.body, 3000);
    const changes = (r) =>
      check(r.changes, "Already changed or not found.", 409);
    const approved = (id) => {
      const s = row("societies", id);
      check(s.status === "approved");
      return s;
    };
    const available = (id) => {
      const e = row("events", id);
      check(
        e.status === "approved" && e.date >= today(),
        "Registration is closed.",
        409,
      );
      approved(e.sid);
      return e;
    };
    function notify(id, title, body, closed = 0) {
      const thread = run(
        "INSERT INTO threads(sid,title,created,closed) VALUES(?,?,?,?)",
        id,
        title,
        now,
        closed,
      ).lastInsertRowid;
      run(
        "INSERT INTO replies(thread,uid,body,created) VALUES(?,?,?,?)",
        thread,
        uid,
        body,
        now,
      );
    }
    switch (op) {
      case "profile": {
        const p = {};
        for (const key of [
          "phone",
          "university",
          "department",
          "gender",
          "interests",
          "dob",
        ])
          p[key] = field(b[key] ?? "", 200, false);
        if (p.dob) check(isoDate(p.dob) <= today(), "Invalid birth date.", 400);
        p.notifications = !!b.notifications;
        const avatar = b.avatar === undefined ? u.avatar : b.avatar;
        if (avatar !== null) {
          check(
            typeof avatar === "string" &&
              avatar.length < 350000 &&
              /^data:image\/(png|jpeg);base64,[a-zA-Z0-9+/]+=*$/u.test(avatar),
            "Choose a PNG or JPEG under 250 KB.",
            400,
          );
          const bytes = Buffer.from(avatar.split(",")[1], "base64");
          check(
            bytes.length <= 256000 &&
              (avatar.startsWith("data:image/png")
                ? bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
                : bytes.subarray(0, 3).toString("hex") === "ffd8ff"),
            "Invalid image.",
            400,
          );
        }
        run(
          "UPDATE users SET name=?,profile=?,avatar=? WHERE id=?",
          field(b.name),
          JSON.stringify(p),
          avatar,
          uid,
        );
        break;
      }
      case "society-decision":
      case "event-decision": {
        check(admin);
        const isSoc = op === "society-decision",
          table = isSoc ? "societies" : "events",
          item = row(table, b.id);
        check(
          ["approved", "rejected"].includes(b.status),
          "Invalid decision.",
          400,
        );
        changes(
          run(
            "UPDATE " + table + " SET status=? WHERE id=? AND status='pending'",
            b.status,
            b.id,
          ),
        );
        notify(
          isSoc ? item.id : item.sid,
          isSoc ? "Society application" : "Event proposal",
          (item.name || item.title) + " was " + b.status + ".",
          1,
        );
        break;
      }
      case "membership":
      case "favorite": {
        check(student);
        approved(b.id);
        check(
          typeof b.enabled === "boolean",
          "Choose a membership state.",
          400,
        );
        run(
          "INSERT OR IGNORE INTO memberships(sid,uid) VALUES(?,?)",
          b.id,
          uid,
        );
        if (op === "favorite")
          run(
            "UPDATE memberships SET favorite=? WHERE sid=? AND uid=?",
            +b.enabled,
            b.id,
            uid,
          );
        else
          run(
            "UPDATE memberships SET joined=?, duty=CASE WHEN ? THEN duty ELSE NULL END WHERE sid=? AND uid=?",
            +b.enabled,
            +b.enabled,
            b.id,
            uid,
          );
        break;
      }
      case "duty":
        check(sid);
        changes(
          run(
            "UPDATE memberships SET duty=? WHERE sid=? AND uid=? AND joined=1",
            b.duty ? field(b.duty, 60) : null,
            sid,
            identifier(b.uid),
          ),
        );
        break;
      case "propose":
        check(sid);
        check(isoDate(b.date) >= today(), "Select today or a later date.", 400);
        run(
          "INSERT INTO events(sid,title,location,date,description,created) VALUES(?,?,?,?,?,?)",
          sid,
          field(b.title, 150),
          field(b.location, 150),
          b.date,
          field(b.description, 2000),
          now,
        );
        break;
      case "cancel-event": {
        const e = row("events", b.id);
        check(admin || e.sid === sid);
        changes(
          run(
            "UPDATE events SET status='cancelled' WHERE id=? AND status IN ('pending','approved')",
            e.id,
          ),
        );
        break;
      }
      case "register": {
        check(student);
        const e = available(b.id);
        const tid = field(b.teamName ?? "", 80, false)
          ? team(b.teamName, uid, e.id)
          : null;
        run("INSERT INTO registrations VALUES(?,?,?,?)", e.id, uid, tid, now);
        break;
      }
      case "create-team":
        check(student);
        team(b.teamName, uid);
        break;
      case "join-team": {
        check(student);
        const t = one(
          "SELECT * FROM teams WHERE invite=?",
          field(b.invite, 64),
        );
        check(t, "Invite not found.", 404);
        if (t.eid) available(t.eid);
        run("INSERT INTO teammates VALUES(?,?)", t.id, uid);
        if (t.eid)
          run(
            "INSERT INTO registrations VALUES(?,?,?,?)",
            t.eid,
            uid,
            t.id,
            now,
          );
        break;
      }
      case "renew-invite":
        changes(
          run(
            "UPDATE teams SET invite=? WHERE id=? AND owner=?",
            randomBytes(16).toString("hex"),
            identifier(b.id),
            uid,
          ),
        );
        break;
      case "message":
        check(
          one(
            "SELECT 1 FROM teammates WHERE tid=? AND uid=?",
            identifier(b.id),
            uid,
          ),
        );
        run(
          "INSERT INTO messages(tid,uid,body,created) VALUES(?,?,?,?)",
          b.id,
          uid,
          text(),
          now,
        );
        break;
      case "announce":
        check(admin || sid);
        check(
          ["all", admin ? "heads" : "members"].includes(b.audience),
          "Invalid audience.",
          400,
        );
        run(
          "INSERT INTO announcements(author,sid,title,body,audience,created) VALUES(?,?,?,?,?,?)",
          uid,
          sid || null,
          field(b.title, 150),
          text(),
          b.audience,
          now,
        );
        break;
      case "delete-announcement":
        check(admin || row("announcements", b.id).author === uid);
        run("DELETE FROM announcements WHERE id=?", identifier(b.id));
        break;
      case "feedback":
        check(student);
        approved(b.id);
        check(
          ["feedback", "report"].includes(b.kind),
          "Choose a feedback type.",
          400,
        );
        run(
          "INSERT INTO reports(sid,uid,kind,body,created) VALUES(?,?,?,?,?)",
          b.id,
          b.kind === "report" ? uid : null,
          b.kind,
          text(),
          now,
        );
        break;
      case "resolve-report":
        check(admin);
        changes(
          run(
            "UPDATE reports SET status='resolved' WHERE id=?",
            identifier(b.id),
          ),
        );
        break;
      case "delete-report":
        check(admin);
        changes(run("DELETE FROM reports WHERE id=?", identifier(b.id)));
        break;
      case "warning":
        check(admin);
        approved(b.id);
        notify(b.id, "Official warning", text());
        break;
      case "reply":
      case "read":
      case "resolve-thread": {
        const t = row("threads", b.id);
        check(admin || own?.id === t.sid);
        if (op === "read") {
          check(!admin);
          run("UPDATE threads SET unread=0 WHERE id=?", t.id);
          break;
        }
        check(!t.closed, "This conversation is closed.", 409);
        if (op === "resolve-thread") {
          check(admin);
          run("UPDATE threads SET closed=1 WHERE id=?", t.id);
          break;
        }
        run(
          "INSERT INTO replies(thread,uid,body,created) VALUES(?,?,?,?)",
          t.id,
          uid,
          text(),
          now,
        );
        run("UPDATE threads SET unread=? WHERE id=?", +admin, t.id);
        break;
      }
      case "task":
        run("INSERT INTO tasks(uid,body) VALUES(?,?)", uid, field(b.body, 200));
        break;
      case "toggle-task":
        changes(
          run(
            "UPDATE tasks SET done=1-done WHERE uid=? AND id=?",
            uid,
            identifier(b.id),
          ),
        );
        break;
      case "delete-task":
        changes(
          run("DELETE FROM tasks WHERE uid=? AND id=?", uid, identifier(b.id)),
        );
        break;
      default:
        check(false, "Unknown action.", 404);
    }
  }
  return { transaction, signup, act, state, chat, run, one };
}
