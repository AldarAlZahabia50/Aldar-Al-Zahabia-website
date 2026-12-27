// Store settings — edit here.
export const SITE = {
  name: 'الدار الذهبية',
  tagline: 'روائع الأدب العالمي والعربي بين يديك',
  // WhatsApp number that receives orders, international format without "+" (e.g. 2010xxxxxxxx).
  // Approved by the client 2026-12-05 (01055693501). An env var NEXT_PUBLIC_WHATSAPP overrides it.
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || '201055693501',
  // Facebook page username used for Messenger orders (facebook.com/AlZahabiabookstore -> m.me/AlZahabiabookstore)
  messenger: 'AlZahabiabookstore',
  currency: 'جنيه',
  // Bundle offer — OFF until the client approves it (2026-12-02).
  // To enable: bundle: { minQty: 3, percent: 10 } as Bundle | null
  bundle: null as Bundle | null,
};

export type Bundle = { minQty: number; percent: number };

export const GOVERNORATES = [
  'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الشرقية', 'الدقهلية', 'الغربية', 'المنوفية',
  'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'الفيوم', 'بني سويف',
  'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد',
  'مطروح', 'شمال سيناء', 'جنوب سيناء',
];
