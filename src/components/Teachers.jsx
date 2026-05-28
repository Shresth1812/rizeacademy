import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  GraduationCap,
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  X,
  Phone,
  Mail,
  Calendar,
  Briefcase,
  IndianRupee,
  AlertCircle,
  TrendingUp,
  DollarSign
} from 'lucide-react';

export const Teachers = () => {
  const {
    teachers,
    batches,
    salaryPayments,
    saveTeacher,
    deleteTeacher,
    saveSalaryPayment,
    addToast
  } = useApp();

  const [search, setSearch] = useState('');
  const [filterSubject, setFilterSubject] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [viewingTeacherProfile, setViewingTeacherProfile] = useState(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(null);

  // Pay Salary Form State
  const [payingTeacher, setPayingTeacher] = useState(null);
  const [salaryNotes, setSalaryNotes] = useState('');

  // Form Fields state
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    join_date: new Date().toISOString().split('T')[0],
    salary_amount: 20000,
    salary_due_date: 5,
    status: 'active'
  });

  const subjects = ['All Subjects', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English'];
  const currentMonth = '2026-05';
  const displayMonthName = 'May 2026';

  // --- Handlers ---
  const handleOpenAdd = () => {
    setEditingTeacher(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
      subject: subjects[0],
      join_date: new Date().toISOString().split('T')[0],
      salary_amount: 20000,
      salary_due_date: 5,
      status: 'active'
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (teacher) => {
    setEditingTeacher(teacher);
    setFormData({ ...teacher });
    setIsFormOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.email) {
      addToast('Please fill in all required fields.', 'error');
      return;
    }

    const success = await saveTeacher(formData);
    if (success) {
      setIsFormOpen(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!isConfirmingDelete) return;
    const success = await deleteTeacher(isConfirmingDelete);
    if (success) {
      setIsConfirmingDelete(null);
      if (viewingTeacherProfile?.id === isConfirmingDelete) {
        setViewingTeacherProfile(null);
      }
    }
  };

  const handlePaySalaryClick = (teacher) => {
    setPayingTeacher(teacher);
    setSalaryNotes('');
  };

  const handlePaySalarySubmit = async (e) => {
    e.preventDefault();
    if (!payingTeacher) return;

    const success = await saveSalaryPayment({
      teacher_id: payingTeacher.id,
      month: currentMonth,
      amount_paid: payingTeacher.salary_amount,
      payment_date: new Date().toISOString().split('T')[0],
      notes: salaryNotes || `Salary paid for ${displayMonthName}`
    });

    if (success) {
      setPayingTeacher(null);
      // Refresh viewing teacher profile
      if (viewingTeacherProfile) {
        const fresh = teachers.find(t => t.id === viewingTeacherProfile.id);
        if (fresh) setViewingTeacherProfile(fresh);
      }
    }
  };

  // Filter lists
  const filteredTeachers = teachers.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.phone.includes(search) ||
      t.email.toLowerCase().includes(search.toLowerCase());

    const matchesSubject = filterSubject === 'all' || t.subject === filterSubject;
    const matchesStatus = filterStatus === 'all' || t.status === filterStatus;

    return matchesSearch && matchesSubject && matchesStatus;
  });

  return (
    <div className="flex flex-col gap-6 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Faculty Management</h1>
          <p className="text-slate-500 text-sm">Manage teachers, assign classes, monitor subjects, and track salary disbursements.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all text-white font-semibold text-sm rounded-xl shadow-md shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5" />
          Add Teacher
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col gap-4">
        <div className="flex items-center gap-2 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by teacher name, phone or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all placeholder-slate-400"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 md:w-1/2">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Subject</span>
            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg px-3 py-2 focus:outline-none"
            >
              <option value="all">All Subjects</option>
              {subjects.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg px-3 py-2 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTeachers.length > 0 ? (
          filteredTeachers.map((teacher) => {
            const isFacultyActive = teacher.status === 'active';
            const teacherBatches = batches.filter(b => b.teacher_id === teacher.id);
            const isPaidCurrentMonth = salaryPayments.some(p => p.teacher_id === teacher.id && p.month === currentMonth);

            return (
              <div
                key={teacher.id}
                className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-6"
              >
                {/* Top Info */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xl uppercase">
                      {teacher.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-base leading-snug">{teacher.name}</h3>
                      <span className="text-xs text-indigo-600 font-semibold">{teacher.subject} Specialist</span>
                    </div>
                  </div>

                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                      isFacultyActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {teacher.status}
                  </span>
                </div>

                {/* Meta details */}
                <div className="flex flex-col gap-2 text-xs text-slate-500 border-y border-slate-50 py-4">
                  <div className="flex justify-between font-medium">
                    <span>Active Workload:</span>
                    <span className="text-slate-800 font-bold">{teacherBatches.length} Batches</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span>Base Salary:</span>
                    <span className="text-slate-800 font-bold">₹{Number(teacher.salary_amount).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span>Payout Status ({currentMonth}):</span>
                    {isPaidCurrentMonth ? (
                      <span className="text-emerald-600 font-bold flex items-center gap-0.5"><TrendingUp className="w-3.5 h-3.5" /> Credited</span>
                    ) : (
                      <span className="text-rose-500 font-bold flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> Pending</span>
                    )}
                  </div>
                </div>

                {/* Operations */}
                <div className="flex justify-between items-center">
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => setViewingTeacherProfile(teacher)}
                      className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleOpenEdit(teacher)}
                      className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setIsConfirmingDelete(teacher.id)}
                      className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/50 transition-all"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {isFacultyActive && !isPaidCurrentMonth && (
                    <button
                      onClick={() => handlePaySalaryClick(teacher)}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all text-white font-semibold text-xs rounded-lg shadow-sm"
                    >
                      Pay Salary
                    </button>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center py-20 px-6 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50 backdrop-blur-md text-slate-400 max-w-lg mx-auto w-full mt-6 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-500 flex items-center justify-center mb-4 shadow-sm">
              <GraduationCap className="w-8 h-8 animate-pulse" />
            </div>
            <h4 className="font-extrabold text-slate-700 text-base mb-1">No Faculty Registered</h4>
            <p className="text-slate-400 text-xs text-center max-w-xs leading-relaxed mb-6">
              Add your first teacher to assign subjects, create timetables, and allocate batches!
            </p>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all text-white font-semibold text-xs rounded-xl shadow-md"
            >
              Add Faculty Member
            </button>
          </div>
        )}
      </div>

      {/* CREATE & EDIT FORM MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-800 mb-6">
              {editingTeacher ? 'Modify Teacher Credentials' : 'Add New Faculty Member'}
            </h3>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Teacher Name *</label>
                <input
                  type="text"
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Full Name"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone Number *</label>
                <input
                  type="tel"
                  required
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 XXXXX XXXXX"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email Address *</label>
                <input
                  type="email"
                  required
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="teacher@rizeacademy.com"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Subject Spec *</label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-xs font-semibold focus:outline-none focus:border-indigo-500"
                >
                  {subjects.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Monthly Base Salary (₹) *</label>
                <input
                  type="number"
                  required
                  name="salary_amount"
                  value={formData.salary_amount}
                  onChange={handleChange}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all font-semibold"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Salary Payout Due Date *</label>
                <input
                  type="number"
                  required
                  name="salary_due_date"
                  min="1"
                  max="28"
                  value={formData.salary_due_date}
                  onChange={handleChange}
                  placeholder="Day of Month (e.g. 5)"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Joining Date</label>
                <input
                  type="date"
                  name="join_date"
                  value={formData.join_date}
                  onChange={handleChange}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Staff Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-xs font-semibold focus:outline-none focus:border-indigo-500"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="sm:col-span-2 flex gap-3 justify-end mt-4">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 font-medium text-xs rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 transition-all active:scale-95 text-white font-semibold text-xs rounded-xl shadow-md"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TEACHER PROFILE DETAILS MODAL */}
      {viewingTeacherProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-4xl bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setViewingTeacherProfile(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Profile Intro */}
            <div className="flex flex-col sm:flex-row gap-6 items-start border-b border-slate-100 pb-6 mb-6">
              <div className="w-20 h-20 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-3xl uppercase shrink-0">
                {viewingTeacherProfile.name.charAt(0)}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-800">{viewingTeacherProfile.name}</h3>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2 text-xs font-semibold text-slate-500">
                  <span className="flex items-center gap-1"><GraduationCap className="w-4 h-4 text-slate-400" />Subject: {viewingTeacherProfile.subject}</span>
                  <span className="flex items-center gap-1"><Briefcase className="w-4 h-4 text-slate-400" />Salary: ₹{Number(viewingTeacherProfile.salary_amount).toLocaleString('en-IN')}/mo</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    Payout Cycle: Day {viewingTeacherProfile.salary_due_date}
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-2 shrink-0 sm:items-end">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  viewingTeacherProfile.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  {viewingTeacherProfile.status}
                </span>
                <span className="text-slate-400 text-[10px] font-medium">Joined: {viewingTeacherProfile.join_date}</span>
              </div>
            </div>

            {/* Grid Layout: personal info vs tabs */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column Contacts */}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col gap-4 h-fit">
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide border-b border-slate-200 pb-2">Faculty Contact</h4>

                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Personal Email</span>
                  <span className="text-xs text-slate-700 font-medium break-all flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {viewingTeacherProfile.email}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Phone Line</span>
                  <span className="text-xs text-slate-700 font-medium flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {viewingTeacherProfile.phone}
                  </span>
                </div>

                <div className="flex flex-col gap-1 border-t border-slate-200 pt-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Load Details</span>
                  <span className="text-xs text-slate-700 font-medium">
                    Assigned load: <strong>{batches.filter(b => b.teacher_id === viewingTeacherProfile.id).length} Batches</strong>
                  </span>
                </div>
              </div>

              {/* Right Column: Timetable Load & Salary Ledger */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                {/* Classes list */}
                <div className="flex flex-col gap-3">
                  <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2">Classes & Batches Roster</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {batches.filter(b => b.teacher_id === viewingTeacherProfile.id).length > 0 ? (
                      batches
                        .filter(b => b.teacher_id === viewingTeacherProfile.id)
                        .map(b => (
                          <div key={b.id} className="p-3 bg-indigo-50/50 border border-indigo-100/50 rounded-xl flex flex-col gap-0.5">
                            <span className="text-xs font-bold text-slate-800">{b.name}</span>
                            <span className="text-[10px] text-slate-400">{b.days} • {b.timing}</span>
                          </div>
                        ))
                    ) : (
                      <div className="sm:col-span-2 text-xs text-slate-400 italic">No batches assigned yet to this teacher.</div>
                    )}
                  </div>
                </div>

                {/* Salary ledger history */}
                <div className="flex flex-col gap-3">
                  <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2 font-sans">Salary Payout History</h4>
                  <div className="overflow-x-auto">
                    {salaryPayments.filter(p => p.teacher_id === viewingTeacherProfile.id).length > 0 ? (
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                            <th className="pb-2 font-semibold">Month</th>
                            <th className="pb-2 font-semibold">Payout Date</th>
                            <th className="pb-2 font-semibold">Credited Amount</th>
                            <th className="pb-2 font-semibold text-right">Remarks</th>
                          </tr>
                        </thead>
                        <tbody>
                          {salaryPayments
                            .filter(p => p.teacher_id === viewingTeacherProfile.id)
                            .map((pay) => (
                              <tr key={pay.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                <td className="py-2.5 text-xs font-semibold text-slate-800">{pay.month}</td>
                                <td className="py-2.5 text-xs font-medium text-slate-600">{pay.payment_date}</td>
                                <td className="py-2.5 text-xs font-bold text-emerald-600">₹{Number(pay.amount_paid).toLocaleString('en-IN')}</td>
                                <td className="py-2.5 text-xs text-slate-500 font-medium text-right max-w-[160px] truncate" title={pay.notes}>
                                  {pay.notes || 'NEFT Transfer'}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    ) : (
                      <div className="text-xs text-slate-400 italic">No salary payment records logged yet.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {isConfirmingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-rose-50 border border-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 animate-bounce" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">Delete Teacher Record?</h3>
            <p className="text-xs text-slate-400 mb-6 max-w-xs leading-relaxed">
              Are you sure? This action is permanent and will cascade delete/nullify all classes assigned to them.
            </p>

            <div className="flex gap-3 w-full justify-center">
              <button
                onClick={() => setIsConfirmingDelete(null)}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 font-semibold text-xs rounded-xl hover:bg-slate-50 transition-colors"
              >
                Keep Record
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 transition-all active:scale-95 text-white font-semibold text-xs rounded-xl shadow-md"
              >
                Delete Forever
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAY SALARY QUICK MODAL FORM */}
      {payingTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative">
            <h3 className="text-md font-bold text-slate-800 mb-1">Process Salary Payout</h3>
            <p className="text-xs text-slate-500 mb-4">
              Disbursing salary to <strong>{payingTeacher.name}</strong> for {displayMonthName}.
            </p>

            <form onSubmit={handlePaySalarySubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Salary Payout Amount (₹)</label>
                <input
                  type="text"
                  disabled
                  value={`₹${payingTeacher.salary_amount.toLocaleString('en-IN')}`}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm font-bold focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Payment Note / Bank Details</label>
                <textarea
                  placeholder="e.g. Paid via GPay, Ref ID: #GP12345"
                  value={salaryNotes}
                  onChange={(e) => setSalaryNotes(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all resize-none h-20"
                />
              </div>

              <div className="flex gap-2.5 justify-end mt-2">
                <button
                  type="button"
                  onClick={() => setPayingTeacher(null)}
                  className="px-3 py-1.5 border border-slate-200 text-slate-600 font-medium text-[11px] rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 transition-all text-white font-semibold text-[11px] rounded-xl shadow-md"
                >
                  Mark Disbursed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
