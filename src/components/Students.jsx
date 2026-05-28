import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Users,
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  Eye,
  X,
  CreditCard,
  Phone,
  MessageSquare,
  GraduationCap,
  Calendar,
  Layers,
  ArrowUpRight
} from 'lucide-react';

export const Students = () => {
  const {
    students,
    batches,
    fees,
    saveStudent,
    deleteStudent,
    saveFeeRecord,
    addToast
  } = useApp();

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [filterBatch, setFilterBatch] = useState('all');
  const [filterStandard, setFilterStandard] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSubject, setFilterSubject] = useState('all');

  // Modal / Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudentProfile, setViewingStudentProfile] = useState(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(null);

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    whatsapp_number: '',
    email: '',
    parent_name: '',
    parent_phone: '',
    batch_id: '',
    standard: 'lkg',
    subject: '',
    join_date: new Date().toISOString().split('T')[0],
    status: 'active'
  });

  // Pay Fee inside Profile state
  const [payingFeeRecord, setPayingFeeRecord] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payNotes, setPayNotes] = useState('');

  // Add Fee Entry state
  const [isAddingFeeEntry, setIsAddingFeeEntry] = useState(false);
  const [newFeeMonth, setNewFeeMonth] = useState('2026-05');
  const [newFeeAmount, setNewFeeAmount] = useState('2500');

  // Standard choices
  const standards = [
    'lkg', 'ukg', 'class 1', 'class 2', 'class 3', 'class 4', 'class 5', 'class 6',
    'class 7', 'class 8', 'class 9', 'class 10', 'class 11', 'class 12'
  ];

  // Open Form for Adding
  const handleOpenAdd = () => {
    setEditingStudent(null);
    setFormData({
      name: '',
      phone: '',
      whatsapp_number: '',
      email: '',
      parent_name: '',
      parent_phone: '',
      batch_id: batches[0]?.id || '',
      standard: 'lkg',
      subject: '',
      join_date: new Date().toISOString().split('T')[0],
      status: 'active'
    });
    setIsFormOpen(true);
  };

  // Open Form for Editing
  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setFormData({ ...student });
    setIsFormOpen(true);
  };

  // Handle Form Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Submit Add / Edit Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.whatsapp_number) {
      addToast('Please fill in all required fields.', 'error');
      return;
    }
    const success = await saveStudent(formData);
    if (success) {
      setIsFormOpen(false);
    }
  };

  // Confirm Delete Action
  const handleDeleteConfirm = async () => {
    if (!isConfirmingDelete) return;
    const success = await deleteStudent(isConfirmingDelete);
    if (success) {
      setIsConfirmingDelete(null);
      if (viewingStudentProfile?.id === isConfirmingDelete) {
        setViewingStudentProfile(null);
      }
    }
  };

  // --- Fee Operations inside Profile ---
  const handlePayFeeClick = (fee) => {
    setPayingFeeRecord(fee);
    setPayAmount(Number(fee.amount_due) - Number(fee.amount_paid));
    setPayNotes('');
  };

  const handlePayFeeSubmit = async (e) => {
    e.preventDefault();
    if (!payingFeeRecord) return;

    const currentPaid = Number(payingFeeRecord.amount_paid);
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
      // Refresh current student profile state to show updated fee ledger
      if (viewingStudentProfile) {
        const fresh = students.find(s => s.id === viewingStudentProfile.id);
        if (fresh) setViewingStudentProfile(fresh);
      }
    }
  };

  const handleAddFeeEntrySubmit = async (e) => {
    e.preventDefault();
    if (!viewingStudentProfile) return;

    const success = await saveFeeRecord({
      student_id: viewingStudentProfile.id,
      month: newFeeMonth,
      amount_due: Number(newFeeAmount),
      amount_paid: 0,
      status: 'pending',
      notes: ''
    });

    if (success) {
      setIsAddingFeeEntry(false);
    }
  };

  // Filter students based on all states
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.phone.includes(search) ||
      s.parent_name.toLowerCase().includes(search.toLowerCase());

    const matchesBatch = filterBatch === 'all' || s.batch_id === filterBatch;
    const matchesStandard = filterStandard === 'all' || s.standard === filterStandard;
    const matchesStatus = filterStatus === 'all' || s.status === filterStatus;
    const matchesSubject = filterSubject === 'all' || s.subject.toLowerCase().includes(filterSubject.toLowerCase());

    return matchesSearch && matchesBatch && matchesStandard && matchesStatus && matchesSubject;
  });

  return (
    <div className="flex flex-col gap-6 fade-in">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Students Directory</h1>
          <p className="text-slate-500 text-sm">Manage student profiles, search, filter and track dues.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all text-white font-semibold text-sm rounded-xl shadow-md shadow-indigo-600/10 shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5" />
          Add Student
        </button>
      </div>

      {/* Filter Toolbar Panel */}
      <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col gap-4">
        {/* Search */}
        <div className="flex items-center gap-2 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by student name, phone or parent name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all placeholder-slate-400"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {/* Filter by Batch */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Batch</span>
            <select
              value={filterBatch}
              onChange={(e) => setFilterBatch(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg px-3 py-2 focus:outline-none"
            >
              <option value="all">All Batches</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Standard */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Standard</span>
            <select
              value={filterStandard}
              onChange={(e) => setFilterStandard(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg px-3 py-2 focus:outline-none capitalize"
            >
              <option value="all">All Classes</option>
              {standards.map((std) => (
                <option key={std} value={std}>
                  {std}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Status */}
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

          {/* Filter by Subject */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Subject</span>
            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg px-3 py-2 focus:outline-none"
            >
              <option value="all">All Subjects Filter</option>
              <option value="All Subjects">All Subjects Spec</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Biology">Biology</option>
              <option value="English">English</option>
            </select>
          </div>
        </div>
      </div>

      {/* Directory Table Grid */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm overflow-hidden flex flex-col gap-4">
        <div className="overflow-x-auto">
          {filteredStudents.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Student Name</th>
                  <th className="pb-3 font-semibold">Class / Subject</th>
                  <th className="pb-3 font-semibold">Contact</th>
                  <th className="pb-3 font-semibold">Batch Name</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => {
                  const batchObj = batches.find((b) => b.id === student.batch_id);
                  const isStudentActive = student.status === 'active';

                  return (
                    <tr key={student.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5">
                        <div className="font-semibold text-slate-800 text-sm">{student.name}</div>
                        <div className="text-[10px] text-slate-400">Joined: {student.join_date}</div>
                      </td>
                      <td className="py-3.5">
                        <div className="text-xs font-semibold text-slate-600 capitalize">{student.standard}</div>
                        <div className="text-[10px] text-indigo-500 font-semibold">{student.subject}</div>
                      </td>
                      <td className="py-3.5">
                        <div className="text-xs text-slate-700 font-medium">{student.phone}</div>
                        <div className="text-[10px] text-slate-400">Parent: {student.parent_name}</div>
                      </td>
                      <td className="py-3.5 text-xs text-slate-600 font-medium">
                        {batchObj ? batchObj.name : <span className="text-slate-400 italic">No Batch</span>}
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            isStudentActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {student.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => setViewingStudentProfile(student)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all"
                            title="View Profile"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(student)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setIsConfirmingDelete(student.id)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/50 transition-all"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 px-6 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50 backdrop-blur-md text-slate-400 max-w-lg mx-auto w-full shadow-sm mt-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-500 flex items-center justify-center mb-4 shadow-sm">
                <Users className="w-8 h-8 animate-pulse" />
              </div>
              <h4 className="font-extrabold text-slate-700 text-base mb-1">No Students Found</h4>
              <p className="text-slate-400 text-xs text-center max-w-xs leading-relaxed mb-6">
                Add your first enrolled student to track standard classes, allocate study batches, and monitor billings!
              </p>
              <button
                onClick={handleOpenAdd}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all text-white font-semibold text-xs rounded-xl shadow-md"
              >
                Add New Student
              </button>
            </div>
          )}
        </div>
      </div>

      {/* CREATE & EDIT FORM MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-800 mb-6">
              {editingStudent ? 'Edit Student Details' : 'Add New Enrolled Student'}
            </h3>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Personal Info */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Student Name *</label>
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
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Student Phone *</label>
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
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  name="whatsapp_number"
                  value={formData.whatsapp_number}
                  onChange={handleChange}
                  placeholder="+91 XXXXX XXXXX"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="student@gmail.com"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Parent Name *</label>
                <input
                  type="text"
                  required
                  name="parent_name"
                  value={formData.parent_name}
                  onChange={handleChange}
                  placeholder="Father's / Mother's Name"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Parent Phone *</label>
                <input
                  type="tel"
                  required
                  name="parent_phone"
                  value={formData.parent_phone}
                  onChange={handleChange}
                  placeholder="+91 XXXXX XXXXX"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              {/* Academic Info */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Standard Class</label>
                <select
                  name="standard"
                  value={formData.standard}
                  onChange={handleChange}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-xs font-semibold focus:outline-none focus:border-indigo-500 capitalize"
                >
                  {standards.map(std => (
                    <option key={std} value={std}>{std}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Subject Spec</label>
                <input
                  type="text"
                  name="subject"
                  required
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="e.g. Mathematics, Physics"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assign Batch</label>
                <select
                  name="batch_id"
                  value={formData.batch_id}
                  onChange={handleChange}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-xs font-semibold focus:outline-none focus:border-indigo-500"
                >
                  <option value="">No Batch Assigned</option>
                  {batches.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Join Date</label>
                <input
                  type="date"
                  name="join_date"
                  value={formData.join_date}
                  onChange={handleChange}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Student Status</label>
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

              <div className="md:col-span-2 flex gap-3 justify-end mt-4">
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

      {/* STUDENT PROFILE VIEW MODAL */}
      {viewingStudentProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-4xl bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setViewingStudentProfile(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Profile Detail Row */}
            <div className="flex flex-col md:flex-row gap-6 items-start border-b border-slate-100 pb-6 mb-6">
              <div className="w-20 h-20 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-3xl uppercase shrink-0">
                {viewingStudentProfile.name.charAt(0)}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-800">{viewingStudentProfile.name}</h3>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2 text-xs font-semibold text-slate-500">
                  <span className="flex items-center gap-1"><GraduationCap className="w-4 h-4 text-slate-400" />Class: {viewingStudentProfile.standard}</span>
                  <span className="flex items-center gap-1"><Layers className="w-4 h-4 text-slate-400" />Subject: {viewingStudentProfile.subject}</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    Batch: {batches.find(b => b.id === viewingStudentProfile.batch_id)?.name || 'No Batch'}
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-2 shrink-0 md:items-end">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  viewingStudentProfile.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  {viewingStudentProfile.status}
                </span>
                <span className="text-slate-400 text-[10px] font-medium">Joined: {viewingStudentProfile.join_date}</span>
              </div>
            </div>

            {/* Content Tabs: Personal vs Fee ledger */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Contact / Parent Section */}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col gap-4 h-fit">
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide border-b border-slate-200 pb-2">Contact Ledger</h4>

                <div className="flex flex-col gap-2">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Student Email</div>
                  <div className="text-xs text-slate-700 font-medium break-all">{viewingStudentProfile.email || 'No email registered'}</div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Student Phone</div>
                  <div className="text-xs text-slate-700 font-medium flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {viewingStudentProfile.phone}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">WhatsApp Link</div>
                  <div className="text-xs text-slate-700 font-medium flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-500 fill-emerald-50" />
                    {viewingStudentProfile.whatsapp_number}
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-slate-200 pt-3">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Parent Details</div>
                  <div className="text-xs text-slate-800 font-bold">{viewingStudentProfile.parent_name}</div>
                  <div className="text-xs text-slate-600 font-medium flex items-center gap-1 mt-0.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {viewingStudentProfile.parent_phone}
                  </div>
                </div>
              </div>

              {/* Fee History Ledger */}
              <div className="lg:col-span-2 flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Fee Payment History</h4>
                  <button
                    onClick={() => setIsAddingFeeEntry(true)}
                    className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-700 font-semibold active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Month Record
                  </button>
                </div>

                <div className="overflow-x-auto flex-1 max-h-[300px]">
                  {fees.filter(f => f.student_id === viewingStudentProfile.id).length > 0 ? (
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                          <th className="pb-2 font-semibold">Month</th>
                          <th className="pb-2 font-semibold">Due</th>
                          <th className="pb-2 font-semibold">Paid</th>
                          <th className="pb-2 font-semibold">Status</th>
                          <th className="pb-2 text-right font-semibold">Pay Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fees
                          .filter(f => f.student_id === viewingStudentProfile.id)
                          .map((fee) => {
                            const isPaid = fee.status === 'paid';
                            const isPartial = fee.status === 'partial';
                            return (
                              <tr key={fee.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                <td className="py-2.5 text-xs font-semibold text-slate-800">{fee.month}</td>
                                <td className="py-2.5 text-xs font-semibold text-slate-600">₹{fee.amount_due}</td>
                                <td className="py-2.5 text-xs font-semibold text-slate-600">₹{fee.amount_paid}</td>
                                <td className="py-2.5">
                                  <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                                    isPaid
                                      ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                      : isPartial
                                      ? 'bg-amber-50 text-amber-600 border border-amber-100'
                                      : 'bg-rose-50 text-rose-600 border border-rose-100'
                                  }`}>
                                    {fee.status}
                                  </span>
                                </td>
                                <td className="py-2.5 text-right">
                                  {!isPaid && (
                                    <button
                                      onClick={() => handlePayFeeClick(fee)}
                                      className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white rounded-md text-[10px] font-semibold transition-all"
                                    >
                                      Collect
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
                      <CreditCard className="w-8 h-8 text-slate-300 mb-1" />
                      No fee records found for this student.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SINGLE MONTH PAY FEE MODAL FORM */}
      {payingFeeRecord && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative">
            <h3 className="text-md font-bold text-slate-800 mb-1">Process Fee Payment</h3>
            <p className="text-xs text-slate-500 mb-4">
              Recording payment for month: <strong>{payingFeeRecord.month}</strong>
            </p>

            <form onSubmit={handlePayFeeSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Remaining Balance (₹)</label>
                <input
                  type="text"
                  disabled
                  value={`₹${Number(payingFeeRecord.amount_due) - Number(payingFeeRecord.amount_paid)}`}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm font-bold focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Collecting Amount *</label>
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
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Payment Note / Method</label>
                <input
                  type="text"
                  placeholder="e.g. Paid cash, UPI Ref: #12345"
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
                  Mark Received
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD NEW MONTH RECORD FORM */}
      {isAddingFeeEntry && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative">
            <h3 className="text-md font-bold text-slate-800 mb-1">Generate Monthly Fee Entry</h3>
            <p className="text-xs text-slate-500 mb-4">
              Add a fee record for student <strong>{viewingStudentProfile?.name}</strong>.
            </p>

            <form onSubmit={handleAddFeeEntrySubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Select Month (YYYY-MM)</label>
                <input
                  type="month"
                  required
                  value={newFeeMonth}
                  onChange={(e) => setNewFeeMonth(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Fee Amount Due (₹)</label>
                <input
                  type="number"
                  required
                  value={newFeeAmount}
                  onChange={(e) => setNewFeeAmount(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all font-semibold"
                />
              </div>

              <div className="flex gap-2.5 justify-end mt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingFeeEntry(false)}
                  className="px-3 py-1.5 border border-slate-200 text-slate-600 font-medium text-[11px] rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 transition-all text-white font-semibold text-[11px] rounded-xl shadow-md"
                >
                  Generate Dues
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {isConfirmingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-rose-50 border border-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 animate-bounce" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">Delete Student Profile?</h3>
            <p className="text-xs text-slate-400 mb-6 max-w-xs leading-relaxed">
              Are you sure? This action is permanent and will cascade delete all associated fee billing records in the database.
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
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 transition-all active:scale-95 text-white font-semibold text-xs rounded-xl shadow-md shadow-rose-600/10"
              >
                Delete Forever
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
