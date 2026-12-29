import '@/fonts/manrope.css';
import '@/styles/app.css';
import './style.css';
import { Blocks, BrandMark, NavDrawer, Tools, ViewHead, ViewNav } from '@/components/app';

// Soft desk: a floating dark panel for the menu, large rounded cards, wide spaces
export default function Studio({ content }) {
  return (
    <div className="shell">
      <aside className="side">
        <div className="on-deep">
          <BrandMark content={content} />
          <ViewNav content={content} />
        </div>
      </aside>
      <div className="work">
        <header className="bar">
          <NavDrawer content={content} />
          <ViewHead content={content} />
          <Tools content={content} />
        </header>
        <main id="main">
          <Blocks content={content} />
        </main>
      </div>
    </div>
  );
}
