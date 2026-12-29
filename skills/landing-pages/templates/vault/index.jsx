import '@/fonts/syne.css';
import '@/fonts/figtree.css';
import '@/styles/app.css';
import './style.css';
import { AccessFoot, AccessView, BrandMark, SidePanel } from '@/components/app';
import { Backdrop } from '@/components/visuals';

// Dark room: a very large title on the left, fields drawn with a single line, slow circles of light
export default function Vault({ content }) {
  return (
    <div className="room">
      <Backdrop name={content.visuals?.background || 'pulse'} />
      <header>
        <BrandMark content={content} />
      </header>
      <main id="main">
        <AccessView content={content} />
      </main>
      <SidePanel side={content.side} />
      <AccessFoot content={content} />
    </div>
  );
}
