import type { MetadataRoute } from 'next';

// GEO agentura musí jít příkladem: AI crawlery výslovně pouštíme na web.
export default function robots(): MetadataRoute.Robots {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://creatio-geo.vercel.app';
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: '/api/' },
      {
        userAgent: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'],
        allow: '/',
        disallow: '/api/',
      },
    ],
    sitemap: `${site}/sitemap.xml`,
  };
}
