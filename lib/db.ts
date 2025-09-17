// lib/db.ts
import fs from "fs";
import path from "path";

const dbPath = path.join(process.cwd(), "data", "db.json");

export function readDB() {
  if (!fs.existsSync(dbPath)) {
    // khởi tạo file nếu chưa có
    fs.writeFileSync(
      dbPath,
      JSON.stringify({ users: [], userRoles: [] }, null, 2),
      "utf-8"
    );
  }
  const data = fs.readFileSync(dbPath, "utf-8");
  return JSON.parse(data);
}

export function writeDB(data: any) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), "utf-8");
}
