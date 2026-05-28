import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  BarChart3,
  IndianRupee,
  Users,
  UserCheck,
  TrendingUp,
  AlertTriangle,
  Download,
  Calendar,
  DollarSign
} from 'lucide-react';

export const Reports = () => {
  const {
    students,
    teachers,
    fees,
    salaryPayments,
    batches
  } = useApp();

  const [activeReportTab, setActiveReportTab] = useState('monthly'); // monthly / students / teachers
  const currentMonth = '2026-05';
  const displayMonthName = 'May 2026';

  // --- Compute Monthly Fees Collection Report ---
  // Group fees by month
  const monthlySummaryMap = fees.reduce((acc, fee) => {
    const month = fee.month;
    if (!acc[month]) {
      acc[month] = { month, target: 0, collected: 0, pending: 0 };
    }
    acc[month].target += Number(fee.amount_due);
    acc[month].collected += Number(fee.amount_paid);
    acc[month].pending += (Number(fee.amount_due) - Number(fee.amount_paid));
    return acc;
  }, {});

  const monthlySummaryList = Object.values(monthlySummaryMap).sort((a, b) => b.month.localeCompare(a.month));

  // --- Compute Student-wise Fee Summary ---
  const studentFeeSummary = students
    .filter(s => s.status === 'active')
    .map(student => {
      const studentFees = fees.filter(f => f.student_id === student.id);
      const totalDue = studentFees.reduce((sum, f) => sum + Number(f.amount_due), 0);
      const totalPaid = studentFees.reduce((sum, f) => sum + Number(f.amount_paid), 0);
      const pendingBalance = totalDue - totalPaid;

      return {
        student,
        totalDue,
        totalPaid,
        pendingBalance
      };
    })
    .sort((a, b) => b.pendingBalance - a.pendingBalance);

  // --- Compute Teacher Salary Summary ---
  const teacherSalarySummary = teachers
    .filter(t => t.status === 'active')
    .map(teacher => {
      const isPaidThisMonth = salaryPayments.some(p => p.teacher_id === teacher.id && p.month === currentMonth);
      const yearToDatePayments = salaryPayments.filter(p => p.teacher_id === teacher.id);
      const totalDisbursed = yearToDatePayments.reduce((sum, p) => sum + Number(p.amount_paid), 0);

      return {
        teacher,
        isPaidThisMonth,
        totalDisbursed,
        payoutCount: yearToDatePayments.length
      };
    });

  // Export mock trigger
  const handleExport = (reportType) => {
    alert(`Exporting ${reportType} report as CSV... This handles backend download packaging in production.`);
  };

  return (
    <div className="flex flex-col gap-6 fade-in font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Financial Reports & Auditing</h1>
          <p className="text-slate-500 text-sm">Download fee collection summaries, track outstanding student balances, and audit teacher payroll schedules.</p>
        </div>
        <button
          onClick={() => handleExport(activeReportTab)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 active:scale-95 transition-all text-slate-300 hover:text-white font-semibold text-sm rounded-xl border border-slate-700 shrink-0 self-start sm:self-auto shadow-sm"
        >
          <Download className="w-4 h-4" />
          Export CSV Report
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border border-slate-100 p-1 rounded-xl w-fit shadow-sm gap-1">
        <button
          onClick={() => setActiveReportTab('monthly')}
          className={`px-4 py-2 rounded-lg font-bold text-xs transition-all ${
            activeReportTab === 'monthly' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Monthly Collections
        </button>
        <button
          onClick={() => setActiveReportTab('students')}
          className={`px-4 py-2 rounded-lg font-bold text-xs transition-all ${
            activeReportTab === 'students' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Student Balances
        </button>
        <button
          onClick={() => setActiveReportTab('teachers')}
          className={`px-4 py-2 rounded-lg font-bold text-xs transition-all ${
            activeReportTab === 'teachers' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Faculty Payouts
        </button>
      </div>

      {/* Tab Content 1: Monthly Collections */}
      {activeReportTab === 'monthly' && (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Monthly Billing Performance</h3>
              <p className="text-slate-400 text-xs mt-0.5">Overview of targeted vs collected cashflow per month</p>
            </div>
            <BarChart3 className="w-5 h-5 text-slate-300" />
          </div>

          <div className="overflow-x-auto">
            {monthlySummaryList.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Month Cycle</th>
                    <th className="pb-3 font-semibold">Total Targeted (₹)</th>
                    <th className="pb-3 font-semibold">Collected Amount (₹)</th>
                    <th className="pb-3 font-semibold">Uncollected Outstanding (₹)</th>
                    <th className="pb-3 text-right font-semibold">Performance Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlySummaryList.map((row) => {
                    const rate = row.target > 0 ? Math.round((row.collected / row.target) * 100) : 0;
                    return (
                      <tr key={row.month} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 text-sm font-bold text-slate-800">{row.month}</td>
                        <td className="py-4 text-xs font-semibold text-slate-600">₹{row.target.toLocaleString('en-IN')}</td>
                        <td className="py-4 text-xs font-semibold text-emerald-600 font-sans">₹{row.collected.toLocaleString('en-IN')}</td>
                        <td className="py-4 text-xs font-semibold text-rose-600 font-sans">₹{row.pending.toLocaleString('en-IN')}</td>
                        <td className="py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs font-bold text-slate-700">{rate}%</span>
                            <div className="w-20 bg-slate-100 h-2 rounded-full overflow-hidden shrink-0 border border-slate-200/50">
                              <div
                                className={`h-full rounded-full ${rate >= 80 ? 'bg-emerald-500' : rate >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`}
                                style={{ width: `${rate}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400 text-sm">
                No monthly billing records logged.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab Content 2: Student Fee Ledger Balances */}
      {activeReportTab === 'students' && (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Active Student Balance Sheets</h3>
              <p className="text-slate-400 text-xs mt-0.5">Sum total of dues billed vs paid per student</p>
            </div>
            <Users className="w-5 h-5 text-slate-300" />
          </div>

          <div className="overflow-x-auto">
            {studentFeeSummary.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Student Name</th>
                    <th className="pb-3 font-semibold">Enrolled Class</th>
                    <th className="pb-3 font-semibold">Total Billed Dues (₹)</th>
                    <th className="pb-3 font-semibold">Total Paid (₹)</th>
                    <th className="pb-3 font-semibold">Outstanding Balance (₹)</th>
                    <th className="pb-3 text-right font-semibold">Account State</th>
                  </tr>
                </thead>
                <tbody>
                  {studentFeeSummary.map((row) => {
                    const hasDues = row.pendingBalance > 0;
                    return (
                      <tr key={row.student.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                        <td className="py-4">
                          <span className="font-bold text-slate-800 text-sm block">{row.student.name}</span>
                          <span className="text-[10px] text-slate-400">Parent: {row.student.parent_name} • {row.student.phone}</span>
                        </td>
                        <td className="py-4">
                          <span className="text-xs text-slate-600 font-semibold capitalize bg-slate-100 border border-slate-200/50 px-2 py-0.5 rounded">
                            {row.student.standard}
                          </span>
                        </td>
                        <td className="py-4 text-xs font-semibold text-slate-600">₹{row.totalDue.toLocaleString('en-IN')}</td>
                        <td className="py-4 text-xs font-semibold text-emerald-600">₹{row.totalPaid.toLocaleString('en-IN')}</td>
                        <td className="py-4 text-xs font-bold text-rose-600">₹{row.pendingBalance.toLocaleString('en-IN')}</td>
                        <td className="py-4 text-right">
                          {hasDues ? (
                            <span className="inline-flex items-center gap-0.5 text-xs text-rose-500 font-bold">
                              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> Arrears
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 text-xs text-emerald-600 font-bold">
                              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> Cleared
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400 text-sm">
                No active students registered in reports.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab Content 3: Faculty Salaries payroll summary */}
      {activeReportTab === 'teachers' && (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Faculty Payroll Ledger</h3>
              <p className="text-slate-400 text-xs mt-0.5">Summary of faculty payouts and disbursements for active month</p>
            </div>
            <UserCheck className="w-5 h-5 text-slate-300" />
          </div>

          <div className="overflow-x-auto">
            {teacherSalarySummary.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Teacher Name</th>
                    <th className="pb-3 font-semibold">Subject Specialization</th>
                    <th className="pb-3 font-semibold">Base Salary Rate (₹)</th>
                    <th className="pb-3 font-semibold">YTD Disbursed (₹)</th>
                    <th className="pb-3 font-semibold">Payouts Count</th>
                    <th className="pb-3 text-right font-semibold">Status ({currentMonth})</th>
                  </tr>
                </thead>
                <tbody>
                  {teacherSalarySummary.map((row) => (
                    <tr key={row.teacher.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                      <td className="py-4">
                        <span className="font-bold text-slate-800 text-sm block">{row.teacher.name}</span>
                        <span className="text-[10px] text-slate-400">Phone: {row.teacher.phone} • joined: {row.teacher.join_date}</span>
                      </td>
                      <td className="py-4 text-xs font-semibold text-slate-600">{row.teacher.subject}</td>
                      <td className="py-4 text-xs font-bold text-slate-800">₹{Number(row.teacher.salary_amount).toLocaleString('en-IN')}</td>
                      <td className="py-4 text-xs font-semibold text-emerald-600">₹{row.totalDisbursed.toLocaleString('en-IN')}</td>
                      <td className="py-4 text-xs font-bold text-slate-500">{row.payoutCount} months</td>
                      <td className="py-4 text-right">
                        {row.isPaidThisMonth ? (
                          <span className="inline-flex items-center gap-0.5 text-xs text-emerald-600 font-bold bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">
                            Credited
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-xs text-rose-500 font-bold bg-rose-50 border border-rose-100 px-2 py-0.5 rounded">
                            Pending
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400 text-sm">
                No active faculty members in directory.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
