import fs from "node:fs";
import { pool } from "./database.js";

const sql = fs.readFileSync("src/config/schema.sql", "utf8").replace(/^\uFEFF/, "");
await pool.query(sql);
await pool.end();
console.log("Tables ready");
