import { tokens } from '@/lib/colors';
import { clean } from '@/lib/content';

// Wraps a template: derives the color roles, sets the classes of the page and adds the skip link.
export function Page({ template, info, content: raw }) {
  const content = clean(raw);
  const { vars, dark } = tokens({ ...info.colors, ...content.colors });
  const css = `:root{${Object.entries(vars).map(([k, v]) => `--${k}:${v}`).join(';')}}`;
  const Template = template;
  const long = String(content.hero?.title || '').length > 44;
  return (
    <div id="top" className={`page-root t-${info.name} ${dark ? 'is-dark' : 'is-light'}${long ? ' long-title' : ''}`}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <a className="skip" href="#main">{content.ui.skip}</a>
      <Template content={content} />
    </div>
  );
}

// <head>: title, description, social image and a favicon with the initial of the brand.
export function pageMetadata(content, info) {
  const { meta = {}, brand = {} } = content;
  const { vars } = tokens({ ...info.colors, ...content.colors });
  const letter = (brand.name || '•')[0].toUpperCase().replace(/[<&>]/g, '');
  const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${vars.primary}"/><text x="32" y="45" font-family="Arial,sans-serif" font-size="38" font-weight="700" text-anchor="middle" fill="${vars['on-primary']}">${letter}</text></svg>`;
  const url = /^https?:/i.test(meta.url || '') ? meta.url.replace(/\/?$/, '/') : null;
  const image = url && meta.image?.src ? [new URL(meta.image.src.replace(/^\//, ''), url).href] : undefined;
  return {
    title: meta.title,
    description: meta.description,
    icons: { icon: `data:image/svg+xml,${encodeURIComponent(icon)}` },
    openGraph: { type: 'website', title: meta.title, description: meta.description, ...(url && { url }), ...(image && { images: image }) },
    ...(url && { alternates: { canonical: url } }),
    ...(image && { twitter: { card: 'summary_large_image' } }),
  };
}

export const pageViewport = (content, info) => ({ themeColor: tokens({ ...info.colors, ...content.colors }).vars.page });
