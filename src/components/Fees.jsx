import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CreditCard,
  IndianRupee,
  AlertTriangle,
  Users,
  Search,
  MessageSquare,
  TrendingUp,
  X,
  User,
  Plus
} from 'lucide-react';

export const Fees = () => {
  const {
    students,
    fees,
    batches,
    saveFeeRecord,
    logMessage,
    addToast
  } = useApp();

  const [search, setSearch] = useState('');
  const [filterMonth, setFilterMonth] = useState('2026-05');
  const [payingFeeRecord, setPayingFeeRecord] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payNotes, setPayNotes] = useState('');

  // Add Dues state
  const [isAddingDues, setIsAddingDues] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [duesMonth, setDuesMonth] = useState('2026-05');
  const [duesAmount, setDuesAmount] = useState('2500');
  const [processingIds, setProcessingIds] = useState([]);

  // --- Computations ---
  // Monthly Summary (based on filterMonth selection)
  const monthlyFees = fees.filter(f => f.month === filterMonth);
  const collectedThisMonth = monthlyFees.reduce((sum, f) => sum + Number(f.amount_paid), 0);
  const targetThisMonth = monthlyFees.reduce((sum, f) => sum + Number(f.amount_due), 0);
  const pendingThisMonth = targetThisMonth - collectedThisMonth;

  // Overdue Dues List (outstanding for 30+ days: meaning month < currentMonth and status is not paid)
  const currentMonth = '2026-05';
  const overdueDues = fees
    .filter(f => f.month < currentMonth && f.status !== 'paid')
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
    .filter(f => f.studentPhone);

  // Bulk Matrix Table View: list all active students matched with their fee record for filterMonth
  const bulkMatrix = students
    .filter(s => s.status === 'active')
    .filter(s => s.name.toLowerCase().includes(search.toLowerCase()))
    .map(student => {
      const feeRecord = fees.find(f => f.student_id === student.id && f.month === filterMonth);
      return {
        student,
        feeRecord
      };
    });

  // --- Handlers ---
  const handleOpenCollect = (record, student) => {
    setPayingFeeRecord({
      ...record,
      studentName: student.name
    });
    setPayAmount(Number(record.amount_due) - Number(record.amount_paid));
    setPayNotes('');
  };

  const handleCollectSubmit = async (e) => {
    e.preventDefault();
    if (!payingFeeRecord) return;

    const currentPaid = Number(payingFeeRecord.amount_paid || 0);
    const payingAmount = Number(payAmount);
    const totalPaid = currentPaid + payingAmount;
    const due = Number(payingFeeRecord.amount_due);

    let nextStatus = 'pending';
    if (totalPaid >= due) {
      nextStatus = 'paid';
    } else if (totalPaid > 0) {
      nextStatus = 'partial';
    }

    const success = await saveFeeRecord({
      id: payingFeeRecord.id,
      student_id: payingFeeRecord.student_id,
      month: payingFeeRecord.month,
      amount_due: due,
      amount_paid: totalPaid,
      payment_date: new Date().toISOString().split('T')[0],
      status: nextStatus,
      notes: payNotes || payingFeeRecord.notes
    });

    if (success) {
      setPayingFeeRecord(null);
    }
  };

  const handleAddDuesSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStudentId) {
      addToast('Please select a student.', 'error');
      return;
    }

    const success = await saveFeeRecord({
      student_id: selectedStudentId,
      month: duesMonth,
      amount_due: Number(duesAmount),
      amount_paid: 0,
      status: 'pending',
      notes: ''
    });

    if (success) {
      setIsAddingDues(false);
      setSelectedStudentId('');
    }
  };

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
    const message = `Dear ${item.parentName || 'Parent'}, this is a URGENT reminder that the tuition fee of ₹${item.pendingAmount} for ${item.studentName} for the month of ${formattedMonth} is OVERDUE by 30+ days. Please clear it immediately. - Rize Academy\n\nप्रिय ${item.parentName || 'अभिभावक'}, यह एक आवश्यक अनुस्मारक है कि ${item.studentName} की ${formattedMonth} महीने की ₹${item.pendingAmount} फीस 30 से अधिक दिनों से लंबित है। कृपया इसका तुरंत भुगतान करें। - राइज़ एकेडमी`;
    const digits = item.studentPhone.replace(/\D/g, '');
    const cleanNumber = digits.length === 10 ? `91${digits}` : digits;
    const encodedText = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedText}`;

    window.open(whatsappUrl, '_blank');

    logMessage({
      recipient_type: 'student',
      recipient_id: item.student_id,
      message_text: message,
      channel: 'whatsapp',
      status: 'sent'
    });

    addToast(`Overdue alert sent to ${item.studentName}`, 'success');
  };

  const triggerInstantCreateDues = async (student) => {
    if (processingIds.includes(student.id)) return;
    setProcessingIds(prev => [...prev, student.id]);

    // Quickly creates a due record of ₹2500 for the filterMonth
    const success = await saveFeeRecord({
      student_id: student.id,
      month: filterMonth,
      amount_due: 2500,
      amount_paid: 0,
      status: 'pending',
      notes: ''
    });

    setProcessingIds(prev => prev.filter(id => id !== student.id));
  };

  return (
    <div className="flex flex-col gap-6 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Fees & Accounts</h1>
          <p className="text-slate-500 text-sm">Track collections, overdue fee balance matrices, and WhatsApp alerts.</p>
        </div>
        <button
          onClick={() => setIsAddingDues(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all text-white font-semibold text-sm rounded-xl shadow-md shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5" />
          Log Monthly Dues
        </button>
      </div>

      {/* Monthly Summary Cards Grid */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col gap-6">
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <h3 className="font-bold text-slate-800 text-base">Collections Ledger</h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold uppercase">Filter Ledger Month</span>
            <input
              type="month"
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Target collections */}
          <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Estimated Target</span>
              <span className="text-2xl font-extrabold text-slate-800">₹{targetThisMonth.toLocaleString('en-IN')}</span>
            </div>
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>

          {/* Card 2: Collected fees */}
          <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Collected Dues</span>
              <span className="text-2xl font-extrabold text-emerald-600">₹{collectedThisMonth.toLocaleString('en-IN')}</span>
            </div>
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>

          {/* Card 3: Pending collections */}
          <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Outstanding</span>
              <span className="text-2xl font-extrabold text-rose-600">₹{pendingThisMonth.toLocaleString('en-IN')}</span>
            </div>
            <div className="w-10 h-10 bg-rose-50 text-rose-600 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Overdue 30+ List vs Bulk Monthly Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Overdue 30+ Alert Board */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col gap-4 h-fit">
          <div>
            <h3 className="font-bold text-slate-800 text-md">30+ Days Overdue</h3>
            <p className="text-slate-400 text-xs mt-0.5">Critical fees pending from previous months</p>
          </div>

          <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto pr-1">
            {overdueDues.length > 0 ? (
              overdueDues.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 p-4 bg-slate-50 border border-slate-100 rounded-xl hover:shadow-sm transition-all"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold text-slate-800 text-sm">{item.studentName}</span>
                      <span className="text-[10px] text-slate-400">Class: {item.standard} • Month: {item.month}</span>
                    </div>
                    <span className="text-xs font-extrabold text-rose-600">₹{item.pendingAmount}</span>
                  </div>

                  <button
                    onClick={() => sendWhatsAppReminder(item)}
                    className="w-full flex items-center justify-center gap-1.5 py-2 bg-emerald-50 hover:bg-emerald-600 border border-emerald-200 hover:border-emerald-600 text-emerald-700 hover:text-white rounded-lg font-semibold text-xs transition-all shadow-sm"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Send Overdue Alert
                  </button>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400 text-xs">
                <Users className="w-8 h-8 text-slate-300 mb-1" />
                No 30+ days overdue records!
              </div>
            )}
          </div>
        </div>

        {/* Bulk Matrix Grid */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-800 text-md">Bulk Fee Checklist</h3>
              <p className="text-slate-400 text-xs mt-0.5">Check status & collect current month dues</p>
            </div>
            <div className="relative w-full sm:w-60">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Quick search student..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-slate-800 text-xs focus:outline-none focus:border-indigo-500 transition-all placeholder-slate-400"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            {bulkMatrix.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Student Name</th>
                    <th className="pb-3 font-semibold">Class / Batch</th>
                    <th className="pb-3 font-semibold">Status ({filterMonth})</th>
                    <th className="pb-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bulkMatrix.map(({ student, feeRecord }) => {
                    const batchObj = batches.find(b => b.id === student.batch_id);
                    const isPaid = feeRecord?.status === 'paid';
                    const isPartial = feeRecord?.status === 'partial';

                    return (
                      <tr key={student.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                        <td className="py-3">
                          <span className="font-semibold text-slate-800 text-sm block">{student.name}</span>
                          <span className="text-[10px] text-slate-400">Parent: {student.parent_name}</span>
                        </td>
                        <td className="py-3">
                          <span className="text-xs text-slate-600 font-semibold capitalize block">{student.standard}</span>
                          <span className="text-[10px] text-indigo-500 font-semibold">{batchObj ? batchObj.name : 'Unassigned'}</span>
                        </td>
                        <td className="py-3">
                          {feeRecord ? (
                            <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                              isPaid
                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                : isPartial
                                ? 'bg-amber-50 text-amber-600 border border-amber-100'
                                : 'bg-rose-50 text-rose-600 border border-rose-100'
                            }`}>
                              {feeRecord.status}
                            </span>
                          ) : (
                            <span className="inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-slate-100 text-slate-400">
                              Unbilled
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-right">
                          {feeRecord ? (
                            !isPaid ? (
                              <button
                                onClick={() => handleOpenCollect(feeRecord, student)}
                                className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all"
                              >
                                Collect
                              </button>
                            ) : (
                              <span className="text-emerald-600 text-xs font-bold flex items-center justify-end gap-1">
                                <TrendingUp className="w-3.5 h-3.5" /> Paid
                              </span>
                            )
                          ) : (
                            <button
                              onClick={() => triggerInstantCreateDues(student)}
                              disabled={processingIds.includes(student.id)}
                              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold rounded-lg transition-all disabled:opacity-50 disabled:pointer-events-none"
                            >
                              {processingIds.includes(student.id) ? 'Billing...' : 'Bill Dues'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400 text-xs">
                No active students matched search criteria.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* COLLECT FEE MODAL */}
      {payingFeeRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative">
            <h3 className="text-md font-bold text-slate-800 mb-1">Process Fee Payout</h3>
            <p className="text-xs text-slate-500 mb-4">
              Collecting outstanding fee for: <strong>{payingFeeRecord.studentName}</strong> ({payingFeeRecord.month}).
            </p>

            <form onSubmit={handleCollectSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Dues Balance (₹)</label>
                <input
                  type="text"
                  disabled
                  value={`₹${Number(payingFeeRecord.amount_due) - Number(payingFeeRecord.amount_paid)}`}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm font-bold focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Paying Amount *</label>
                <input
                  type="number"
                  required
                  value={payAmount}
                  max={Number(payingFeeRecord.amount_due) - Number(payingFeeRecord.amount_paid)}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all font-semibold"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Notes / UPI ID</label>
                <input
                  type="text"
                  placeholder="e.g. UPI payment, GPay Ref: #1234"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex gap-2.5 justify-end mt-2">
                <button
                  type="button"
                  onClick={() => setPayingFeeRecord(null)}
                  className="px-3 py-1.5 border border-slate-200 text-slate-600 font-medium text-[11px] rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 transition-all text-white font-semibold text-[11px] rounded-xl shadow-md"
                >
                  Confirm Payout
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GENERATE MONTHLY DUES DIALOG */}
      {isAddingDues && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative">
            <button
              onClick={() => setIsAddingDues(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-slate-800 mb-4">Generate Student Monthly Dues</h3>

            <form onSubmit={handleAddDuesSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Select Student *</label>
                <select
                  required
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-xs font-semibold focus:outline-none focus:border-indigo-500"
                >
                  <option value="">-- Choose Student --</option>
                  {students.filter(s => s.status === 'active').map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.standard})</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Bill Target Month *</label>
                <input
                  type="month"
                  required
                  value={duesMonth}
                  onChange={(e) => setDuesMonth(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all font-semibold"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount Due * (₹)</label>
                <input
                  type="number"
                  required
                  value={duesAmount}
                  onChange={(e) => setDuesAmount(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all font-semibold"
                />
              </div>

              <div className="flex gap-3 justify-end mt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingDues(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 font-medium text-xs rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 transition-colors text-white font-semibold text-xs rounded-xl shadow-md"
                >
                  Generate Dues Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
