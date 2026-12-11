import path from "node:path";
import { mkdir, open } from "node:fs/promises";
import { env } from "../config/env.js";
export const recoveryDirectory=path.join(path.dirname(env.uploadDir),".document-recovery");
export async function recordUploadIntent(referenceCode,identity){
 if (!/^TCH-[A-Z0-9]{1,32}-[A-Z0-9]{1,32}$/.test(referenceCode)) throw new Error("Invalid recovery reference");
 await mkdir(recoveryDirectory,{recursive:true,mode:0o700});
 const handle=await open(path.join(recoveryDirectory,referenceCode+".jsonl"),"a",0o600);
 try {await handle.writeFile(JSON.stringify({referenceCode,identity,createdAt:new Date().toISOString()})+"\n");await handle.sync();} finally {await handle.close();}
}
