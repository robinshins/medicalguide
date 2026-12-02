// 미리 써 둔 글(staged_articles)을 order 순서대로 RELEASE_COUNT편 공개한다.
// 해당 키워드는 status='local'이라 일반 발행 크론이 가져가지 않는다.
const admin = require('firebase-admin');
const { upsertArticleIndex } = require('./publish-action');

// 정식 호스트는 www다(apex는 307). 네이버 IndexNow는 apex 주소를 403으로 거절한다.
const HOST = 'www.medicalguide.co.kr';
const SITE_URL = `https://${HOST}`;
const KEY = 'c3452bc6ba68afc0a9746c8a940551a6';

async function submitToIndexNow(urls) {
  const body = JSON.stringify({ host: HOST, key: KEY, keyLocation: `${SITE_URL}/${KEY}.txt`, urlList: urls });
  for (const endpoint of ['https://api.indexnow.org/indexnow', 'https://www.bing.com/indexnow', 'https://searchadvisor.naver.com/indexnow']) {
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body });
      console.log(`[IndexNow] ${new URL(endpoint).host}: ${res.status}`);
    } catch (e) {
      console.log(`[IndexNow] ${new URL(endpoint).host} failed: ${e.message}`);
    }
  }
}

async function main() {
  const db = admin.firestore();
  const count = Number(process.env.RELEASE_COUNT || 1);
  const snap = await db.collection('staged_articles').where('released', '==', false).select('order').get();
  const ids = snap.docs.sort((a, b) => a.data().order - b.data().order).slice(0, count).map(d => d.id);
  console.log(`[release] waiting ${snap.size}, releasing ${ids.length}`);

  const urls = [];
  for (const id of ids) {
    const ref = db.collection('staged_articles').doc(id);
    const s = (await ref.get()).data();
    const now = new Date().toISOString();
    const ko = { ...s.ko, publishedAt: now };
    if ((await db.collection('articles').doc(ko.id).get()).exists) {
      console.log(`[release] skip ${id}: article already exists`);
      await ref.update({ released: true, releasedAt: now, skipped: true });
      continue;
    }
    const docs = [ko, ...s.translations.map(t => ({ ...ko, id: `${ko.category}-${ko.slug}-${t.lang}`, lang: t.lang, title: t.title, metaDescription: t.metaDescription, content: t.content }))];
    for (const doc of docs) {
      await db.collection('articles').doc(doc.id).set(doc);
      await upsertArticleIndex(doc);
      urls.push(`${SITE_URL}/${doc.lang}/${doc.category}/${doc.slug}`);
    }
    await db.collection('keywords').doc(s.keywordId).update({ status: 'published', publishedAt: now, retryCount: 0, lastError: null });
    await ref.update({ released: true, releasedAt: now });
    console.log(`[release] published ${ko.slug} (${docs.length} docs)`);
  }
  if (urls.length) await submitToIndexNow(urls);
  process.exit(0);
}

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { submitToIndexNow, SITE_URL };
