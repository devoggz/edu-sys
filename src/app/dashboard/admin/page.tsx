import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { TopNav } from "@/components/shared/TopNav";
import { StatCard } from "@/components/shared/StatCard";
import { AdminOverviewCharts } from "@/components/admin/AdminOverviewCharts";
import { RecentNotifications } from "@/components/admin/RecentNotifications";
import { RecentStudents } from "@/components/admin/RecentStudents";
import { Users, GraduationCap, School, BookMarked, DollarSign, Bell } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

async function getAdminStats() {
  const [teachers, students, classes, subjects, fees, notifications, unread] = await Promise.all([
    prisma.teacher.count(),
    prisma.student.count({ where: { isActive: true } }),
    prisma.class.count(),
    prisma.subject.count(),
    prisma.fee.aggregate({ _sum: { totalAmount: true, paidAmount: true } }),
    prisma.notification.count(),
    prisma.userNotification.count({ where: { isRead: false } }),
  ]);

  const totalFees = fees._sum.totalAmount ?? 0;
  const paidFees = fees._sum.paidAmount ?? 0;

  return { teachers, students, classes, subjects, totalFees, paidFees, notifications, unread };
}

async function getRecentData() {
  const [recentStudents, recentNotifications, feesByStatus] = await Promise.all([
    prisma.student.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { class: true, parent: { include: { user: true } } },
    }),
    prisma.notification.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { sender: true, class: true },
    }),
    prisma.fee.groupBy({
      by: ["status"],
      _count: { id: true },
      _sum: { totalAmount: true, paidAmount: true },
    }),
  ]);
  return { recentStudents, recentNotifications, feesByStatus };
}

export default async function AdminDashboard() {
  const session = await auth();
  const [stats, recent] = await Promise.all([getAdminStats(), getRecentData()]);

  return (
    <div>
      <TopNav
        title="Dashboard"
        subtitle={`Welcome back, ${session?.user.name?.split(" ")[0]}`}
        userName={session?.user.name ?? "Admin"}
        unreadCount={stats.unread}
      />

      <div className="page-body">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard
            title="Teachers"
            value={stats.teachers}
            icon={Users}
            iconColor="text-violet-600"
            iconBg="bg-violet-50"
            trend={{ value: 5, label: "vs last term" }}
          />
          <StatCard
            title="Students"
            value={stats.students}
            icon={GraduationCap}
            iconColor="text-blue-600"
            iconBg="bg-blue-50"
            trend={{ value: 12, label: "vs last term" }}
          />
          <StatCard
            title="Classes"
            value={stats.classes}
            icon={School}
            iconColor="text-emerald-600"
            iconBg="bg-emerald-50"
          />
          <StatCard
            title="Subjects"
            value={stats.subjects}
            icon={BookMarked}
            iconColor="text-orange-600"
            iconBg="bg-orange-50"
          />
          <StatCard
            title="Fee Collection"
            value={formatCurrency(stats.paidFees)}
            subtitle={`of ${formatCurrency(stats.totalFees)}`}
            icon={DollarSign}
            iconColor="text-green-600"
            iconBg="bg-green-50"
          />
          <StatCard
            title="Notifications"
            value={stats.notifications}
            icon={Bell}
            iconColor="text-rose-600"
            iconBg="bg-rose-50"
          />
        </div>

        {/* Charts Row */}
        <AdminOverviewCharts feesByStatus={recent.feesByStatus} />

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentStudents students={recent.recentStudents} />
          <RecentNotifications notifications={recent.recentNotifications} />
        </div>
      </div>
    </div>
  );
}
