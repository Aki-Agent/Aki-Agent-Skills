import { themes, tokens } from '@/lib/colors';
import { clean, withView } from '@/lib/content';

// Wraps a template: derives the color roles, sets the classes of the page and adds the skip link.
// view and base are only for the layouts with several screens (admin, access).
export function Page({ template, info, content: raw, view, base }) {
  const cleaned = clean(raw), app = Boolean(cleaned.views);
  const colors = { ...info.colors, ...cleaned.colors }, { vars, dark } = tokens(colors);
  const content = app ? withView({ ...cleaned, colors }, view, base) : cleaned;
  const rule = (selector, set) => `${selector}{${Object.entries(set).map(([k, v]) => `--${k}:${v}`).join(';')}}`;
  let css = rule(':root', vars);
  if (app) {
    const { theme, other } = themes(colors);
    css += `:root{color-scheme:${theme}}${rule(`:root[data-theme=${other.theme}]`, other.vars)}:root[data-theme=${other.theme}]{color-scheme:${other.theme}}`;
  }
  const Template = template;
  const long = String(content.hero?.title || '').length > 44;
  return (
    <div id="top" className={`page-root t-${info.name} ${dark ? 'is-dark' : 'is-light'}${long ? ' long-title' : ''}`}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {app && <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}" }} />}
      <a className="skip" href="#main">{content.ui.skip}</a>
      <Template content={content} />
    </div>
  );
}

// <head>: title, description, social image and a favicon with the initial of the brand.
export function pageMetadata(content, info, view) {
  const { meta = {}, brand = {}, views } = content;
  const { vars } = tokens({ ...info.colors, ...content.colors });
  const letter = (brand.name || '•')[0].toUpperCase().replace(/[<&>]/g, '');
  const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${vars.primary}"/><text x="32" y="45" font-family="Arial,sans-serif" font-size="38" font-weight="700" text-anchor="middle" fill="${vars['on-primary']}">${letter}</text></svg>`;
  const url = /^https?:/i.test(meta.url || '') ? meta.url.replace(/\/?$/, '/') : null;
  const image = url && meta.image?.src ? [new URL(meta.image.src.replace(/^\//, ''), url).href] : undefined;
  // Screens of an application: the name of the view in the title, and out of the search engines.
  if (views) {
    const now = views.find(v => v.id === view) || views[0];
    return { title: `${now.label} · ${brand.name}`, description: meta.description, robots: { index: false, follow: false }, icons: { icon: `data:image/svg+xml,${encodeURIComponent(icon)}` } };
  }
  return {
    title: meta.title,
    description: meta.description,
    icons: { icon: `data:image/svg+xml,${encodeURIComponent(icon)}` },
    openGraph: { type: 'website', title: meta.title, description: meta.description, ...(url && { url }), ...(image && { images: image }) },
    ...(url && { alternates: { canonical: url } }),
    ...(image && { twitter: { card: 'summary_large_image' } }),
  };
}

// Routes of the views for the static export.
export const viewParams = content => content.views.map((v, i) => ({ view: i ? [v.id] : [] }));

export const pageViewport = (content, info) => ({ themeColor: tokens({ ...info.colors, ...content.colors }).vars.page });
