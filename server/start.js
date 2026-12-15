import { createApp } from "./app.js";
const port = Number(process.env.PORT || 4000);
const server = await createApp();
server.listen(port, process.env.HOST || "127.0.0.1", () =>
  console.log(
    "SocioSphere running at " +
      (process.env.PUBLIC_URL || "http://localhost:" + port),
  ),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => server.close());
