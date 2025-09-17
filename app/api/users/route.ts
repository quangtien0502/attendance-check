import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/db";

// GET all users
export async function GET() {
  const db = readDB();
  return NextResponse.json(db.users);
}

// POST create new user
export async function POST(req: Request) {
  const body = await req.json();
  const db = readDB();

  const newUser = {
    id: Date.now(),
    ...body,
  };

  db.users.push(newUser);
  writeDB(db);

  return NextResponse.json(newUser, { status: 201 });
}
