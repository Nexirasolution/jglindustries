const BASE_URL = 'https://jglindustries1971.co.in';

export default function sitemap() {
  const lastModified = new Date();

  // Edit this list to match the actual pages in your app/ folder
  const routes = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' },
    { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/products', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/gallery', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.8, changeFrequency: 'yearly' },
  ];

  return routes.map(({ path, priority, changeFrequency }) => ({
    url: `${BASE_URL}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}