import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  STUDENT_COOKIE,
  TEACHER_COOKIE,
  verifyStudentToken,
  verifyTeacherToken,
} from "@/lib/portalSessionCookie";

export async function GET() {
  const cookieStore = await cookies();

  const teacherToken = cookieStore.get(TEACHER_COOKIE)?.value;
  const teacherSession = await verifyTeacherToken(teacherToken);
  if (teacherSession) {
    return NextResponse.json(
      {
        session: {
          role: teacherSession.role,
          name: teacherSession.name,
          email: teacherSession.email,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const studentToken = cookieStore.get(STUDENT_COOKIE)?.value;
  const studentSession = await verifyStudentToken(studentToken);

  return NextResponse.json(
    { session: studentSession },
    { headers: { "Cache-Control": "no-store" } }
  );
}
