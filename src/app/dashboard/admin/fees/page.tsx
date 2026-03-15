import { prisma } from "@/lib/prisma";
import { TopNav } from "@/components/shared/TopNav";
import { auth } from "@/auth";
import { formatCurrency, formatDate, getFeeStatusColor } from "@/lib/utils";
import { DollarSign } from "lucide-react";

export default async function AdminFeesPage() {
  const session = await auth();
  const [fees, summary] = await Promise.all([
    prisma.fee.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        student: true,
        class: true,
      },
    }),
    prisma.fee.aggregate({
      _sum: { totalAmount: true, paidAmount: true },
      _count: { id: true },
    }),
  ]);

  const totalAmount = summary._sum.totalAmount ?? 0;
  const paidAmount = summary._sum.paidAmount ?? 0;
  const outstanding = totalAmount - paidAmount;

  return (
    <div>
      <TopNav title="Fee Management" subtitle="Track and manage student fees" userName={session?.user.name ?? ""} />
      <div className="page-body">
        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Total Expected", value: formatCurrency(totalAmount), color: "text-slate-900", bg: "bg-slate-50" },
            { label: "Total Collected", value: formatCurrency(paidAmount), color: "text-green-700", bg: "bg-green-50" },
            { label: "Outstanding", value: formatCurrency(outstanding), color: "text-red-700", bg: "bg-red-50" },
          ].map((s) => (
            <div key={s.label} className={`rounded-2xl p-5 ${s.bg} border border-opacity-20`}>
              <p className="text-sm text-slate-600 mb-1">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <div className="mt-2 h-1.5 bg-white/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-current rounded-full opacity-40"
                  style={{ width: s.label === "Total Collected" ? `${(paidAmount / totalAmount) * 100}%` : "100%" }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">All Fee Records</h3>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Term</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Balance</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {fees.map((fee) => (
                  <tr key={fee.id} className="hover:bg-slate-50 transition">
                    <td className="font-medium text-slate-900">{fee.student.name}</td>
                    <td><span className="badge bg-slate-100 text-slate-600">{fee.class.name}</span></td>
                    <td className="text-slate-600">{fee.term}</td>
                    <td className="font-medium">{formatCurrency(fee.totalAmount)}</td>
                    <td className="text-green-700 font-medium">{formatCurrency(fee.paidAmount)}</td>
                    <td className={fee.totalAmount - fee.paidAmount > 0 ? "text-red-600 font-medium" : "text-green-600 font-medium"}>
                      {formatCurrency(fee.totalAmount - fee.paidAmount)}
                    </td>
                    <td className="text-slate-500">{formatDate(fee.dueDate)}</td>
                    <td>
                      <span className={`badge ${getFeeStatusColor(fee.status)}`}>{fee.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {fees.length === 0 && (
            <div className="flex flex-col items-center py-16">
              <DollarSign className="w-10 h-10 text-slate-300 mb-3" />
              <p className="text-slate-500">No fee records found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
