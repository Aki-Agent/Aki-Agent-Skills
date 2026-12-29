import '@/fonts/bricolage-grotesque.css';
import '@/fonts/figtree.css';
import '@/styles/app.css';
import './style.css';
import { Blocks, BrandMark, NavDrawer, Tools, ViewHead, ViewNav } from '@/components/app';

// Sunlit hall: the menu runs along a band of color and the content rises over its edge
export default function Atrium({ content }) {
  return (
    <div className="shell">
      <header className="top on-primary">
        <div className="bar">
          <NavDrawer content={content} />
          <BrandMark content={content} />
          <Tools content={content} />
        </div>
        <div className="row">
          <ViewNav content={content} />
        </div>
        <ViewHead content={content} />
      </header>
      <main id="main">
        <Blocks content={content} />
      </main>
    </div>
  );
}
