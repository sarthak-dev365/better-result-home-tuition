import { startEmailQueue } from "./services/email-queue.service.js";
import app from "./app.js";
import { env } from "./config/env.js";
import { pool } from "./config/db.js";
const server=app.listen(env.port,async()=>{try{await pool.query("SELECT 1");console.log(`BRHT API: http://localhost:${env.port}`);console.log("MySQL connection: OK");console.log("Admin revision: workspace-routing-014 | PID:",process.pid);startEmailQueue();}catch(e){console.error("MySQL connection failed:",e.message);}});
async function shutdown(){server.close(async()=>{await pool.end();process.exit(0);});}
process.on("SIGINT",shutdown);process.on("SIGTERM",shutdown);
