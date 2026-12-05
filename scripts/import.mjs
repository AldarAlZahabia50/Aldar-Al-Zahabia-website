// Pulls books-data.xlsx + cover images from the client's Drive folder,
// writes data/books.json and public/covers/<id>.webp
// Run: node scripts/import.mjs
import ExcelJS from 'exceljs';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dl = (id) => `https://drive.usercontent.google.com/download?id=${id}&export=download`;
// books-data.xlsx in the Drive folder (re-uploaded 2026-12-02 with prices; old id 1hw8tJPBitQgjYjEFGgstZBnLmwnUivSE)
const SHEET_ID = '1toGetPtKAZHFZoMulVPC-CwzZ_pc1XfD';

// book row number (column م) -> Drive file id of its cover
const COVERS = {
  1: '1RJziqVtdsrjtkPPnmuZG0KZm1mmvzMnl', 2: '1E3CcmvXDeSUvNks4DGRx7JxwQe3546MU',
  3: '1oTQlHVZ9m4Lu9A0Oa74Pg8DfGKXiv1mn', 4: '1CdKw_sMBhr_vk6YOPzSM_m7zdntaAcBz',
  5: '1ebLvD892PTETwYBOeB5Kn0--OWsaSkwG', 6: '1dBjXgxAY4MOetH5uiHZOu-BmOy46lQTY',
  7: '1BZk07o5v9NxfCYFv9oNINqY_9fDWAdGw', 8: '1o3sGivRmVzUyp-8AxY7732myslNPZgPh',
  9: '1IUZoQu5JOowA3QUJhbuiuormO6iwd-l1', 10: '1dZIwRsMCS0VNjnrjsiz10XgXP0kwzZXO',
  11: '1tOJv3fM9UFZQamD3IeMjyxkYFeozqWqw', 12: '1umPRdqLLuwWxzaWuhw6V2DrrIJhEwKbp',
  13: '1QTJpMdxxFQClu0oGo3ULY0TTMxNB9XnH', 14: '10HorwpSiS8bdJsLGJHU6T0Woss5FomUi',
  15: '1aBqEvi2ossXom-jTj8KwlW3FD5Vw2ZbL', 16: '1ZI9eFZZGvnukmMpJUAO77rDogXdDfx8c',
  17: '126SJNa0TemCHi8Qa3BKNusCjmusK_Jf4', 18: '1ngPRu66YOcRPmcJceiwl79fO46R80fQm',
  19: '1TI5QqH72yZJfXqpZ8y-lwSfGh5Px_lwO', 20: '1Xh5OzUgigbzFwz1DlwOT7XYte0jJhcAd',
  21: '1ofpJWapLd0RoHpFHCgzvbr6l04jzCVi7', 22: '1CAYhl40_6HpDo0_hV8TrKkxzYlfqLiHf',
  23: '1-iCeCqkAX25XmLKVe9E_OzaH9unKo1E3', 24: '1GRFJw0-watPO5DC9vSwkBwczh9rFvQwY',
  25: '1aMyb8veMtluNajUH6C9fhKX9hcdDR2ZB', 26: '1jBsCPuCgQcvOvubTR0H7N1cWNWP36QHU',
  27: '1W4j5MSABarayJPCkAjESWtUHu0qfAmZM', 28: '15FlEjL987Qb1yPkE7Jr9SsMr_ZRq7ZWk',
  29: '1V6JrA9nOyYMGGIKSCILOtbHxNMuOhZ5y', 30: '1oQPH0N7FxZE3GOeQJh-UqG6JU809JAm6',
  31: '12sm1REGAHtKaACR44TGQnLEacLq-q8Zb', 32: '1Un6RRMYtNI4PUrKbziev7NVwb51hHAVj',
  33: '1yUarerT5tfEnJ6AM0YeV5-Gh12BFLPpf', 34: '1zmKsATGjC-Q5-kibnhKwlZfqf8BL28sU',
  35: '1AWvwdbEFWS8wXJZHufwLE4IiMUYJj9qo', 36: '1kslvIPVsiY0vnMEXTyO3-KtQdFEPZ4XF',
  37: '1TfrVRPzLlb9a3EPT9ncOu_tg28FuxE8o', 38: '1o8Rf_46h439f0YRDIKMw2m5o9DL6sCGz',
  39: '1JDm-XxsIjnywvECSXUcaoM52S4d4T9jv', 40: '18_AX1KVrMXF2hoCGdzoW4FichWWbRhYy',
  41: '1iSIDfEGAOjMsW5mfzTNCpaePKd8gq1D5', 42: '14RTW_wV8RdkO8b5zJ27eBxhtKDoNDDJW',
  43: '1emFh5szWlBC4kBFC5WiTxV0TIqjQ23Nl', 44: '1QSRa1NzZNc6ETgm9gz9dTBfZd1lzIT_i',
  45: '1W5-9b4zGFFSkmv8c2vINiftTbiNNYYzl', 46: '11TGjPwmea1PvOH1V3TuY0uJU7Hy6qhhu',
  47: '1LjUSqF6WGriqfcd4QAOTaT7d5wtDY91P', 48: '1BIixi9aJtNPrt9_xVgrHxS5OJ6yooGbV',
  49: '1li3_YMRg08V0BMaV-20j5KDYlrDK7oVN', 50: '1HaX9H9iqpjjZIERvyUO11sipNPfqDSQ2',
  51: '1f-9pRz83jlokDSU6vAfPrBLKraDoLeeX', 52: '1uMBAbBr89joeorWeFDhTf43Wi8pQZyqL',
  53: '1hfgHzQhUIbZ3CBXkgVNW0RjrqbqUO1UO', 54: '16xw6U39GC5KFxgPG3BS_ZQpIh-w-03mB',
  55: '1Krxe590xxNxhwcCCJrtlZmshZ0RtxZtq', 56: '1AT3nOCPuBkj_iRq9GYANPYwFEXUTwu6y',
  57: '1AEjYdHUPXojJxleA6xdidIBli9sr_t_K', 58: '184cF-Vm1GT4x_p34ugnOPwHln8elfn_x',
  59: '1Rqi-Ewbhr5FjIUJejQTME1y4JL-u6SZK', 60: '1-IbPXTrvtychEbKzijcczOM6C8yy76KK',
  61: '1AsVcF2rkWE-8qKK_qakXIy9_j6hcRKWs', 62: '1k9qOo0FLXpJyCGkUOp26d67waT2lZQXe',
  63: '1RL_OV10HXrzrMD2Xx-eJnvUVROm7Uz5s', 64: '1rRUOaXjamdMn3roL24FzbgicHD1pLefW',
  65: '1OXTimUBDcpFh0eSt-hFQ-anIfkP8a2ml', 66: '1OXgsNnlWYiZQ_12db7_jk0YkYmMJbuPl',
  67: '1_mv_KFVBIhImqgyBApfVqn9Q-8Nq9yC6', 68: '1pfRkJjBnUxxU1LoZylLS5wdwAV3J2cws',
  69: '1EWaX7pDpzospYxqDph-CnlcXTJaMkX_Z', 70: '1RAdbGLEWtQPnkBc4rwc8zCRTbiW-ZwPI',
  // 71 الفقه على المذاهب الأربعة: no cover in Drive -> generated placeholder
};

