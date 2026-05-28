import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Calendar,
  Plus,
  BookOpen,
  Users,
  Edit2,
  Trash2,
  X,
  User,
  Clock,
  CheckCircle,
  Eye
} from 'lucide-react';

export const Batches = () => {
  const {
    batches,
    teachers,
    students,
    saveBatch,
    deleteBatch,
    addToast
  } = useApp();

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(null);
  const [viewingBatchRoster, setViewingBatchRoster] = useState(null);

  // Form Fields state
  const [formData, setFormData] = useState({
    name: '',
    timing: '',
    days: '',
    subject: '',
    teacher_id: ''
  });

  const subjects = ['All Subjects', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English'];

  // --- Handlers ---
  const handleOpenAdd = () => {
    setEditingBatch(null);
    setFormData({
      name: '',
      timing: '04:00 PM - 05:30 PM',
      days: 'Mon, Wed, Fri',
      subject: subjects[0],
      teacher_id: teachers[0]?.id || ''
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (batch) => {
    setEditingBatch(batch);
    setFormData({ ...batch });
    setIsFormOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.timing || !formData.days || !formData.teacher_id) {
      addToast('Please fill in all required fields.', 'error');
      return;
    }

    const success = await saveBatch(formData);
    if (success) {
      setIsFormOpen(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!isConfirmingDelete) return;
    const success = await deleteBatch(isConfirmingDelete);
    if (success) {
      setIsConfirmingDelete(null);
      if (viewingBatchRoster?.id === isConfirmingDelete) {
        setViewingBatchRoster(null);
      }
    }
  };

  return (
    <div className="flex flex-col gap-6 fade-in font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Batches & Scheduling</h1>
          <p className="text-slate-500 text-sm">Organize class schedules, monitor student loads, and assign expert mentors.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all text-white font-semibold text-sm rounded-xl shadow-md shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5" />
          Create Batch
        </button>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {batches.length > 0 ? (
          batches.map((batch) => {
            const teacherObj = teachers.find(t => t.id === batch.teacher_id);
            const enrolledStudents = students.filter(s => s.batch_id === batch.id && s.status === 'active');

            return (
              <div
                key={batch.id}
                className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-6"
              >
                {/* Header */}
                <div className="flex justify-between items-start gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-indigo-600 font-extrabold uppercase tracking-wider">{batch.subject}</span>
                    <h3 className="font-bold text-slate-800 text-base leading-snug">{batch.name}</h3>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                </div>

                {/* Meta list */}
                <div className="flex flex-col gap-3 text-xs text-slate-500 border-y border-slate-50 py-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span className="font-semibold text-slate-700">{batch.timing}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span className="font-semibold text-slate-700">{batch.days}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-400" />
                    <span className="font-medium text-slate-600">
                      Mentor: <strong className="text-slate-800">{teacherObj ? teacherObj.name : 'Unassigned'}</strong>
                    </span>
                  </div>
                </div>

                {/* Enrolled Counts & Actions */}
                <div className="flex justify-between items-center gap-2">
                  <button
                    onClick={() => setViewingBatchRoster(batch)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-600 hover:text-indigo-600 hover:border-indigo-200 transition-all font-semibold text-xs active:scale-95"
                  >
                    <Users className="w-4 h-4" />
                    <span>{enrolledStudents.length} Active Students</span>
                  </button>

                  <div className="flex gap-1">
                    <button
                      onClick={() => handleOpenEdit(batch)}
                      className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setIsConfirmingDelete(batch.id)}
                      className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/50 transition-all"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center py-20 px-6 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50 backdrop-blur-md text-slate-400 max-w-lg mx-auto w-full mt-6 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-500 flex items-center justify-center mb-4 shadow-sm">
              <Calendar className="w-8 h-8 animate-pulse" />
            </div>
            <h4 className="font-extrabold text-slate-700 text-base mb-1">No Batches Scheduled</h4>
            <p className="text-slate-400 text-xs text-center max-w-xs leading-relaxed mb-6">
              Create your first study batch to assign teachers, timetable slots, and enroll eager pupils!
            </p>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all text-white font-semibold text-xs rounded-xl shadow-md"
            >
              Create Study Batch
            </button>
          </div>
        )}
      </div>

      {/* CREATE & EDIT FORM MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-800 mb-6">
              {editingBatch ? 'Modify Batch Configuration' : 'Establish New Class Batch'}
            </h3>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Batch Name *</label>
                <input
                  type="text"
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Class 10 - Mathematics"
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
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Timings *</label>
                <input
                  type="text"
                  required
                  name="timing"
                  value={formData.timing}
                  onChange={handleChange}
                  placeholder="e.g. 04:00 PM - 05:30 PM"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Days *</label>
                <input
                  type="text"
                  required
                  name="days"
                  value={formData.days}
                  onChange={handleChange}
                  placeholder="e.g. Mon, Wed, Fri"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assign Mentor / Teacher *</label>
                <select
                  name="teacher_id"
                  value={formData.teacher_id}
                  onChange={handleChange}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-xs font-semibold focus:outline-none focus:border-indigo-500"
                >
                  <option value="">-- Choose Instructor --</option>
                  {teachers.filter(t => t.status === 'active').map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 justify-end mt-4">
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
                  Save Batch
                </button>
              </div>
            </form>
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
            <h3 className="text-lg font-bold text-slate-800 mb-1">Delete Class Batch?</h3>
            <p className="text-xs text-slate-400 mb-6 max-w-xs leading-relaxed">
              Are you sure? This action is permanent. Enrolled students will remain in the system but will be marked as "No Batch".
            </p>

            <div className="flex gap-3 w-full justify-center">
              <button
                onClick={() => setIsConfirmingDelete(null)}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 font-semibold text-xs rounded-xl hover:bg-slate-50 transition-colors"
              >
                Keep Batch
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

      {/* VIEW BATCH STUDENTS ROSTER DRAWER/MODAL */}
      {viewingBatchRoster && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl bg-white border border-slate-100 rounded-2xl shadow-2xl p-6 relative">
            <button
              onClick={() => setViewingBatchRoster(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-slate-800 mb-1">Batch Roster List</h3>
            <p className="text-xs text-slate-500 mb-4">
              Active students enrolled in <strong>{viewingBatchRoster.name}</strong>.
            </p>

            <div className="max-h-[300px] overflow-y-auto pr-1 flex flex-col gap-3">
              {students.filter(s => s.batch_id === viewingBatchRoster.id && s.status === 'active').length > 0 ? (
                students
                  .filter(s => s.batch_id === viewingBatchRoster.id && s.status === 'active')
                  .map((student) => (
                    <div
                      key={student.id}
                      className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-xl hover:shadow-sm transition-all"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-slate-800 text-sm">{student.name}</span>
                        <span className="text-[10px] text-slate-400">Parent: {student.parent_name} • Phone: {student.phone}</span>
                      </div>
                      <span className="text-xs text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded font-medium capitalize">
                        {student.standard}
                      </span>
                    </div>
                  ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400 text-xs">
                  <Users className="w-8 h-8 text-slate-300 mb-1" />
                  No students currently assigned to this batch.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
