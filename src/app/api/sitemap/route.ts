import { SUPPORTED_LANGUAGES } from '@/lib/i18n';
import { sitemapBaseUrl, xmlResponse } from '@/lib/sitemap';

// /sitemap.xml: 언어별 사이트맵 색인. 글이 늘어도 파일 하나가 응답 크기 한도를 넘지 않게 나눈다.
export const revalidate = 86400;

export async function GET() {
  const baseUrl = sitemapBaseUrl();
  const items = SUPPORTED_LANGUAGES.map(lang => `<sitemap><loc>${baseUrl}/sitemaps/${lang}.xml</loc></sitemap>`);
  return xmlResponse(`<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items.join('\n')}
</sitemapindex>`);
}
