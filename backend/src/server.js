
import { startEmailQueue } from "./services/email-queue.service.js";
import app from "./app.js";
import { env } from "./config/env.js";
import { pool } from "./config/db.js";

let server;
let stopEmailQueue = () => {};
let shuttingDown = false;

async function startServer() {
  try {
    // Verify database before starting HTTP server.
    await pool.query("SELECT 1");

    console.log("MySQL connection: OK");

    server = app.listen(env.port, "0.0.0.0", () => {
      console.log(`BRHT API listening on port ${env.port}`);
      console.log(
        "Admin revision: workspace-routing-014 | PID:",
        process.pid
      );

      stopEmailQueue = startEmailQueue();
    });

    server.on("error", async (error) => {
      console.error("HTTP server error:", error.message);
      await shutdown(1);
    });
  } catch (error) {
    console.error("Backend startup failed:", error.message);
    await pool.end();
    process.exit(1);
  }
}

async function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log("Shutting down BRHT backend...");

  stopEmailQueue();

  const timeout = setTimeout(() => {
    process.exit(1);
  }, 10000);

  timeout.unref();

  try {
    if (server?.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    await pool.end();

    clearTimeout(timeout);
    console.log("Backend shutdown completed.");
    process.exit(exitCode);
  } catch (error) {
    console.error("Shutdown error:", error.message);
    process.exit(1);
  }
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());

void startServer();
