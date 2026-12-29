import '@/fonts/manrope.css';
import '@/styles/app.css';
import './style.css';
import { AccessFoot, AccessView, BrandMark, SidePanel } from '@/components/app';
import { rich } from '@/components/ui';
import { Backdrop } from '@/components/visuals';

// One card in the middle of a moving landscape in the brand colors
export default function Keyhole({ content }) {
  return (
    <div className="field-of-view">
      <Backdrop name={content.visuals?.background || 'contours'} />
      <main id="main">
        <BrandMark content={content} />
        <div className="card">
          <AccessView content={content} />
        </div>
        {content.side?.title && <p className="motto">{rich(content.side.title)}</p>}
      </main>
      <AccessFoot content={content} />
    </div>
  );
}
