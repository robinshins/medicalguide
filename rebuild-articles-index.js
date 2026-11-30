// One-shot backfill: rebuilds articles-index/{category}-{lang} documents from
// the existing collections. Collection → category mapping is authoritative:
//   articles       → dental
//   articles_derma → dermatology
// This mirrors how pages read data (getCollection() in src/lib/articles.ts) and
// keeps out any cross-site contamination in the shared Firebase project.
//
// Usage: node rebuild-articles-index.js

const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

const serviceAccount = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'medicalkorea-2205a-firebase-adminsdk-fbsvc-70fd6e21f4.json'), 'utf8')
);
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

const INDEX_COLLECTION = 'articles-index';
const SHARD_MAX_ITEMS = 400; // src/lib/articlesIndex.ts, publish-action.js와 같게
const COLLECTIONS = [
  { name: 'articles', category: 'dental' },
  { name: 'articles_derma', category: 'dermatology' },
];

function summaryFrom(doc, enforcedCategory) {
  return {
    id: doc.id,
    slug: doc.slug,
    category: enforcedCategory,
    lang: doc.lang,
    title: doc.title,
    metaDescription: doc.metaDescription,
    publishedAt: doc.publishedAt,
    region: doc.region,
    specialty: doc.specialty,
  };
}

async function rebuildFromCollection({ name, category }) {
  console.log(`\n[Rebuild] Scanning ${name} (category=${category})...`);
  const byLang = new Map();
  const snap = await db.collection(name).select(
    'id', 'slug', 'category', 'lang', 'title', 'metaDescription',
    'publishedAt', 'region', 'specialty'
  ).get();
  console.log(`  Read ${snap.size} docs`);
  snap.docs.forEach(d => {
    const data = d.data();
    if (!data.lang) return;
    // Collection is authoritative for category — filter out docs whose category
    // field disagrees with the collection (cross-site contamination).
    if (data.category && data.category !== category) return;
    const list = byLang.get(data.lang) || [];
    list.push(summaryFrom(data, category));
    byLang.set(data.lang, list);
  });
  return byLang;
}

// head = 최신 400편, 나머지는 _a1(가장 오래됨).._aN
async function writeIndexDocs(category, lang, items, written) {
  items.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
  const headId = `${category}-${lang}`;
  const docs = [[headId, items.slice(0, SHARD_MAX_ITEMS)]];
  const rest = items.slice(SHARD_MAX_ITEMS).reverse(); // 오래된 것부터
  for (let i = 0, n = 1; i < rest.length; i += SHARD_MAX_ITEMS, n++) {
    docs.push([`${headId}_a${n}`, rest.slice(i, i + SHARD_MAX_ITEMS).reverse()]);
  }
  for (const [id, chunk] of docs) {
    await db.collection(INDEX_COLLECTION).doc(id).set({
      category,
      lang,
      items: chunk,
      updatedAt: new Date().toISOString(),
    });
    written.add(id);
  }
  console.log(`  ${headId}: ${items.length} total → ${docs.length} docs`);
}

async function main() {
  // 먼저 덮어쓰고, 남는 문서만 지운다(색인이 비는 구간이 없도록).
  const written = new Set();
  for (const col of COLLECTIONS) {
    const byLang = await rebuildFromCollection(col);
    console.log(`\n[Rebuild] Writing ${byLang.size} languages for ${col.category}...`);
    for (const [lang, items] of byLang) {
      await writeIndexDocs(col.category, lang, items, written);
    }
  }
  const existing = await db.collection(INDEX_COLLECTION).get();
  for (const d of existing.docs) if (!written.has(d.id)) await deleteIndexDoc(d.id);
  console.log('\n[Rebuild] Done.');
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
