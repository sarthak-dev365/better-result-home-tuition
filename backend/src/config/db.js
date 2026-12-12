
import mysql from "mysql2/promise";
import fs from "node:fs";
import { env } from "./env.js";

const caPath = process.env.DB_SSL_CA;
const caPem = process.env.DB_SSL_CA_PEM;

const ca = caPem
  ? caPem.replace(/\\n/g, "\n")
  : caPath
    ? fs.readFileSync(caPath, "utf8")
    : null;

if (!ca) {
  throw new Error("MySQL CA certificate is not configured.");
}

export const pool = mysql.createPool({
  ...env.db,

  ssl: {
    ca,
    rejectUnauthorized: true,

    // Railway MySQL auto-generated certificate does not
    // match the private DNS hostname.
    // CA certificate verification remains enabled.
    verifyIdentity: false,
  },

  waitForConnections: true,
  connectionLimit: env.db.connectionLimit,
  queueLimit: 0,
  timezone: "Z",
});

export async function query(sql, values = []) {
  const [rows] = await pool.execute(sql, values);
  return rows;
}

export async function transaction(fn) {
  const c = await pool.getConnection();

  try {
    await c.beginTransaction();

    const out = await fn(c);

    await c.commit();

    return out;
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
}
