import "dotenv/config";
import readline from "node:readline/promises";
import {stdin as input,stdout as output} from "node:process";
import bcrypt from "bcryptjs";
import {pool} from "../src/config/db.js";
const rl=readline.createInterface({input,output});
try{const [[row]]=await pool.query('SELECT COUNT(*) total FROM admins');if(Number(row.total)!==0)throw new Error('Admin already exists. Use scripts/recover-admin.js for recovery.');const name=(await rl.question("Admin name: ")).trim(),email=(await rl.question("Admin email: ")).trim().toLowerCase(),password=await rl.question("Admin password (minimum 12 characters): ");if(name.length<2||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<12)throw new Error("Valid name/email and password of at least 12 characters required.");const hash=await bcrypt.hash(password,12);await pool.execute("INSERT INTO admins(name,email,password_hash,role) VALUES(?,?,?,'super_admin')",[name,email,hash]);console.log("Super admin created.");}catch(e){console.error(e.message);process.exitCode=1;}finally{rl.close();await pool.end();}
