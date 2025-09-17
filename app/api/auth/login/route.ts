// app/api/auth/login/route.ts
import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { comparePassword, signToken } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json();
  const { name, password } = body;

  if (!name || !password) {
    return NextResponse.json(
      { error: "Missing name/password" },
      { status: 400 }
    );
  }

  const db = readDB();
  const user = db.users.find((u: any) => u.name === name);

  if (!user) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const ok = await comparePassword(password, user.password || "");
  if (!ok) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  // (Optional) lấy roles của user từ db.userRoles
  const ur = db.userRoles.filter((r: any) => r.user_id === user.id);
  const rolesFlat = ur.flatMap((r: any) => r.roles || []);

  // payload token
  const payload = {
    userId: user.id,
    name: user.name,
    department_name: user.department_name,
    roles: rolesFlat,
  };

  const token = signToken(payload);

  // trả về token và user info (không có password)
  const { password: _pw, ...safeUser } = user;

  return NextResponse.json({ token, user: safeUser });
}
