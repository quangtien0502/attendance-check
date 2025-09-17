// app/api/auth/register/route.ts
import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json();
  const { name, department_name, password } = body;

  if (!name || !department_name || !password) {
    return NextResponse.json(
      { error: "Missing name/department_name/password" },
      { status: 400 }
    );
  }

  const db = readDB();

  // (Optional) check duplicate by name (or email if you add)
  const exists = db.users.find((u: any) => u.name === name);
  if (exists) {
    return NextResponse.json({ error: "User already exists" }, { status: 409 });
  }

  const hashed = await hashPassword(password);

  const newUser = {
    id: Date.now(), // simple id generator
    name,
    department_name,
    password: hashed,
  };

  db.users.push(newUser);
  writeDB(db);

  // trả về user nhưng không expose password
  const { password: _pw, ...safeUser } = newUser;

  return NextResponse.json(safeUser, { status: 201 });
}
