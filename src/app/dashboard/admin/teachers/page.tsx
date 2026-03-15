import { prisma } from "@/lib/prisma";
import { TopNav } from "@/components/shared/TopNav";
import { auth } from "@/auth";
import { getInitials, formatDate } from "@/lib/utils";
import { Users } from "lucide-react";
import Link from "next/link";

export default async function AdminTeachersPage() {
  const session = await auth();
  const teachers = await prisma.teacher.findMany({
    orderBy: { user: { name: "asc" } },
    include: {
      user: true,
      classes: true,
      subjects: { include: { subject: true } },
    },
  });

  return (
    <div>
      <TopNav
        title="Teachers"
        subtitle={`${teachers.length} staff members`}
        userName={session?.user.name ?? ""}
      />
      <div className="page-body">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
          {teachers.map((t) => (
            <Link key={t.id} href={`/dashboard/admin/teachers/${t.id}`}>
              <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition cursor-pointer hover:border-violet-200">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-violet-400 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {getInitials(t.user.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900 truncate">
                      {t.user.name}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">
                      {t.user.email}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {t.department ?? "General"}
                    </p>
                  </div>
                  <span className="badge bg-violet-50 text-violet-700 flex-shrink-0">
                    {t.employeeId}
                  </span>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                    <div>
                      <p className="text-xs text-slate-400">Classes</p>
                      <p className="font-semibold text-slate-800">
                        {t.classes.length}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Qualification</p>
                      <p className="font-medium text-slate-700 text-xs truncate">
                        {t.qualification ?? "—"}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1.5">Subjects</p>
                    <div className="flex flex-wrap gap-1">
                      {t.subjects.map((ts) => (
                        <span
                          key={ts.subjectId}
                          className="badge bg-blue-50 text-blue-700 text-xs"
                        >
                          {ts.subject.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Joined {formatDate(t.joinDate)}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                    <span className="text-xs text-slate-500">Active</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {teachers.length === 0 && (
          <div className="flex flex-col items-center py-16 bg-white rounded-2xl border border-slate-100">
            <Users className="w-10 h-10 text-slate-300 mb-3" />
            <p className="text-slate-500 font-medium">No teachers found</p>
          </div>
        )}
      </div>
    </div>
  );
}
