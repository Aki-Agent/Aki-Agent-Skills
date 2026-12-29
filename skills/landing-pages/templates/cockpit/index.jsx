import '@/fonts/space-grotesk.css';
import '@/fonts/figtree.css';
import '@/styles/app.css';
import './style.css';
import { Blocks, BrandMark, NavDrawer, Tools, ViewHead, ViewNav } from '@/components/app';

// Control room at night: rail of icons, one ruled surface without gaps, figures in large type
export default function Cockpit({ content }) {
  return (
    <div className="shell">
      <aside className="side">
        <div>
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
