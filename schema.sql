-- ============================================================
-- نظام منصة خدمة المواطنين - الإصدار النهائي (Bulletproof)
-- شركة MZ for tech solutions
-- طبّق هذا الملف في Supabase SQL Editor
-- ============================================================

-- 1. تنظيف شامل (Clean Slate)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP TRIGGER IF EXISTS set_request_number ON public.requests;
DROP FUNCTION IF EXISTS public.generate_request_number();
DROP TRIGGER IF EXISTS update_requests_updated_at ON public.requests;
DROP FUNCTION IF EXISTS public.update_updated_at();

DROP TABLE IF EXISTS public.status_history CASCADE;
DROP TABLE IF EXISTS public.requests CASCADE;
DROP TABLE IF EXISTS public.authorities CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

DROP TYPE IF EXISTS public.user_role CASCADE;
DROP TYPE IF EXISTS public.request_status CASCADE;
DROP TYPE IF EXISTS public.authority_category CASCADE;
DROP SEQUENCE IF EXISTS public.request_seq;

-- 2. إنشاء الأنواع (Enums)
CREATE TYPE public.user_role AS ENUM ('admin', 'employee');
CREATE TYPE public.request_status AS ENUM ('new', 'sent_to_authority', 'response_received', 'delivered');
CREATE TYPE public.authority_category AS ENUM ('وزارة', 'هيئة', 'محافظة', 'جهاز', 'مجلس', 'أخرى');

-- 3. دالة التحقق من رتبة المدير (نسخة مستقرة وسريعة)
CREATE OR REPLACE FUNCTION public.is_admin() 
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public;

-- 4. جدول الملفات الشخصية (Profiles)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  role public.user_role NOT NULL DEFAULT 'employee',
  is_disabled BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- فهارس السرعة (Indices)
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_is_disabled ON public.profiles(is_disabled);
CREATE INDEX IF NOT EXISTS idx_profiles_id_role_is_disabled ON public.profiles(id, role, is_disabled);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- قراءة الملف الشخصي: صاحب الحساب أو الأدمن (يمنع المعطلين من القراءة)
CREATE POLICY "Profiles are viewable by owner or admin" 
ON public.profiles FOR SELECT 
USING (
  (auth.uid() = id AND is_disabled = false) 
  OR 
  public.is_admin()
);

-- تحديث الملف الشخصي: صاحب الحساب فقط
CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id);

-- 5. دالة مزامنة المستخدمين (فائقة القوة)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1), 'مستخدم جديد'),
    COALESCE(NEW.email, ''),
    CASE 
      WHEN (NEW.raw_user_meta_data->>'role' = 'admin' OR NEW.email ILIKE '%admin%' OR NEW.email ILIKE '%amir%') THEN 'admin'::public.user_role
      ELSE 'employee'::public.user_role
    END
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    email = EXCLUDED.email,
    role = EXCLUDED.role;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- نضمن إنشاء الحساب في Auth حتى لو فشل الـ Profile مؤقتاً
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. جدول الجهات المختصة
CREATE TABLE public.authorities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  category public.authority_category NOT NULL DEFAULT 'وزارة',
  governorate TEXT, -- NULL for global, non-NULL for regional
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.authorities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authorities are readable by all" ON public.authorities FOR SELECT USING (true);
CREATE POLICY "Admins can manage authorities" ON public.authorities FOR ALL USING (
  public.is_admin()
);

-- 7. جدول الطلبات
CREATE TABLE public.requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  request_number TEXT UNIQUE,
  title TEXT NOT NULL,
  authority_id UUID REFERENCES public.authorities(id) ON DELETE SET NULL,
  applicant_name TEXT NOT NULL,
  national_id TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  pdf_url TEXT,
  response_text TEXT,
  response_pdf_url TEXT,
  notes TEXT,
  governorate TEXT, -- The governorate this request belongs to
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  last_modified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  archived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- فهارس السرعة للطلبات
CREATE INDEX IF NOT EXISTS idx_requests_created_by ON public.requests(created_by);
CREATE INDEX IF NOT EXISTS idx_requests_status ON public.requests(status);
CREATE INDEX IF NOT EXISTS idx_requests_created_at ON public.requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_requests_number ON public.requests(request_number);

ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Employees can see all requests" 
ON public.requests FOR SELECT 
USING (
  (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_disabled = false))
  OR 
  public.is_admin()
);

CREATE POLICY "Public can track requests by number" 
ON public.requests FOR SELECT 
USING (auth.role() = 'anon');

CREATE POLICY "Authenticated users can create requests" 
ON public.requests FOR INSERT 
WITH CHECK (
  auth.role() = 'authenticated' 
  AND 
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_disabled = false)
);

CREATE POLICY "Employees can update all requests" 
ON public.requests FOR UPDATE 
USING (
  (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_disabled = false))
  OR 
  public.is_admin()
);

-- تلقائية رقم الطلب
CREATE SEQUENCE public.request_seq START 1;
CREATE OR REPLACE FUNCTION public.generate_request_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.request_number IS NULL THEN
    NEW.request_number := 'REQ-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(nextval('public.request_seq')::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_request_number BEFORE INSERT ON public.requests FOR EACH ROW EXECUTE FUNCTION public.generate_request_number();

-- 7. جدول السجل
CREATE TABLE public.status_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID REFERENCES public.requests(id) ON DELETE CASCADE,
  status public.request_status NOT NULL,
  note TEXT,
  changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.status_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Status history follows request visibility" 
ON public.status_history FOR SELECT 
USING (
  EXISTS (SELECT 1 FROM public.requests r WHERE r.id = request_id)
);

CREATE POLICY "Authenticated users can insert status history" 
ON public.status_history FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');

-- 8. ملاحظة: تم نقل بيانات الجهات إلى ملف هجرة منفصل (migration_regional_authorities.sql)
-- نظراً لضخامة البيانات (780+ جهة).

-- 9. كود الإصلاح والمزامنة (هام جداً للمستخدمين القدامى)
-- قم بتشغيل هذا الجزء يدوياً إذا كان لديك مستخدمين مسجلين مسبقاً
INSERT INTO public.profiles (id, full_name, email, role)
SELECT 
  id, 
  COALESCE(raw_user_meta_data->>'full_name', split_part(email, '@', 1), 'مستخدم'), 
  email, 
  CASE 
    WHEN (email ILIKE '%admin%' OR email ILIKE '%amir%') THEN 'admin'::public.user_role
    ELSE COALESCE((raw_user_meta_data->>'role')::public.user_role, 'employee')
  END
FROM auth.users
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  role = EXCLUDED.role;
