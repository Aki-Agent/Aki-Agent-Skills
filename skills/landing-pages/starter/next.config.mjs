// The landing is always a static export: `next build` writes the finished site to out/.
// To host it in a subfolder: NEXT_PUBLIC_BASE_PATH=/campaign npm run build
export default {
  output: 'export',
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  images: { unoptimized: true },
  turbopack: { root: import.meta.dirname },
};
