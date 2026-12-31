import '@/fonts/young-serif.css';
import '@/fonts/figtree.css';
import './style.css';
import { Countdown } from '@/components/client';
import { Face, Faq, Foot, Head, Icon, LeadForm, Nav, Picture, rich } from '@/components/ui';
import { Backdrop, Reveal, Seal, Trace } from '@/components/visuals';

const SCENES = ['still', 'home', 'parcel', 'plants'];

// A letter: the form is the reply card, the maker speaks in the first person
export default function Letterbox({ content }) {
  const { hero, opens, form, peek, perks, steps, maker, faq, final, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <Backdrop name={visuals?.background} calm="left" />
          <div className="wrap">
            <div className="copy enter">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <h1>{rich(hero.title)}</h1>
              <p className="lead">{rich(hero.text)}</p>
            </div>
            <div className="envelope" id="join">
              <div className="paper">
                <span className="stamp frame">
                  <Picture image={hero.image} scene="still" />
                </span>
                <Seal text={hero.cta.label} ornament="heart" />
                <LeadForm form={form} ui={content.ui} level={2} />
              </div>
            </div>
          </div>
        </section>
        {maker && (
          <section className="sec letter" id="maker">
            <Reveal className="sheet">
              {maker.title && <h2>{rich(maker.title)}</h2>}
              <p>{rich(maker.text)}</p>
              <div className="sign">
                <Face person={maker} />
                <p>
                  <b>{rich(maker.name)}</b>
                  {maker.role && <span className="note">{rich(maker.role)}</span>}
                </p>
              </div>
            </Reveal>
          </section>
        )}
        {peek && (
          <section className="sec on-primary" id="peek">
            <div className="wrap">
              <Head title={peek.title} text={peek.text} />
              <ul className="snaps">
                {peek.items.map((item, i) => (
                  <Reveal as="li" key={i} effect="tilt" order={i}>
                    <div className="snap">
                      <div className="frame">
                        <Picture image={item.image} scene={SCENES[(i + 1) % 4]} lazy />
                      </div>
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
          <section className="sec gets" id="perks">
            <div className="wrap ask">
              <Head title={perks.title} />
              <ul>
                {perks.items.map((item, i) => (
                  <li key={i}>
                    <Icon name={item.icon} />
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
        {(steps || opens) && (
          <section className="sec dates" id="steps">
            <div className="wrap">
              {steps && (
                <>
                  <Head title={steps.title} />
                  <ol>
                    {steps.items.map((item, i) => (
                      <li key={i}>
                        <p className="when">{rich(item.when)}</p>
                        <h3>{rich(item.title)}</h3>
                        {item.text && <p>{rich(item.text)}</p>}
                      </li>
                    ))}
                  </ol>
                </>
              )}
              {opens && (
                <div className="opens">
                  <p>{rich(opens.label)}</p>
                  <Countdown to={opens.date} lang={content.lang} after={opens.after} />
                </div>
              )}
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
          <section className="sec end">
            <div className="wrap">
              <Trace kind="swirl" />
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
