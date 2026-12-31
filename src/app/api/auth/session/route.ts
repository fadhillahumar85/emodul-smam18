import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { STUDENT_COOKIE, verifyStudentToken } from "@/lib/studentSession";
import { getVerifiedTeacherSession } from "@/lib/supabase/server";

export async function GET() {
  const teacherSession = await getVerifiedTeacherSession();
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

  const cookieStore = await cookies();
  const studentToken = cookieStore.get(STUDENT_COOKIE)?.value;
  const studentSession = await verifyStudentToken(studentToken);

  return NextResponse.json(
    { session: studentSession },
    { headers: { "Cache-Control": "no-store" } }
  );
}
