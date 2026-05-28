import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Users,
  GraduationCap,
  IndianRupee,
  AlertCircle,
  ArrowUpRight,
  TrendingUp,
  MessageSquare,
  DollarSign,
  Briefcase
} from 'lucide-react';

export const Dashboard = () => {
  const {
    students,
    teachers,
    fees,
    salaryPayments,
    saveFeeRecord,
    saveSalaryPayment,
    logMessage,
    setActiveTab,
    addToast
  } = useApp();

  const [payingSalaryTeacher, setPayingSalaryTeacher] = useState(null);
  const [salaryNotes, setSalaryNotes] = useState('');
  const [isSubmittingSalary, setIsSubmittingSalary] = useState(false);

  // Active month calculation based on current time (May 2026)
  const currentMonth = '2026-05';
  const displayMonthName = 'May 2026';

  // --- 1. Metric Calculations ---
  const totalStudents = students.filter(s => s.status === 'active').length;
  const totalTeachers = teachers.filter(t => t.status === 'active').length;

  // Fees collected this month
  const feesThisMonth = fees.filter(f => f.month === currentMonth);
  const feesCollectedThisMonth = feesThisMonth.reduce((sum, f) => sum + Number(f.amount_paid), 0);

  // Total Outstanding Fees
  const totalPendingFees = fees
    .filter(f => f.status !== 'paid')
    .reduce((sum, f) => sum + (Number(f.amount_due) - Number(f.amount_paid)), 0);

  // --- 2. Students with Fees Due Today or Overdue ---
  // Any fee that is pending or partial
  const overdueFeesList = fees
    .filter(f => f.status !== 'paid')
    .map(f => {
      const student = students.find(s => s.id === f.student_id);
      return {
        ...f,
        studentName: student ? student.name : 'Unknown Student',
        studentPhone: student ? student.whatsapp_number : '',
        parentName: student ? student.parent_name : '',
        standard: student ? student.standard : '',
        pendingAmount: Number(f.amount_due) - Number(f.amount_paid)
      };
    })
    .filter(f => f.studentPhone) // Only include existing students
    .slice(0, 5); // Quick view shows top 5

  // --- 3. Upcoming Teacher Salary Payments Due ---
  // Teachers who haven't been paid for this month
  const unpaidTeachers = teachers
    .filter(t => t.status === 'active')
    .filter(t => {
      const paid = salaryPayments.find(p => p.teacher_id === t.id && p.month === currentMonth);
      return !paid;
    });

  // --- 4. Messaging Trigger ---
  const sendWhatsAppReminder = (item) => {
    const formatMonthString = (monthStr) => {
      if (!monthStr) return '';
      return monthStr.split(/[,\s]+/)
        .map(m => m.trim())
        .filter(Boolean)
        .sort() // Chronological sort since YYYY-MM strings sort naturally
        .map(trimmed => {
          const parts = trimmed.split('-');
          if (parts.length !== 2) return trimmed;
          const [year, month] = parts;
          const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
          ];
          const monthIdx = parseInt(month, 10) - 1;
          if (monthIdx >= 0 && monthIdx < 12) {
            return `${monthNames[monthIdx]} ${year}`;
          }
          return trimmed;
        }).join(', ');
    };

    const formattedMonth = formatMonthString(item.month);
    const message = `Dear ${item.parentName || 'Parent'}, this is a friendly reminder that the tuition fee of ₹${item.pendingAmount} for ${item.studentName} for the month of ${formattedMonth} is pending. Please clear it soon. - Rize Academy\n\nप्रिय ${item.parentName || 'अभिभावक'}, यह एक विनम्र अनुस्मारक है कि ${item.studentName} की ${formattedMonth} महीने की ₹${item.pendingAmount} फीस बकाया है। कृपया इसे जल्द भुगतान करें। - राइज़ एकेडमी`;
    const digits = item.studentPhone.replace(/\D/g, '');
    const cleanNumber = digits.length === 10 ? `91${digits}` : digits;
    const encodedText = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedText}`;

    // Open WhatsApp
    window.open(whatsappUrl, '_blank');

    // Log the message in Supabase Messages Log
    logMessage({
      recipient_type: 'student',
      recipient_id: item.student_id,
      message_text: message,
      channel: 'whatsapp',
      status: 'sent'
    });

    addToast(`WhatsApp reminder opened for ${item.studentName}`, 'success');
  };

  // --- 5. Quick Pay Salary Action ---
  const handlePaySalarySubmit = async (e) => {
    e.preventDefault();
    if (!payingSalaryTeacher) return;

    setIsSubmittingSalary(true);
    const success = await saveSalaryPayment({
      teacher_id: payingSalaryTeacher.id,
      month: currentMonth,
      amount_paid: payingSalaryTeacher.salary_amount,
      payment_date: new Date().toISOString().split('T')[0],
      notes: salaryNotes || `Salary paid for ${displayMonthName}`
    });

    if (success) {
      setPayingSalaryTeacher(null);
      setSalaryNotes('');
    }
    setIsSubmittingSalary(false);
  };

  return (
    <div className="flex flex-col gap-6 fade-in">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Institute Dashboard</h1>
          <p className="text-slate-500 text-sm">Welcome back! Here is an overview of Rize Academy today.</p>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Current Month</span>
          <p className="text-slate-800 font-bold text-sm bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-1 mt-0.5">
            {displayMonthName}
          </p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Total Students */}
        <div
          onClick={() => setActiveTab('Students')}
          className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-1">
              <span className="text-slate-400 text-sm font-medium">Total Active Students</span>
              <span className="text-3xl font-extrabold text-slate-800">{totalStudents}</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-xs font-semibold text-emerald-600">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Fully enrolled & active</span>
          </div>
        </div>

        {/* Card 2: Total Teachers */}
        <div
          onClick={() => setActiveTab('Teachers')}
          className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-1">
              <span className="text-slate-400 text-sm font-medium">Total Active Faculty</span>
              <span className="text-3xl font-extrabold text-slate-800">{totalTeachers}</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <GraduationCap className="w-6 h-6" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-xs font-semibold text-slate-500">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            <span>Assigned across batches</span>
          </div>
        </div>

        {/* Card 3: Fees Collected This Month */}
        <div
          onClick={() => setActiveTab('Fees')}
          className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-1">
              <span className="text-slate-400 text-sm font-medium">Collected ({displayMonthName})</span>
              <span className="text-3xl font-extrabold text-slate-800">₹{feesCollectedThisMonth.toLocaleString('en-IN')}</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <IndianRupee className="w-6 h-6" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-xs font-semibold text-emerald-600">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Current month cashflow</span>
          </div>
        </div>

        {/* Card 4: Outstanding Fees */}
        <div
          onClick={() => setActiveTab('Fees')}
          className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-1">
              <span className="text-slate-400 text-sm font-medium">Pending Dues Total</span>
              <span className="text-3xl font-extrabold text-rose-600">₹{totalPendingFees.toLocaleString('en-IN')}</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:bg-rose-600 group-hover:text-white transition-colors">
              <AlertCircle className="w-6 h-6" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-xs font-semibold text-rose-500">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Requires instant collection</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Dues List vs Salary Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dues List */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Urgent Fee Dues</h3>
              <p className="text-slate-400 text-xs mt-0.5">List of students with pending balances</p>
            </div>
            <button
              onClick={() => setActiveTab('Fees')}
              className="text-indigo-600 hover:text-indigo-700 text-xs font-semibold hover:underline"
            >
              View All Fees
            </button>
          </div>

          <div className="overflow-x-auto">
            {overdueFeesList.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Student</th>
                    <th className="pb-3 font-semibold">Class</th>
                    <th className="pb-3 font-semibold">Month</th>
                    <th className="pb-3 font-semibold">Outstanding</th>
                    <th className="pb-3 text-right font-semibold">Reminder</th>
                  </tr>
                </thead>
                <tbody>
                  {overdueFeesList.map((item) => (
                    <tr key={item.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5">
                        <div className="font-semibold text-slate-800 text-sm">{item.studentName}</div>
                        <div className="text-[10px] text-slate-400">Parent: {item.parentName}</div>
                      </td>
                      <td className="py-3.5">
                        <span className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded font-medium capitalize">
                          {item.standard}
                        </span>
                      </td>
                      <td className="py-3.5 text-xs font-medium text-slate-600">{item.month}</td>
                      <td className="py-3.5 text-xs font-bold text-rose-600">₹{item.pendingAmount}</td>
                      <td className="py-3.5 text-right">
                        <button
                          onClick={() => sendWhatsAppReminder(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-600 border border-emerald-200 hover:border-emerald-600 text-emerald-700 hover:text-white rounded-lg font-medium text-xs transition-all shadow-sm active:scale-95"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Remind
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400 text-sm">
                <Users className="w-8 h-8 text-slate-300 mb-2" />
                All dues cleared! Great job.
              </div>
            )}
          </div>
        </div>

        {/* Salary Reminders */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Salary Due</h3>
              <p className="text-slate-400 text-xs mt-0.5">Faculty pending payouts for {displayMonthName}</p>
            </div>
          </div>

          <div className="flex flex-col gap-4 flex-1 overflow-y-auto">
            {unpaidTeachers.length > 0 ? (
              unpaidTeachers.map((teacher) => (
                <div
                  key={teacher.id}
                  className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl hover:shadow-sm transition-all"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-slate-800 text-sm">{teacher.name}</span>
                    <span className="text-[10px] text-indigo-600 font-semibold">{teacher.subject}</span>
                    <span className="text-[10px] text-slate-400">Due Date: Day {teacher.salary_due_date}</span>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="text-sm font-extrabold text-slate-800">₹{Number(teacher.salary_amount).toLocaleString('en-IN')}</span>
                    <button
                      onClick={() => setPayingSalaryTeacher(teacher)}
                      className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all text-white font-medium text-xs rounded-lg shadow-sm shadow-indigo-600/10"
                    >
                      Pay Salary
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400 text-sm flex-1">
                <DollarSign className="w-8 h-8 text-slate-300 mb-2" />
                All faculty salaries paid!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pay Salary Modal Form */}
      {payingSalaryTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative">
            <h3 className="text-lg font-bold text-slate-800 mb-1">Process Salary Payout</h3>
            <p className="text-xs text-slate-500 mb-4">
              Logging salary payment for <strong>{payingSalaryTeacher.name}</strong> for {displayMonthName}.
            </p>

            <form onSubmit={handlePaySalarySubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Salary Payout Amount (₹)</label>
                <input
                  type="text"
                  disabled
                  value={`₹${payingSalaryTeacher.salary_amount.toLocaleString('en-IN')}`}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm font-bold focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Transaction Notes / Reference</label>
                <textarea
                  placeholder="e.g. Paid via GPay / NEFT Bank Transfer Ref: #12345"
                  value={salaryNotes}
                  onChange={(e) => setSalaryNotes(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-all resize-none h-20"
                />
              </div>

              <div className="flex gap-3 justify-end mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setPayingSalaryTeacher(null);
                    setSalaryNotes('');
                  }}
                  className="px-4 py-2 border border-slate-200 text-slate-600 font-medium text-xs rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingSalary}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 transition-colors text-white font-semibold text-xs rounded-xl shadow-md disabled:opacity-50"
                >
                  {isSubmittingSalary ? 'Processing...' : 'Mark as Paid'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
