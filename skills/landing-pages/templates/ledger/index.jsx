import '@/fonts/archivo.css';
import '@/fonts/figtree.css';
import '@/styles/app.css';
import './style.css';
import { Blocks, BrandMark, NavDrawer, Tools, ViewHead, ViewNav } from '@/components/app';

// Quiet office paper: sidebar with groups, hairlines, dense and even blocks
export default function Ledger({ content }) {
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
          <p>{content.view.label}</p>
          <Tools content={content} />
        </header>
        <main id="main">
          <ViewHead content={content} />
          <Blocks content={content} />
        </main>
      </div>
    </div>
  );
}
