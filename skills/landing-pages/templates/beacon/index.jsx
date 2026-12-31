import '@/fonts/big-shoulders.css';
import '@/fonts/manrope.css';
import './style.css';
import { Count } from '@/components/client';
import { Acts, Amounts, Faq, Foot, Goal, Head, Icon, Nav, Picture, Shares, rich } from '@/components/ui';
import { Backdrop, Reveal, Ticker, Words } from '@/components/visuals';

const SCENES = ['crowd', 'city', 'home'];

// Campaign poster: one sentence in capitals, the progress on a dark block that crosses the edge
export default function Beacon({ content }) {
  const { hero, goal, why, give, use, stories, help, faq, final, visuals } = content;
  return (
    <>
      <div className="on-primary">
        <Nav content={content} />
        <section className={`hero${goal ? ' has-goal' : ''}`}>
          <Backdrop name={visuals?.background || 'pulse'} />
          <div className="wrap">
            {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
            <h1>
              <Words text={hero.title} />
            </h1>
            <div className="copy">
              <p className="lead">{rich(hero.text)}</p>
              <div>
                <Acts from={hero} />
              </div>
            </div>
            {hero.image && (
              <div className="frame wide">
                <Picture image={hero.image} />
              </div>
            )}
          </div>
        </section>
      </div>
      <main id="main">
        {goal && (
          <div className="wrap">
            <div className="so-far on-deep">
              <Goal goal={goal} lang={content.lang} />
            </div>
          </div>
        )}
        {why && (
          <section className="sec" id="why">
            <div className="wrap why">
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
                <Reveal effect="wipe" className="frame wide">
                  <Picture image={why.image} lazy />
                </Reveal>
              )}
            </div>
          </section>
        )}
        <div className="on-primary band">
          <Ticker words={[content.brand.name, hero.cta.label]} ornament="burst" />
        </div>
        <section className="sec on-secondary" id="give">
          <div className="wrap">
            <Head title={give.title} text={give.text} />
            <Amounts items={give.items} />
            {give.note && <p className="note after">{rich(give.note)}</p>}
          </div>
        </section>
        {use && (
          <section className="sec" id="use">
            <div className="wrap ask">
              <Head title={use.title} text={use.text} />
              <Shares items={use.items} />
            </div>
          </section>
        )}
        {stories && (
          <section className="sec told on-deep" id="stories">
            <div className="wrap">
              <Head title={stories.title} />
              <ul>
                {stories.items.map((item, i) => (
                  <li key={i}>
                    <Reveal effect={i % 2 ? 'right' : 'left'} className="frame">
                      <Picture image={item.image} scene={SCENES[(i + 1) % 3]} lazy />
                    </Reveal>
                    <div>
                      <h3>{rich(item.title)}</h3>
                      <p>{rich(item.text)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {help && (
          <section className="sec" id="help">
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
          <section className="faqs" id="faq">
            <div className="wrap ask">
              <Head title={faq.title} />
              <Faq items={faq.items} />
            </div>
          </section>
        )}
        {final && (
          <section className="sec end on-primary">
            <Backdrop name="pulse" />
            <div className="wrap">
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
