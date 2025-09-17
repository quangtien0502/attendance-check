import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { verifyToken } from "@/lib/auth";

type Params = { params: { name: string } };

export async function GET(req: Request, { params }: Params) {
  const departmentName = params.name;
  // Lấy token
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Missing token" }, { status: 401 });
  }

  const token = authHeader.split(" ")[1];

  let payload: any;
  try {
    payload = verifyToken(token);
  } catch (e) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  const db = readDB();

  // Tìm roles của user từ db
  const userRoles = db.userRoles.filter(
    (r: any) => r.user_id === payload.userId
  );
  const permissions = userRoles.flatMap((r: any) => r.roles || []);

  // Check permission
  const requiredPermission = `read_${departmentName}`;
  if (!permissions.includes(requiredPermission)) {
    return NextResponse.json(
      { error: "Forbidden: insufficient permissions" },
      { status: 403 }
    );
  }

  // Trả về danh sách user trong department
  const usersInDept = db.users.filter(
    (u: any) => u.department_name === departmentName
  );

  return NextResponse.json({ department: departmentName, users: usersInDept });
}
