-- Migration: Governance & Collaboration Expansion
-- This script adds the governorate field, updates RLS for shared access, and expands data.

-- 1. Add governorate column
ALTER TABLE public.requests ADD COLUMN IF NOT EXISTS governorate TEXT;

-- 2. Update RLS policies for Shared Employee Access
-- Employees should see ALL requests and update ALL requests (excluding disabled profiles)

DROP POLICY IF EXISTS "Users can see their own requests or all if admin" ON public.requests;
CREATE POLICY "Employees and Admins can see all requests" 
ON public.requests FOR SELECT 
USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_disabled = false)
);

DROP POLICY IF EXISTS "Users can update their own requests or all if admin" ON public.requests;
CREATE POLICY "Employees and Admins can update all requests" 
ON public.requests FOR UPDATE 
USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_disabled = false)
);

-- 3. Expand Authorities Data
-- Remove old basic data to start fresh with categorized expansion
DELETE FROM public.authorities;

-- Ministries (وزارات)
INSERT INTO public.authorities (name, category) VALUES
('وزارة الدفاع', 'وزارة'),
('وزارة الداخلية', 'وزارة'),
('وزارة الخارجية', 'وزارة'),
('وزارة العدل', 'وزارة'),
('وزارة المالية', 'وزارة'),
('وزارة الصحة والسكان', 'وزارة'),
('وزارة التربية والتعليم والتعليم الفني', 'وزارة'),
('وزارة التعليم العالي والبحث العلمي', 'وزارة'),
('وزارة التضامن الاجتماعي', 'وزارة'),
('وزارة الإسكان والمرافق والمجتمعات العمرانية', 'وزارة'),
('وزارة التموين والتجارة الداخلية', 'وزارة'),
('وزارة الكهرباء والطاقة المتجددة', 'وزارة'),
('وزارة البترول والثروة المعدنية', 'وزارة'),
('وزارة الموارد المائية والري', 'وزارة'),
('وزارة النقل', 'وزارة'),
('وزارة الاتصالات وتكنولوجيا المعلومات', 'وزارة'),
('وزارة القوى العاملة', 'وزارة'),
('وزارة الأوقاف', 'وزارة'),
('وزارة السياحة والآثار', 'وزارة'),
('وزارة الزراعة واستصلاح الأراضي', 'وزارة'),
('وزارة الثقافة', 'وزارة'),
('وزارة البيئة', 'وزارة'),
('وزارة الطيران المدني', 'وزارة'),
('وزارة التجارة والصناعة', 'وزارة'),
('وزارة الدولة للهجرة وشؤون المصريين بالخارج', 'وزارة'),
('وزارة التنمية المحلية', 'وزارة'),
('وزارة التخطيط والتنمية الاقتصادية', 'وزارة'),
('وزارة الشباب والرياضة', 'وزارة'),
('وزارة الدولة للإنتاج الحربي', 'وزارة'),
('وزارة قطاع الأعمال العام', 'وزارة');

-- Authorities & Agencies (هيئات وأجهزة)
INSERT INTO public.authorities (name, category) VALUES
('هيئة الرقابة الإدارية', 'هيئة'),
('الهيئة العامة للاستثمار والمناطق الحرة', 'هيئة'),
('قناة السويس', 'هيئة'),
('جهاز حماية المستهلك', 'جهاز'),
('الهيئة القومية للتأمين الاجتماعي', 'هيئة'),
('الهيئة العامة للرقابة المالية', 'هيئة'),
('الجهاز المركزي للتعبئة العامة والإحصاء', 'جهاز'),
('الهيئة المصرية العامة للمواصفات والجودة', 'هيئة'),
('جهاز تنمية المشروعات المتوسطة والصغيرة والمتناهية الصغر', 'جهاز'),
('الهيئة العامة للتنمية الصناعية', 'هيئة'),
('المجلس القومي للمرأة', 'مجلس'),
('المجلس القومي لحقوق الإنسان', 'مجلس'),
('بوابة الشكاوى الحكومية الموحدة', 'أخرى');

-- Governorates as Authorities (if needed for direct local routing)
INSERT INTO public.authorities (name, category) VALUES
('محافظة القاهرة', 'محافظة'),
('محافظة الجيزة', 'محافظة'),
('محافظة الإسكندرية', 'محافظة'),
('محافظة القليوبية', 'محافظة'),
('محافظة الدقهلية', 'محافظة'),
('محافظة الغربية', 'محافظة'),
('محافظة الشرقية', 'محافظة'),
('محافظة المنوفية', 'محافظة'),
('محافظة البحيرة', 'محافظة'),
('محافظة كفر الشيخ', 'محافظة'),
('محافظة دمياط', 'محافظة'),
('محافظة بورسعيد', 'محافظة'),
('محافظة الإسماعيلية', 'محافظة'),
('محافظة السويس', 'محافظة'),
('محافظة شمال سيناء', 'محافظة'),
('محافظة جنوب سيناء', 'محافظة'),
('محافظة بني سويف', 'محافظة'),
('محافظة الفيوم', 'محافظة'),
('محافظة المنيا', 'محافظة'),
('محافظة أسيوط', 'محافظة'),
('محافظة سوهاج', 'محافظة'),
('محافظة قنا', 'محافظة'),
('محافظة الأقصر', 'محافظة'),
('محافظة أسوان', 'محافظة'),
('محافظة البحر الأحمر', 'محافظة'),
('محافظة الوادي الجديد', 'محافظة'),
('محافظة مطروح', 'محافظة');
