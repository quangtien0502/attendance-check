import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/db";

// GET all userRoles
export async function GET() {
  const db = readDB();
  return NextResponse.json(db.userRoles);
}

// POST create userRole with roles pattern
export async function POST(req: Request) {
  const body = await req.json();
  const db = readDB();

  const user = db.users.find((u: any) => u.id === body.user_id);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // chuyển permissions sang roles theo pattern
  const roles = (body.permissions || []).map(
    (p: string) => `${p.toLowerCase()}_${user.department_name.toLowerCase()}`
  );

  const newUserRole = {
    id: Date.now(),
    user_id: body.user_id,
    name: body.name,
    roles,
  };

  db.userRoles.push(newUserRole);
  writeDB(db);

  return NextResponse.json(newUserRole, { status: 201 });
}
