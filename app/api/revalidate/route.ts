import { revalidatePath } from 'next/cache';

// بيتندهه لوحة التحكم بعد أي تعديل عشان الموقع يتحدّث فورًا (بدل ما تستنى دقيقة).
// مسموح بس لو الطلب جاي من حساب الأدمن المسجّل في Supabase.
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const auth = req.headers.get('authorization') ?? '';
  if (!url || !key || !auth.startsWith('Bearer ')) {
    return Response.json({ ok: false }, { status: 401 });
  }
  const r = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: auth }, cache: 'no-store' });
  if (!r.ok) return Response.json({ ok: false }, { status: 401 });
  revalidatePath('/', 'layout');
  return Response.json({ ok: true });
}
