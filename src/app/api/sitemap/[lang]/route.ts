import { SUPPORTED_LANGUAGES } from '@/lib/i18n';
import { getAllArticleSlugsFromIndex } from '@/lib/articles';
import { sitemapBaseUrl, xmlResponse } from '@/lib/sitemap';
import type { SupportedLang } from '@/lib/types';

export const revalidate = 21600; // 6h
export const dynamicParams = true;

export async function GET(_req: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = raw.replace(/\.xml$/, '');
  if (!SUPPORTED_LANGUAGES.includes(lang as SupportedLang)) return new Response('Not found', { status: 404 });

  const baseUrl = sitemapBaseUrl();
  // 홈·카테고리처럼 계속 바뀌는 페이지에만 쓴다. 글에는 실제 발행일을 쓴다.
  const now = new Date().toISOString();
  const lastmodOf = (publishedAt?: string) => {
    if (!publishedAt) return now;
    const d = new Date(publishedAt);
    return Number.isNaN(d.getTime()) ? now : d.toISOString();
  };

  const urls: string[] = [
    `<url><loc>${baseUrl}/${lang}</loc><lastmod>${now}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>`,
  ];
  for (const cat of ['dental', 'dermatology']) {
    urls.push(`<url><loc>${baseUrl}/${lang}/${cat}</loc><lastmod>${now}</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>`);
    urls.push(`<url><loc>${baseUrl}/${lang}/${cat}/pricing</loc><lastmod>${now}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`);
  }

  // 색인을 못 읽으면 에러를 그대로 낸다(빈 사이트맵이 캐시되지 않게).
  for (const a of await getAllArticleSlugsFromIndex(lang)) {
    urls.push(`<url><loc>${baseUrl}/${a.lang}/${a.category}/${a.slug}</loc><lastmod>${lastmodOf(a.publishedAt)}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`);
  }

  return xmlResponse(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`);
}
