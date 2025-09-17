import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/db";

type Params = { params: { id: string } };

// 🟢 GET user by ID
export async function GET(req: Request, { params }: Params) {
  const db = readDB();
  const user = db.users.find((u: any) => u.id === Number(params.id));

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json(user);
}

// 🟡 PUT update user by ID
export async function PUT(req: Request, { params }: Params) {
  const db = readDB();
  const idx = db.users.findIndex((u: any) => u.id === Number(params.id));

  if (idx === -1) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const body = await req.json();
  db.users[idx] = { ...db.users[idx], ...body };

  writeDB(db);
  return NextResponse.json(db.users[idx]);
}

// 🔴 DELETE user by ID
export async function DELETE(req: Request, { params }: Params) {
  const db = readDB();
  const id = Number(params.id);

  const user = db.users.find((u: any) => u.id === id);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // xoá user
  db.users = db.users.filter((u: any) => u.id !== id);

  // optional: xoá luôn userRoles liên quan
  db.userRoles = db.userRoles.filter((ur: any) => ur.user_id !== id);

  writeDB(db);

  return NextResponse.json({ success: true, deletedUserId: id });
}
