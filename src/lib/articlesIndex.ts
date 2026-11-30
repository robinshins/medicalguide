import { FieldPath } from 'firebase-admin/firestore';
import { db } from './firebase';
import type { Article, ArticleSummary } from './types';

const INDEX_COLLECTION = 'articles-index';
// 색인은 여러 문서로 나눠 전체 글을 담는다(문서 1개 1MB 제한).
//   articles-index/{category}-{lang}        head: 최신 SHARD_MAX_ITEMS 이하
//   articles-index/{category}-{lang}_a1..aN 보관 shard (a1이 가장 오래됨)
// publish-action.js, rebuild-articles-index.js와 같은 규칙을 유지할 것.
export const SHARD_MAX_ITEMS = 400;

function indexId(category: string, lang: string): string {
  return `${category}-${lang}`;
}

// `_a` 접두 범위로 조회한다. `dental-es`가 `dental-es-MX`를 잡지 않도록.
function archiveQuery(headId: string) {
  return db.collection(INDEX_COLLECTION)
    .where(FieldPath.documentId(), '>=', `${headId}_a`)
    .where(FieldPath.documentId(), '<', `${headId}_a\uf8ff`);
}

function byPublishedDesc(a: ArticleSummary, b: ArticleSummary): number {
  return (b.publishedAt || '').localeCompare(a.publishedAt || '');
}

export function toArticleSummary(article: Article): ArticleSummary {
  return {
    id: article.id,
    slug: article.slug,
    category: article.category,
    lang: article.lang,
    title: article.title,
    metaDescription: article.metaDescription,
    publishedAt: article.publishedAt,
    region: article.region,
    specialty: article.specialty,
  };
}

// Atomic upsert across head + archive shards. Nothing is dropped.
// Safe under concurrent publishes via Firestore transaction.
export async function upsertArticleIndex(article: Article): Promise<void> {
  const headId = indexId(article.category, article.lang);
  const summary = toArticleSummary(article);

  await db.runTransaction(async (tx) => {
    const [headSnap, archiveSnap] = await Promise.all([
      tx.get(db.collection(INDEX_COLLECTION).doc(headId)),
      tx.get(archiveQuery(headId)),
    ]);
    const shards = new Map<string, ArticleSummary[]>();
    shards.set(headId, (headSnap.data()?.items as ArticleSummary[]) || []);
    archiveSnap.docs.forEach(d => shards.set(d.id, (d.data().items as ArticleSummary[]) || []));
    const changed = new Set<string>([headId]);

    for (const [id, items] of shards) {
      const kept = items.filter(x => x.id !== summary.id);
      if (kept.length !== items.length) { shards.set(id, kept); changed.add(id); }
    }

    const head = [summary, ...shards.get(headId)!].sort(byPublishedDesc);
    const overflow = head.splice(SHARD_MAX_ITEMS);
    shards.set(headId, head);

    if (overflow.length) {
      let n = archiveSnap.docs.length;
      let target = `${headId}_a${n}`;
      if (n === 0 || shards.get(target)!.length + overflow.length > SHARD_MAX_ITEMS) {
        n += 1;
        target = `${headId}_a${n}`;
      }
      shards.set(target, [...overflow, ...(shards.get(target) || [])].sort(byPublishedDesc));
      changed.add(target);
    }

    for (const id of changed) {
      tx.set(db.collection(INDEX_COLLECTION).doc(id), {
        category: article.category,
        lang: article.lang,
        items: shards.get(id),
        updatedAt: new Date().toISOString(),
      });
    }
  });
}

export async function readArticleIndex(lang: string, category: string): Promise<ArticleSummary[]> {
  const headId = indexId(category, lang);
  const [head, archives] = await Promise.all([
    db.collection(INDEX_COLLECTION).doc(headId).get(),
    archiveQuery(headId).get(),
  ]);
  const items = [head, ...archives.docs].flatMap(d => (d.data()?.items as ArticleSummary[]) || []);
  return items.sort(byPublishedDesc);
}

export async function readArticleIndexesAllCategories(lang: string): Promise<ArticleSummary[]> {
  const [dental, derma] = await Promise.all([
    readArticleIndex(lang, 'dental'),
    readArticleIndex(lang, 'dermatology'),
  ]);
  const merged = [...dental, ...derma];
  merged.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
  return merged;
}
