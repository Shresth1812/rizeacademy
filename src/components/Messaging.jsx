import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  MessageSquare,
  Send,
  Users,
  Calendar,
  CreditCard,
  UserCheck,
  AlertTriangle,
  History,
  CheckCircle,
  Clock,
  ExternalLink
} from 'lucide-react';

export const Messaging = () => {
  const {
    students,
    teachers,
    batches,
    fees,
    messagesLog,
    logMessage,
    addToast
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState('compose'); // compose / logs
  const [recipientType, setRecipientType] = useState('students'); // students / teachers
  const [targetAudience, setTargetAudience] = useState('pending'); // all / batch / pending
  const [selectedBatchId, setSelectedBatchId] = useState('');
  
  // Custom message input
  const [selectedTemplate, setSelectedTemplate] = useState('due'); // due / overdue / custom
  const [customText, setCustomText] = useState('');

  // Selected individual recipient for one-off send
  const [selectedIndividualId, setSelectedIndividualId] = useState('all');

  // Bulk Dispatch Queue States
  const [queueList, setQueueList] = useState([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [isQueueActive, setIsQueueActive] = useState(false);

  const startBulkQueue = () => {
    if (targetRecipients.length === 0) return;
    setQueueList(targetRecipients);
    setQueueIndex(0);
    setIsQueueActive(true);
    addToast(`Bulk queue initialized for ${targetRecipients.length} recipients!`, 'info');
  };

  const handleQueueNext = (shouldOpen = true) => {
    if (queueIndex >= queueList.length) return;
    const recipient = queueList[queueIndex];

    if (shouldOpen) {
      const message = getCompiledMessage(recipient);
      const phone = recipientType === 'students' ? recipient.whatsapp_number : recipient.phone;
      const digits = phone.replace(/\D/g, '');
      const cleanNumber = digits.length === 10 ? `91${digits}` : digits;
      const encodedText = encodeURIComponent(message);
      const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedText}`;

      // Open WhatsApp URL in a new window/tab
      window.open(whatsappUrl, '_blank');

      // Log this message history
      logMessage({
        recipient_type: recipientType === 'students' ? 'student' : 'teacher',
        recipient_id: recipient.id,
        message_text: message,
        channel: 'whatsapp',
        status: 'sent'
      });
    }

    if (queueIndex + 1 < queueList.length) {
      setQueueIndex(prev => prev + 1);
    } else {
      setIsQueueActive(false);
      setQueueList([]);
      addToast('Bulk messaging queue completed successfully!', 'success');
    }
  };

  React.useEffect(() => {
    if (!isQueueActive) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleQueueNext(true); // Sends and goes to next
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isQueueActive, queueIndex, queueList]);

  const currentMonth = '2026-05';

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

  // --- Templates definition ---
  const templates = {
    due: "Dear {ParentName}, this is a friendly reminder that the tuition fee of ₹{Amount} for {StudentName} for {Month} is pending. Please clear it soon. - Rize Academy\n\nप्रिय {ParentName}, यह एक विनम्र अनुस्मारक है कि {StudentName} की {Month} महीने की ₹{Amount} फीस बकाया है। कृपया इसे जल्द भुगतान करें। - राइज़ एकेडमी",
    overdue: "Dear {ParentName}, this is an URGENT reminder that the fee of ₹{Amount} for {StudentName} for {Month} is OVERDUE by 30+ days. Please clear immediately. - Rize Academy\n\nप्रिय {ParentName}, यह एक आवश्यक अनुस्मारक है कि {StudentName} की {Month} महीने की ₹{Amount} फीस 30 से अधिक दिनों से लंबित है। कृपया इसका तुरंत भुगतान करें। - राइज़ एकेडमी",
    custom: ""
  };

  // --- Target Recipient List computation ---
  let targetRecipients = [];

  if (recipientType === 'students') {
    if (targetAudience === 'all') {
      targetRecipients = students.filter(s => s.status === 'active');
    } else if (targetAudience === 'batch') {
      targetRecipients = students.filter(s => s.batch_id === selectedBatchId && s.status === 'active');
    } else if (targetAudience === 'pending') {
      // Find students who have any pending or partial fee
      const pendingStudentIds = fees.filter(f => f.status !== 'paid').map(f => f.student_id);
      targetRecipients = students.filter(s => pendingStudentIds.includes(s.id) && s.status === 'active');
    }

    if (selectedIndividualId !== 'all') {
      targetRecipients = targetRecipients.filter(s => s.id === selectedIndividualId);
    }
  } else {
    // Teachers
    targetRecipients = teachers.filter(t => t.status === 'active');
    if (selectedIndividualId !== 'all') {
      targetRecipients = targetRecipients.filter(t => t.id === selectedIndividualId);
    }
  }

  // --- Formulating Message Text per recipient ---
  const getCompiledMessage = (recipient) => {
    if (selectedTemplate === 'custom') {
      return customText || "Greetings from Rize Academy!";
    }

    const templateText = templates[selectedTemplate];

    if (recipientType === 'students') {
      // Find fee details
      const studentFees = fees.filter(f => f.student_id === recipient.id && f.status !== 'paid');
      const totalDue = studentFees.reduce((sum, f) => sum + (Number(f.amount_due) - Number(f.amount_paid)), 0) || 2500;
      const dueMonths = studentFees.map(f => f.month).join(', ') || currentMonth;
      const formattedMonths = formatMonthString(dueMonths);

      return templateText
        .replace(/{ParentName}/g, recipient.parent_name)
        .replace(/{StudentName}/g, recipient.name)
        .replace(/{Amount}/g, totalDue)
        .replace(/{Month}/g, formattedMonths);
    } else {
      // Teacher template fallback (custom messaging is better suited but we replace simple values)
      return `Dear ${recipient.name}, this is a notification regarding your lectures at Rize Academy. Thank you.`;
    }
  };

  // --- Delivery Action ---
  const handleSendMessage = (recipient) => {
    const message = getCompiledMessage(recipient);
    const phone = recipientType === 'students' ? recipient.whatsapp_number : recipient.phone;
    const digits = phone.replace(/\D/g, '');
    const cleanNumber = digits.length === 10 ? `91${digits}` : digits;
    const encodedText = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedText}`;

    // Open WhatsApp URL in a new window/tab
    window.open(whatsappUrl, '_blank');

    // Log this message history
    logMessage({
      recipient_type: recipientType === 'students' ? 'student' : 'teacher',
      recipient_id: recipient.id,
      message_text: message,
      channel: 'whatsapp',
      status: 'sent'
    });

    addToast(`WhatsApp link dispatched for ${recipient.name}!`, 'success');
  };

  return (
    <div className="flex flex-col gap-6 fade-in font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">One-Click Communications</h1>
        <p className="text-slate-500 text-sm">Broadcast templates, notify pending fee students, and audit messaging history logs.</p>
      </div>

      {/* Subtab bar switcher */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveSubTab('compose')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-bold text-sm transition-all ${
            activeSubTab === 'compose'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Send className="w-4 h-4" />
          Broadcast Dispatcher
        </button>
        <button
          onClick={() => setActiveSubTab('logs')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-bold text-sm transition-all ${
            activeSubTab === 'logs'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <History className="w-4 h-4" />
          Transmission Logs
        </button>
      </div>

      {/* Subtab 1: Dispatcher Interface */}
      {activeSubTab === 'compose' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
          {/* Controls Box (left columns) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <h3 className="font-bold text-slate-800 text-base border-b border-slate-100 pb-2">1. Target Audience</h3>

              {/* Recipient Type Toggle */}
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-1 rounded-xl border border-slate-200/50">
                <button
                  type="button"
                  onClick={() => {
                    setRecipientType('students');
                    setSelectedIndividualId('all');
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                    recipientType === 'students' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  Students/Parents
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRecipientType('teachers');
                    setSelectedIndividualId('all');
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                    recipientType === 'teachers' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  Faculty Members
                </button>
              </div>

              {/* Student Multi Filter options */}
              {recipientType === 'students' && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Group Selector</label>
                    <select
                      value={targetAudience}
                      onChange={(e) => {
                        setTargetAudience(e.target.value);
                        setSelectedIndividualId('all');
                      }}
                      className="bg-slate-50 border border-slate-200 text-slate-600 text-xs font-bold rounded-lg px-3 py-2.5 focus:outline-none"
                    >
                      <option value="pending">Students with Pending Fees (Recommended)</option>
                      <option value="all">All Active Students</option>
                      <option value="batch">Specific Class Batch</option>
                    </select>
                  </div>

                  {targetAudience === 'batch' && (
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Choose Batch</label>
                      <select
                        value={selectedBatchId}
                        onChange={(e) => setSelectedBatchId(e.target.value)}
                        className="bg-slate-50 border border-slate-200 text-slate-600 text-xs font-bold rounded-lg px-3 py-2.5 focus:outline-none"
                      >
                        <option value="">-- Choose Batch --</option>
                        {batches.map(b => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {/* Individual Recipient Select */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Refine to Individual</label>
                <select
                  value={selectedIndividualId}
                  onChange={(e) => setSelectedIndividualId(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-slate-600 text-xs font-bold rounded-lg px-3 py-2.5 focus:outline-none"
                >
                  <option value="all">Send to All in Selected Group ({targetRecipients.length} total)</option>
                  {recipientType === 'students' ? (
                    students
                      .filter(s => s.status === 'active')
                      .filter(s => {
                        if (targetAudience === 'batch') return s.batch_id === selectedBatchId;
                        if (targetAudience === 'pending') return fees.some(f => f.student_id === s.id && f.status !== 'paid');
                        return true;
                      })
                      .map(s => <option key={s.id} value={s.id}>{s.name} ({s.standard})</option>)
                  ) : (
                    teachers.filter(t => t.status === 'active').map(t => <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>)
                  )}
                </select>
              </div>
            </div>

            {/* Message Templates Box */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <h3 className="font-bold text-slate-800 text-base border-b border-slate-100 pb-2">2. Message Template</h3>

              {recipientType === 'students' ? (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    {/* Template Radios */}
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="template"
                        value="due"
                        checked={selectedTemplate === 'due'}
                        onChange={(e) => setSelectedTemplate(e.target.value)}
                        className="text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Fee Due Reminder Template</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="template"
                        value="overdue"
                        checked={selectedTemplate === 'overdue'}
                        onChange={(e) => setSelectedTemplate(e.target.value)}
                        className="text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-rose-600">30+ Days Overdue Alert Template</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="template"
                        value="custom"
                        checked={selectedTemplate === 'custom'}
                        onChange={(e) => setSelectedTemplate(e.target.value)}
                        className="text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Compose Custom Broadcast</span>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <span className="text-xs text-slate-400 italic">Custom messaging is enabled for teachers.</span>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 mt-2">
                    <input type="radio" checked readOnly className="text-indigo-600" />
                    <span>Custom Broadcast Mode</span>
                  </label>
                </div>
              )}

              {/* Template Preview / Editing Box */}
              <div className="flex flex-col gap-1.5 mt-2">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  {selectedTemplate === 'custom' || recipientType === 'teachers' ? 'Compose Message Text' : 'Template Preview Structure'}
                </label>
                {selectedTemplate === 'custom' || recipientType === 'teachers' ? (
                  <textarea
                    placeholder="Type your message broadcast details here..."
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-xs focus:outline-none focus:border-indigo-500 transition-all resize-none h-28"
                  />
                ) : (
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 text-xs leading-relaxed font-medium">
                    {templates[selectedTemplate]}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recipients List (right columns) */}
          <div className="lg:col-span-3 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-800 text-base">3. Review & Dispatch</h3>
                <p className="text-slate-400 text-xs mt-0.5">Click the Send button per recipient or start bulk sending.</p>
              </div>
              {targetRecipients.length > 0 && (
                <button
                  type="button"
                  onClick={startBulkQueue}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-md transition-all self-start sm:self-auto shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send All (Bulk Queue: {targetRecipients.length})
                </button>
              )}
            </div>

            <div className="overflow-x-auto flex-1 max-h-[500px]">
              {targetRecipients.length > 0 ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                      <th className="pb-3 font-semibold">Recipient</th>
                      {recipientType === 'students' && <th className="pb-3 font-semibold">Class / Parent</th>}
                      <th className="pb-3 font-semibold">WhatsApp Message Preview</th>
                      <th className="pb-3 text-right font-semibold">Dispatch</th>
                    </tr>
                  </thead>
                  <tbody>
                    {targetRecipients.map((recipient) => {
                      const msgPreview = getCompiledMessage(recipient);
                      return (
                        <tr key={recipient.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                          <td className="py-4">
                            <span className="font-semibold text-slate-800 text-sm block">{recipient.name}</span>
                            <span className="text-[10px] text-slate-400 font-medium">
                              Phone: {recipientType === 'students' ? recipient.whatsapp_number : recipient.phone}
                            </span>
                          </td>
                          {recipientType === 'students' && (
                            <td className="py-4">
                              <span className="text-xs text-slate-600 font-semibold capitalize block">{recipient.standard}</span>
                              <span className="text-[10px] text-slate-400 font-medium">Parent: {recipient.parent_name}</span>
                            </td>
                          )}
                          <td className="py-4 max-w-[200px] truncate-3-lines">
                            <span className="text-xs text-slate-500 font-medium leading-normal block overflow-hidden text-ellipsis whitespace-nowrap" title={msgPreview}>
                              {msgPreview}
                            </span>
                          </td>
                          <td className="py-4 text-right">
                            <button
                              onClick={() => handleSendMessage(recipient)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-600 border border-emerald-200 hover:border-emerald-600 text-emerald-700 hover:text-white rounded-lg font-bold text-xs transition-all shadow-sm active:scale-95 shrink-0"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              Send
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400 text-sm">
                  <Users className="w-10 h-10 text-slate-300 mb-2 animate-bounce" />
                  No matching active recipients found in selected filter groups.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: Message Logs */}
      {activeSubTab === 'logs' && (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 text-base">Transmission History</h3>
            <p className="text-slate-400 text-xs mt-0.5">Logs of all messages dispatched client-side</p>
          </div>

          <div className="overflow-x-auto">
            {messagesLog.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Recipient Type</th>
                    <th className="pb-3 font-semibold">Recipient ID Name</th>
                    <th className="pb-3 font-semibold">Channel</th>
                    <th className="pb-3 font-semibold">Message Body</th>
                    <th className="pb-3 font-semibold">Dispatched Time</th>
                    <th className="pb-3 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {messagesLog.map((log) => {
                    let recName = 'Unknown Recipient';
                    if (log.recipient_type === 'student') {
                      recName = students.find(s => s.id === log.recipient_id)?.name || 'Student #' + log.recipient_id.slice(0, 5);
                    } else {
                      recName = teachers.find(t => t.id === log.recipient_id)?.name || 'Teacher #' + log.recipient_id.slice(0, 5);
                    }

                    return (
                      <tr key={log.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 text-xs font-semibold capitalize text-slate-600">{log.recipient_type}</td>
                        <td className="py-3 text-xs font-semibold text-slate-800">{recName}</td>
                        <td className="py-3">
                          <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200/50">
                            {log.channel}
                          </span>
                        </td>
                        <td className="py-3 text-xs font-medium text-slate-500 max-w-[250px] truncate" title={log.message_text}>
                          {log.message_text}
                        </td>
                        <td className="py-3 text-xs font-medium text-slate-400">
                          {new Date(log.sent_at).toLocaleString()}
                        </td>
                        <td className="py-3 text-right">
                          <span className="inline-flex items-center gap-0.5 text-emerald-600 font-extrabold text-[10px] uppercase">
                            <CheckCircle className="w-3.5 h-3.5" /> Dispatched
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400 text-sm">
                <History className="w-10 h-10 text-slate-300 mb-2 animate-pulse" />
                No messages logged yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* BULK DISPATCH QUEUE WIZARD MODAL */}
      {isQueueActive && queueList.length > 0 && queueIndex < queueList.length && (() => {
        const currentRecipient = queueList[queueIndex];
        const msgPreview = getCompiledMessage(currentRecipient);
        const percentComplete = Math.round(((queueIndex + 1) / queueList.length) * 100);

        return (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <div className="w-full max-w-lg bg-white border border-slate-100 rounded-3xl shadow-2xl p-6 relative flex flex-col">
              {/* Header */}
              <div className="flex justify-between items-center mb-2">
                <span className="px-2.5 py-0.5 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-full text-[10px] font-extrabold uppercase tracking-wider animate-pulse flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                  Queue Dispatching
                </span>
                <span className="text-xs text-slate-400 font-extrabold uppercase tracking-wide">
                  Student {queueIndex + 1} of {queueList.length}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-100 rounded-full h-2 mb-6 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${percentComplete}%` }}
                />
              </div>

              {/* Recipient card details */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-4">
                <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">Active Recipient</h4>
                <div className="flex items-start justify-between">
                  <div>
                    <h5 className="font-extrabold text-slate-800 text-base leading-tight">{currentRecipient.name}</h5>
                    <p className="text-xs text-slate-500 font-semibold mt-1">
                      Parent: <span className="text-slate-700">{currentRecipient.parent_name}</span>
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                      Phone: {recipientType === 'students' ? currentRecipient.whatsapp_number : currentRecipient.phone}
                    </p>
                  </div>
                  {recipientType === 'students' && (
                    <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl text-xs font-bold capitalize">
                      Class: {currentRecipient.standard}
                    </span>
                  )}
                </div>
              </div>

              {/* Preview text */}
              <div className="flex flex-col gap-1.5 mb-4">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">WhatsApp Message Preview</label>
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-slate-300 text-xs leading-relaxed font-mono max-h-[160px] overflow-y-auto whitespace-pre-wrap">
                  {msgPreview}
                </div>
              </div>

              {/* Pro keyboard tips */}
              <div className="flex items-start gap-2 p-3 bg-amber-50/70 border border-amber-100 text-amber-800 rounded-2xl text-[10px] font-semibold leading-relaxed mb-6">
                <Clock className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <div>
                  <span className="font-bold">PRO-TIP:</span> Pop-ups block hone se bachane ke liye, aap bas <strong>Enter Key ⌤</strong> daba kar sequencing me rapidly next message open kar sakte hain!
                </div>
              </div>

              {/* Actions row */}
              <div className="flex gap-2.5 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsQueueActive(false);
                    setQueueList([]);
                    addToast('Bulk dispatcher queue stopped.', 'warning');
                  }}
                  className="px-4 py-2 border border-slate-200 text-slate-500 hover:text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Stop Queue
                </button>
                <button
                  type="button"
                  onClick={() => handleQueueNext(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:text-slate-800 font-bold text-xs rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Skip Student
                </button>
                <button
                  type="button"
                  onClick={() => handleQueueNext(true)}
                  className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  Send & Next (Enter)
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
