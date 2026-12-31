import '@/fonts/fraunces.css';
import '@/fonts/figtree.css';
import './style.css';
import { Count } from '@/components/client';
import { Acts, Amounts, Faq, Foot, Goal, Head, Icon, Nav, Picture, Shares, rich } from '@/components/ui';
import { Backdrop, Divider, Ornament, Parallax, Reveal, Trace, Words } from '@/components/visuals';

const SCENES = ['plants', 'crowd', 'home'];

// Garden in the wind: petals cross the first screen, everything else rests on soft panels
export default function Grove({ content }) {
  const { hero, goal, why, give, use, stories, help, faq, final, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <Backdrop name={visuals?.background || 'petals'} calm="left" />
          <div className="wrap">
            <div className="copy">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <h1>
                <Words text={hero.title} />
              </h1>
              <p className="lead">{rich(hero.text)}</p>
              <Acts from={hero} />
            </div>
            <div className="leafy">
              <div className="frame">
                <Picture image={hero.image} scene="plants" />
              </div>
              <Parallax depth={-1.4} className="near">
                <Ornament name="sprig" motion="sway" />
              </Parallax>
            </div>
          </div>
        </section>
        {goal && (
          <div className="wrap">
            <div className="so-far">
              <Goal goal={goal} lang={content.lang} />
            </div>
          </div>
        )}
        {why && (
          <section className="sec why on-primary" id="why">
            <div className="wrap">
              <div className="txt">
                <h2>{rich(why.title)}</h2>
                <p>{rich(why.text)}</p>
              </div>
              {why.items && (
                <ul className="facts">
                  {why.items.map((item, i) => (
                    <li key={i}>
                      <b>
                        <Count value={item.value} />
                      </b>
                      <span>{rich(item.label)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {why.source && <p className="note">{rich(why.source)}</p>}
              {why.image && (
                <div className="frame wide">
                  <Picture image={why.image} lazy />
                </div>
              )}
            </div>
            <Divider kind="curve" />
          </section>
        )}
        <section className="sec give" id="give">
          <div className="wrap">
            <Head title={give.title} text={give.text} />
            <Amounts items={give.items} />
            {give.note && <p className="note after">{rich(give.note)}</p>}
          </div>
        </section>
        {use && (
          <section className="sec use" id="use">
            <div className="wrap ask">
              <Head title={use.title} text={use.text} />
              <Shares items={use.items} />
            </div>
          </section>
        )}
        {stories && (
          <section className="sec told" id="stories">
            <div className="wrap">
              <Head title={stories.title} />
              <ul>
                {stories.items.map((item, i) => (
                  <Reveal as="li" key={i} effect="zoom">
                    <div className="frame">
                      <Picture image={item.image} scene={SCENES[(i + 1) % 3]} lazy />
                    </div>
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                  </Reveal>
                ))}
              </ul>
            </div>
          </section>
        )}
        {help && (
          <section className="sec help" id="help">
            <div className="wrap">
              <Head title={help.title} />
              <ul className="ways-in">
                {help.items.map((item, i) => (
                  <Reveal as="li" key={i} order={i}>
                    <Icon name={item.icon} />
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                    {item.link && (
                      <a className="quiet" href={item.link.href}>
                        {rich(item.link.label)}
                      </a>
                    )}
                  </Reveal>
                ))}
              </ul>
            </div>
          </section>
        )}
        {faq && (
          <section className="sec" id="faq">
            <div className="wrap ask">
              <Head title={faq.title} />
              <Faq items={faq.items} />
            </div>
          </section>
        )}
        {final && (
          <section className="sec end on-secondary">
            <Backdrop name="petals" />
            <div className="wrap">
              <Trace kind="swirl" />
              <h2>{rich(final.title)}</h2>
              {final.text && <p className="lead">{rich(final.text)}</p>}
              <Acts from={final} />
            </div>
          </section>
        )}
      </main>
      <Foot content={content} />
    </>
  );
}
