import '@/fonts/big-shoulders.css';
import '@/fonts/figtree.css';
import '@/styles/app.css';
import './style.css';
import { AccessFoot, AccessView, BrandMark, SidePanel } from '@/components/app';
import { Backdrop, Seal } from '@/components/visuals';

// Travel document: a perforated card with a turning stamp on a field of loud color
export default function Passport({ content }) {
  return (
    <div className="counter on-primary">
      <Backdrop name={content.visuals?.background || 'rays'} />
      <div className="pair">
        <header>
          <BrandMark content={content} />
          <SidePanel side={content.side} />
        </header>
        <main id="main" className="paper neutral">
          <div className="stub">
            <span>{content.brand.name}</span>
            <span>{content.view.label}</span>
          </div>
          <AccessView content={content} />
          <Seal text={content.brand.name} ornament="star" />
        </main>
      </div>
      <AccessFoot content={content} />
    </div>
  );
}
