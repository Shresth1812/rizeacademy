import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isDemoMode } from '../supabaseClient';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [toasts, setToasts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Database lists
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [batches, setBatches] = useState([]);
  const [fees, setFees] = useState([]);
  const [salaryPayments, setSalaryPayments] = useState([]);
  const [messagesLog, setMessagesLog] = useState([]);

  // Toast functions
  const addToast = (message, type = 'success') => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Auth Functions
  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      setSession(data.session || data);
      addToast('Logged in successfully!', 'success');
      return { success: true };
    } catch (error) {
      addToast(error.message, 'error');
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setSession(null);
      addToast('Logged out successfully!', 'info');
    } catch (error) {
      addToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Data Fetching Functions
  const fetchTeachers = async () => {
    const { data, error } = await supabase.from('teachers').select('*').order('name');
    if (!error && data) setTeachers(data);
  };

  const fetchBatches = async () => {
    const { data, error } = await supabase.from('batches').select('*').order('name');
    if (!error && data) setBatches(data);
  };

  const fetchStudents = async () => {
    const { data, error } = await supabase.from('students').select('*').order('name');
    if (!error && data) setStudents(data);
  };

  const fetchFees = async () => {
    const { data, error } = await supabase.from('fees').select('*').order('month', { ascending: false });
    if (!error && data) setFees(data);
  };

  const fetchSalaryPayments = async () => {
    const { data, error } = await supabase.from('salary_payments').select('*').order('payment_date', { ascending: false });
    if (!error && data) setSalaryPayments(data);
  };

  const fetchMessagesLog = async () => {
    const { data, error } = await supabase.from('messages_log').select('*').order('sent_at', { ascending: false });
    if (!error && data) setMessagesLog(data);
  };

  const refreshAllData = async () => {
    if (!session) return;
    setLoading(true);
    try {
      await Promise.all([
        fetchTeachers(),
        fetchBatches(),
        fetchStudents(),
        fetchFees(),
        fetchSalaryPayments(),
        fetchMessagesLog()
      ]);
    } catch (error) {
      console.error("Error fetching data:", error);
      addToast('Failed to load institute database.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Check auth session on load
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      setSession(currentSession);
      setLoading(false);
    };
    checkSession();
  }, []);

  // Refresh data when session is established
  useEffect(() => {
    if (session) {
      refreshAllData();
    }
  }, [session]);

  // =========================================================================
  // CRUD ACTIONS
  // =========================================================================

const formatPhoneToIndian = (num) => {
  if (!num) return '';
  const digits = String(num).replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+${digits}`;
  }
  if (String(num).startsWith('+')) {
    return num;
  }
  return digits ? `+${digits}` : '';
};

  // --- Students CRUD ---
  const saveStudent = async (studentData) => {
    const isEdit = !!studentData.id;
    // Clean empty string batch_id to null for valid PostgreSQL UUID/foreign key conversion
    // Automatically auto-format and prepend +91 to Indian 10-digit numbers
    const cleanedData = {
      ...studentData,
      batch_id: studentData.batch_id === '' ? null : studentData.batch_id,
      phone: formatPhoneToIndian(studentData.phone),
      whatsapp_number: formatPhoneToIndian(studentData.whatsapp_number),
      parent_phone: formatPhoneToIndian(studentData.parent_phone)
    };
    try {
      if (isEdit) {
        const { data, error } = await supabase.from('students').update(cleanedData).eq('id', studentData.id);
        if (error) throw error;
        addToast('Student details updated successfully!', 'success');
      } else {
        const { data, error } = await supabase.from('students').insert([cleanedData]);
        if (error) throw error;
        addToast('New student added successfully!', 'success');
      }
      await fetchStudents();
      return true;
    } catch (error) {
      addToast(error.message, 'error');
      return false;
    }
  };

  const deleteStudent = async (id) => {
    try {
      const { error } = await supabase.from('students').delete().eq('id', id);
      if (error) throw error;
      addToast('Student deleted from database.', 'warning');
      await fetchStudents();
      await fetchFees(); // Cascade delete references
      return true;
    } catch (error) {
      addToast(error.message, 'error');
      return false;
    }
  };

  // --- Teachers CRUD ---
  const saveTeacher = async (teacherData) => {
    const isEdit = !!teacherData.id;
    // Automatically auto-format and prepend +91 to Indian 10-digit numbers
    const cleanedData = {
      ...teacherData,
      phone: formatPhoneToIndian(teacherData.phone)
    };
    try {
      if (isEdit) {
        const { data, error } = await supabase.from('teachers').update(cleanedData).eq('id', teacherData.id);
        if (error) throw error;
        addToast('Teacher details updated successfully!', 'success');
      } else {
        const { data, error } = await supabase.from('teachers').insert([cleanedData]);
        if (error) throw error;
        addToast('New teacher added successfully!', 'success');
      }
      await fetchTeachers();
      return true;
    } catch (error) {
      addToast(error.message, 'error');
      return false;
    }
  };

  const deleteTeacher = async (id) => {
    try {
      const { error } = await supabase.from('teachers').delete().eq('id', id);
      if (error) throw error;
      addToast('Teacher deleted from database.', 'warning');
      await fetchTeachers();
      await fetchBatches(); // Cascade delete updates reference
      return true;
    } catch (error) {
      addToast(error.message, 'error');
      return false;
    }
  };

  // --- Batches CRUD ---
  const saveBatch = async (batchData) => {
    const isEdit = !!batchData.id;
    try {
      if (isEdit) {
        const { data, error } = await supabase.from('batches').update(batchData).eq('id', batchData.id);
        if (error) throw error;
        addToast('Batch schedule updated successfully!', 'success');
      } else {
        const { data, error } = await supabase.from('batches').insert([batchData]);
        if (error) throw error;
        addToast('New batch created successfully!', 'success');
      }
      await fetchBatches();
      await fetchStudents(); // Students might show batch changes
      return true;
    } catch (error) {
      addToast(error.message, 'error');
      return false;
    }
  };

  const deleteBatch = async (id) => {
    try {
      const { error } = await supabase.from('batches').delete().eq('id', id);
      if (error) throw error;
      addToast('Batch deleted successfully.', 'warning');
      await fetchBatches();
      await fetchStudents();
      return true;
    } catch (error) {
      addToast(error.message, 'error');
      return false;
    }
  };

  // --- Fees CRUD ---
  const saveFeeRecord = async (feeData) => {
    const isEdit = !!feeData.id;
    try {
      if (isEdit) {
        const { data, error } = await supabase.from('fees').update(feeData).eq('id', feeData.id);
        if (error) throw error;
        addToast('Fee record updated successfully!', 'success');
      } else {
        const { data, error } = await supabase.from('fees').insert([feeData]);
        if (error) throw error;
        addToast('Fee entry recorded successfully!', 'success');
      }
      await fetchFees();
      return true;
    } catch (error) {
      addToast(error.message, 'error');
      return false;
    }
  };

  // --- Salaries CRUD ---
  const saveSalaryPayment = async (salaryData) => {
    try {
      const { data, error } = await supabase.from('salary_payments').insert([salaryData]);
      if (error) throw error;
      addToast('Salary payout logged successfully!', 'success');
      await fetchSalaryPayments();
      return true;
    } catch (error) {
      addToast(error.message, 'error');
      return false;
    }
  };

  // --- Messages Logging CRUD ---
  const logMessage = async (msgData) => {
    try {
      await supabase.from('messages_log').insert([msgData]);
      await fetchMessagesLog();
    } catch (error) {
      console.error("Failed to log sent message:", error);
    }
  };

  return (
    <AppContext.Provider
      value={{
        session,
        activeTab,
        setActiveTab,
        toasts,
        addToast,
        removeToast,
        loading,
        students,
        teachers,
        batches,
        fees,
        salaryPayments,
        messagesLog,
        refreshAllData,
        login,
        logout,
        saveStudent,
        deleteStudent,
        saveTeacher,
        deleteTeacher,
        saveBatch,
        deleteBatch,
        saveFeeRecord,
        saveSalaryPayment,
        logMessage,
        isDemoMode
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
