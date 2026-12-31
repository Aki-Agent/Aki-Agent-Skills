import '@/fonts/bodoni-moda.css';
import '@/fonts/manrope.css';
import './style.css';
import { Count } from '@/components/client';
import { Acts, Amounts, Faq, Foot, Goal, Head, Icon, Nav, Picture, Shares, rich } from '@/components/ui';
import { Backdrop, ReadBar, Reveal } from '@/components/visuals';

const SCENES = ['city', 'crowd', 'frames'];

// Front page: the navigation is the masthead, the reasons are the article and the gift is a coupon
export default function Gazette({ content }) {
  const { hero, goal, why, give, use, stories, help, faq, final, visuals } = content;
  return (
    <>
      <ReadBar />
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <Backdrop name={visuals?.background} calm="left" />
          <div className="wrap front">
            <div className="copy enter">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <h1>{rich(hero.title)}</h1>
              <p className="lead">{rich(hero.text)}</p>
              <Acts from={hero} />
            </div>
            <Reveal effect="fade" className="frame">
              <Picture image={hero.image} scene="city" />
            </Reveal>
            {goal && (
              <div className="so-far">
                <Goal goal={goal} lang={content.lang} />
              </div>
            )}
          </div>
        </section>
        {why && (
          <section className="sec why" id="why">
            <div className="wrap">
              <h2>{rich(why.title)}</h2>
              <div className="article">
                <p className="story">{rich(why.text)}</p>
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
              </div>
              {why.source && <p className="note">{rich(why.source)}</p>}
              {why.image && (
                <div className="frame wide">
                  <Picture image={why.image} lazy />
                </div>
              )}
            </div>
          </section>
        )}
        <section className="give" id="give">
          <div className="wrap">
            <div className="coupon">
              <Head title={give.title} text={give.text} />
              <Amounts items={give.items} />
              {give.note && <p className="note after">{rich(give.note)}</p>}
            </div>
          </div>
        </section>
        {stories && (
          <section className="sec told" id="stories">
            <div className="wrap">
              <Head title={stories.title} />
              <ul>
                {stories.items.map((item, i) => (
                  <li key={i}>
                    <Reveal effect="wipe" className="frame">
                      <Picture image={item.image} scene={SCENES[(i + 1) % 3]} lazy />
                    </Reveal>
                    <h3>{rich(item.title)}</h3>
                    <p>{rich(item.text)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {use && (
          <section className="sec use on-deep" id="use">
            <div className="wrap ask">
              <Head title={use.title} text={use.text} />
              <Shares items={use.items} />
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
          <section className="end">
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
