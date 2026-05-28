-- Supabase Schema for Rize Academy
-- Coaching Institute Management System

-- Drop tables if they exist
DROP TABLE IF EXISTS messages_log;
DROP TABLE IF EXISTS salary_payments;
DROP TABLE IF EXISTS fees;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS batches;
DROP TABLE IF EXISTS teachers;

-- 1. Teachers Table
CREATE TABLE teachers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    subject TEXT NOT NULL,
    join_date DATE NOT NULL DEFAULT CURRENT_DATE,
    salary_amount NUMERIC NOT NULL DEFAULT 0,
    salary_due_date INTEGER NOT NULL DEFAULT 5, -- Day of the month
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Batches Table
CREATE TABLE batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    timing TEXT NOT NULL,
    days TEXT NOT NULL,
    subject TEXT NOT NULL,
    teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Students Table
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    whatsapp_number TEXT NOT NULL,
    email TEXT NOT NULL,
    parent_name TEXT NOT NULL,
    parent_phone TEXT NOT NULL,
    batch_id UUID REFERENCES batches(id) ON DELETE SET NULL,
    standard TEXT NOT NULL,
    subject TEXT NOT NULL,
    join_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. Fees Table
CREATE TABLE fees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    month TEXT NOT NULL, -- Format 'YYYY-MM'
    amount_due NUMERIC NOT NULL DEFAULT 0,
    amount_paid NUMERIC NOT NULL DEFAULT 0,
    payment_date DATE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('paid', 'pending', 'partial')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE (student_id, month)
);

-- 5. Salary Payments Table
CREATE TABLE salary_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    month TEXT NOT NULL, -- Format 'YYYY-MM'
    amount_paid NUMERIC NOT NULL DEFAULT 0,
    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE (teacher_id, month)
);

-- 6. Messages Log Table
CREATE TABLE messages_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_type TEXT NOT NULL CHECK (recipient_type IN ('student', 'teacher')),
    recipient_id UUID NOT NULL,
    message_text TEXT NOT NULL,
    channel TEXT NOT NULL CHECK (channel IN ('whatsapp', 'sms')),
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    status TEXT NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'failed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages_log ENABLE ROW LEVEL SECURITY;

-- Create Policies for Authenticated Users (Admins / Staff)
-- Since it's an internal system, we grant full access to authenticated users
CREATE POLICY "Enable read access for authenticated users" ON teachers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert access for authenticated users" ON teachers FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Enable update access for authenticated users" ON teachers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable delete access for authenticated users" ON teachers FOR DELETE TO authenticated USING (true);

CREATE POLICY "Enable read access for authenticated users" ON batches FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert access for authenticated users" ON batches FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Enable update access for authenticated users" ON batches FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable delete access for authenticated users" ON batches FOR DELETE TO authenticated USING (true);

CREATE POLICY "Enable read access for authenticated users" ON students FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert access for authenticated users" ON students FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Enable update access for authenticated users" ON students FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable delete access for authenticated users" ON students FOR DELETE TO authenticated USING (true);

CREATE POLICY "Enable read access for authenticated users" ON fees FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert access for authenticated users" ON fees FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Enable update access for authenticated users" ON fees FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable delete access for authenticated users" ON fees FOR DELETE TO authenticated USING (true);

CREATE POLICY "Enable read access for authenticated users" ON salary_payments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert access for authenticated users" ON salary_payments FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Enable update access for authenticated users" ON salary_payments FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable delete access for authenticated users" ON salary_payments FOR DELETE TO authenticated USING (true);

CREATE POLICY "Enable read access for authenticated users" ON messages_log FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable insert access for authenticated users" ON messages_log FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Enable update access for authenticated users" ON messages_log FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Enable delete access for authenticated users" ON messages_log FOR DELETE TO authenticated USING (true);
