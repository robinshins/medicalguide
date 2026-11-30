export function sitemapBaseUrl(): string {
  let baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.medicalguide.co.kr').trim();
  if (!/^https?:\/\//.test(baseUrl)) baseUrl = `https://${baseUrl}`;
  return baseUrl.replace(/\/+$/, '');
}

export function xmlResponse(xml: string): Response {
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
