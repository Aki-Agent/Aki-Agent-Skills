import '@/fonts/martian-mono.css';
import '@/fonts/figtree.css';
import './style.css';
import { Countdown } from '@/components/client';
import { Face, Faq, Foot, Head, Icon, LeadForm, Nav, Picture, rich } from '@/components/ui';
import { Backdrop, Reveal, Trace, Words } from '@/components/visuals';

const SCENES = ['still', 'home', 'parcel', 'lens'];

// The night before: everything in the first screen looks up, the dates follow a road that draws itself
export default function Liftoff({ content }) {
  const { hero, opens, form, peek, perks, steps, maker, faq, final, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <Backdrop name={visuals?.background || 'stars'} />
          <div className="wrap">
            {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
            <h1>
              <Words text={hero.title} />
            </h1>
            <p className="lead">{rich(hero.text)}</p>
            <div className="join" id="join">
              <LeadForm form={form} ui={content.ui} level={2} />
            </div>
            {opens && (
              <div className="opens">
                <p>{rich(opens.label)}</p>
                <Countdown to={opens.date} lang={content.lang} after={opens.after} />
              </div>
            )}
          </div>
          <span className="horizon" aria-hidden="true" />
        </section>
        {hero.image && (
          <div className="wrap shot">
            <div className="frame">
              <Picture image={hero.image} />
            </div>
          </div>
        )}
        {peek && (
          <section className="sec" id="peek">
            <div className="wrap">
              <Head title={peek.title} text={peek.text} />
              <ul className="views">
                {peek.items.map((item, i) => (
                  <Reveal as="li" key={i} effect="zoom">
                    <div className="frame">
                      <Picture image={item.image} scene={SCENES[i % 4]} lazy />
                    </div>
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                  </Reveal>
                ))}
              </ul>
            </div>
          </section>
        )}
        {perks && (
          <section className="sec gets on-primary" id="perks">
            <div className="wrap">
              <Head title={perks.title} />
              <ul>
                {perks.items.map((item, i) => (
                  <li key={i}>
                    <Icon name={item.icon} />
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {steps && (
          <section className="sec" id="steps">
            <div className="wrap">
              <Head title={steps.title} />
              <div className="route">
                <Trace kind="road" />
                <ol>
                  {steps.items.map((item, i) => (
                    <Reveal as="li" key={i} effect={i % 2 ? 'left' : 'right'}>
                      <p className="when">{rich(item.when)}</p>
                      <h3>{rich(item.title)}</h3>
                      {item.text && <p>{rich(item.text)}</p>}
                    </Reveal>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        )}
        {maker && (
          <section className="maker" id="maker">
            <div className="wrap">
              <Face person={maker} />
              <div className="txt">
                {maker.title && <h2>{rich(maker.title)}</h2>}
                <p>{rich(maker.text)}</p>
                <p>
                  <b>{rich(maker.name)}</b>
                  {maker.role && <span className="note">{rich(maker.role)}</span>}
                </p>
              </div>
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
          <section className="sec end on-deep">
            <Backdrop name="stars" />
            <div className="wrap">
              <h2>{rich(final.title)}</h2>
              {final.text && <p className="lead">{rich(final.text)}</p>}
              <a className="btn" href={final.cta.href}>
                {rich(final.cta.label)}
              </a>
            </div>
          </section>
        )}
      </main>
      <Foot content={content} />
    </>
  );
}