const CATEGORY_SLUGS = {
  'روايات عالمية': 'world-novels',
  'روايات (عربي-إنجليزي)': 'bilingual-novels',
  'تنمية ذاتية وعلم نفس': 'self-development',
  'أدب عربي': 'arabic-literature',
  'كتب دينية': 'religious',
};

async function fetchBuf(id) {
  for (let i = 0; i < 3; i++) {
    const r = await fetch(dl(id));
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    await new Promise((s) => setTimeout(s, 1000 * (i + 1)));
  }
  throw new Error('download failed ' + id);
}

const cellText = (v) => {
  if (v == null) return '';
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map((t) => t.text).join('');
    if (v.text) return String(v.text);
    if (v.result != null) return String(v.result);
  }
  return String(v);
};
const clean = (s) => s.replace(/\\([!*])/g, '$1').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

const wb = new ExcelJS.Workbook();
await wb.xlsx.load(await fetchBuf(SHEET_ID));
const ws = wb.worksheets[0];

// Find columns by header text, so column order/additions in the sheet don't break the import.
const header = {};
ws.getRow(1).eachCell((c, i) => { header[clean(cellText(c.value))] = i; });
const col = (...keys) => {
  const k = Object.keys(header).find((h) => keys.some((key) => h.includes(key)));
  return k ? header[k] : null;
};
const C = { num: col('م'), title: col('عنوان'), author: col('المؤلف'), category: col('التصنيف'), best: col('الأكثر مبيع'), price: col('السعر', 'الاسعار', 'الأسعار'), desc: col('نبذة') };
for (const k of ['title', 'author', 'category', 'desc']) if (!C[k]) throw new Error(`column not found: ${k} (headers: ${Object.keys(header).join(' | ')})`);

// If the sheet has no bestseller column, keep the flags from the previous import.
let prevBest = {};
try {
  const prev = JSON.parse(await fs.readFile(path.join(ROOT, 'data/books.json'), 'utf8'));
  prevBest = Object.fromEntries(prev.map((b) => [b.id, b.bestseller]));
} catch {}

const books = [];
ws.eachRow((row, n) => {
  if (n === 1) return;
  const get = (c) => (c ? clean(cellText(row.getCell(c).value)) : '');
  const title = get(C.title);
  if (!title) return;
  const id = Number(get(C.num)) || n - 1;
  const priceNum = Number(get(C.price).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g, ''));
  books.push({
    id,
    slug: String(id),
    title,
    author: get(C.author),
    category: get(C.category),
    categorySlug: CATEGORY_SLUGS[get(C.category)] ?? 'other',
    bestseller: C.best ? get(C.best) === 'نعم' : Boolean(prevBest[id]),
    description: get(C.desc).replace(/^["\s]+|["\s]+$/g, ''),
    cover: COVERS[id] ? `/covers/${id}.webp` : null,
    price: priceNum > 0 ? priceNum : null,
  });
});
console.log('columns:', C);

await fs.mkdir(path.join(ROOT, 'public/covers'), { recursive: true });
await fs.mkdir(path.join(ROOT, 'data'), { recursive: true });

const queue = books.filter((b) => b.cover);
let done = 0;
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const b = queue.shift();
      const out = path.join(ROOT, 'public/covers', `${b.id}.webp`);
      try { await fs.access(out); done++; continue; } catch {}
      const buf = await fetchBuf(COVERS[b.id]);
      await sharp(buf).rotate().resize({ width: 600, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
      done++;
    }
  })
);

await fs.writeFile(path.join(ROOT, 'data/books.json'), JSON.stringify(books, null, 2));
console.log(`books: ${books.length}, covers: ${done}, no cover: ${books.filter((b) => !b.cover).map((b) => b.title).join(', ')}`);
