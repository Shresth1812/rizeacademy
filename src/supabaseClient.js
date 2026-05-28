import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if Supabase keys are configured properly and are not the placeholder strings
const isConfigured = 
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== 'YOUR_SUPABASE_URL' && 
  supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY';

export const isDemoMode = !isConfigured;

// Standard Seed Data to match schema.sql
const initialSeed = {
  teachers: [],
  batches: [],
  students: [],
  fees: [],
  salary_payments: [],
  messages_log: []
};

// Initialize local storage if not present
const getLocalStorageData = () => {
  // Force clear old mock seed data if present in browser local storage
  const hasOldMockData = localStorage.getItem('rize_students') && localStorage.getItem('rize_students').includes('Shravan');
  if (hasOldMockData) {
    Object.keys(initialSeed).forEach(key => {
      localStorage.removeItem(`rize_${key}`);
    });
    localStorage.removeItem('rize_session');
  }

  const data = {};
  Object.keys(initialSeed).forEach(key => {
    const stored = localStorage.getItem(`rize_${key}`);
    if (!stored) {
      localStorage.setItem(`rize_${key}`, JSON.stringify(initialSeed[key]));
      data[key] = initialSeed[key];
    } else {
      data[key] = JSON.parse(stored);
    }
  });
  return data;
};

// Mock Supabase client
const createMockSupabaseClient = () => {
  getLocalStorageData(); // Initialize

  const getTableData = (table) => {
    return JSON.parse(localStorage.getItem(`rize_${table}`) || '[]');
  };

  const saveTableData = (table, data) => {
    localStorage.setItem(`rize_${table}`, JSON.stringify(data));
  };

  return {
    auth: {
      getSession: async () => {
        const session = localStorage.getItem('rize_session');
        return { data: { session: session ? JSON.parse(session) : null }, error: null };
      },
      signInWithPassword: async ({ email, password }) => {
        if (email && password === 'admin123') {
          const session = {
            user: { id: 'admin-user-id', email, role: 'authenticated' },
            access_token: 'mock-token'
          };
          localStorage.setItem('rize_session', JSON.stringify(session));
          return { data: session, error: null };
        }
        return { data: null, error: { message: 'Invalid credentials. Use any email and admin123 as password.' } };
      },
      signOut: async () => {
        localStorage.removeItem('rize_session');
        return { error: null };
      },
      onAuthStateChange: (callback) => {
        // Simple mock auth listener
        const handler = () => {
          const session = localStorage.getItem('rize_session');
          callback('SIGNED_IN', session ? JSON.parse(session) : null);
        };
        window.addEventListener('storage', handler);
        return { data: { subscription: { unsubscribe: () => window.removeEventListener('storage', handler) } } };
      }
    },
    from: (table) => {
      let data = getTableData(table);
      let filters = [];
      let orderBy = null;

      const chain = {
        select: (fields) => {
          // Simplification: always return all fields
          return chain;
        },
        eq: (field, value) => {
          data = data.filter(item => item[field] === value);
          return chain;
        },
        order: (field, { ascending = true } = {}) => {
          orderBy = { field, ascending };
          data.sort((a, b) => {
            if (a[field] < b[field]) return ascending ? -1 : 1;
            if (a[field] > b[field]) return ascending ? 1 : -1;
            return 0;
          });
          return chain;
        },
        insert: async (records) => {
          const array = Array.isArray(records) ? records : [records];
          const currentData = getTableData(table);
          const newRecords = array.map(r => ({
            id: r.id || crypto.randomUUID(),
            created_at: new Date().toISOString(),
            ...r
          }));
          const updated = [...currentData, ...newRecords];
          saveTableData(table, updated);
          return { data: newRecords, error: null };
        },
        update: (fields) => {
          return {
            eq: async (idField, idValue) => {
              const currentData = getTableData(table);
              let updatedRecord = null;
              const updated = currentData.map(item => {
                if (item[idField] === idValue) {
                  updatedRecord = { ...item, ...fields };
                  return updatedRecord;
                }
                return item;
              });
              saveTableData(table, updated);
              return { data: updatedRecord ? [updatedRecord] : [], error: null };
            }
          };
        },
        delete: () => {
          return {
            eq: async (idField, idValue) => {
              const currentData = getTableData(table);
              const updated = currentData.filter(item => item[idField] !== idValue);
              saveTableData(table, updated);
              return { data: null, error: null };
            }
          };
        },
        // Mimic standard promise response for chain queries
        then: (onfulfilled) => {
          return Promise.resolve({ data, error: null }).then(onfulfilled);
        }
      };

      return chain;
    }
  };
};

export const supabase = isConfigured ? createClient(supabaseUrl, supabaseAnonKey) : createMockSupabaseClient();
