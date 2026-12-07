import http from "node:http";
import mongoose from "mongoose";
import { env } from "./config/env.js";
import { createApp } from "./app.js";
import { attachWebSocketServer } from "./ws/realtime.js";

async function main() {
  await mongoose.connect(env.MONGODB_URI);
  const app = createApp();
  const server = http.createServer(app);
  attachWebSocketServer(server);

  server.listen(env.PORT, () => {
    console.log(`ShipYard AI & MongoDB API listening on port ${env.PORT}`);
  });
}

main().catch((err) => {
  console.error("Failed to start ShipYard backend:", err);
  process.exit(1);
});
