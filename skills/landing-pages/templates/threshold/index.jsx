import '@/fonts/bricolage-grotesque.css';
import '@/fonts/figtree.css';
import '@/styles/app.css';
import './style.css';
import { AccessFoot, AccessView, BrandMark, SidePanel } from '@/components/app';
import { Backdrop } from '@/components/visuals';

// Two halves: the form on plain paper, the message of the brand on a field of color with fine moving lines
export default function Threshold({ content }) {
  return (
    <div className="door">
      <div className="desk">
        <BrandMark content={content} />
        <main id="main">
          <AccessView content={content} />
        </main>
        <AccessFoot content={content} />
      </div>
      <aside className="wall on-primary">
        <Backdrop name={content.visuals?.background || 'threads'} />
        <SidePanel side={content.side} />
      </aside>
    </div>
  );
}
