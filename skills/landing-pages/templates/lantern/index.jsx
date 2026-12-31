import '@/fonts/bodoni-moda.css';
import '@/fonts/figtree.css';
import './style.css';
import { Acts, Faq, Foot, Head, Hours, LeadForm, Nav, Picture, Points, PriceList, Stars, Ways, rich } from '@/components/ui';
import { Backdrop, Marquee, Ornament, Reveal, Trace, Words } from '@/components/visuals';

const SCENES = ['still', 'plate', 'city', 'shopfront', 'plants', 'home'];

// Dim dining room: one round light in the first screen, then the menu in a single column
export default function Lantern({ content }) {
  const { hero, menu, about, gallery, reviews, visit, form, faq, visuals } = content;
  return (
    <>
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <Backdrop name={visuals?.background || 'aurora'} calm="left" />
          <div className="wrap">
            <div className="copy">
              {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
              <h1>
                <Words text={hero.title} />
              </h1>
              <p className="lead">{rich(hero.text)}</p>
              <Acts from={hero} />
            </div>
            <div className="lamp">
              <div className="frame">
                <Picture image={hero.image} scene="still" />
              </div>
            </div>
          </div>
        </section>
        <section className="sec" id="menu">
          <div className="wrap carte">
            <Ornament name="moon" />
            <Head title={menu.title} text={menu.text} />
            {menu.groups.map((group, i) => (
              <Reveal key={i} effect="fade">
                <PriceList group={group} />
              </Reveal>
            ))}
            {menu.note && <p className="note">{rich(menu.note)}</p>}
          </div>
        </section>
        {gallery && (
          <section className="gallery" id="gallery">
            {gallery.title && (
              <div className="wrap">
                <Head title={gallery.title} />
              </div>
            )}
            <Marquee>
              {gallery.items.map((item, i) => (
                <figure key={i}>
                  <div className="frame">
                    <Picture image={item.image} scene={SCENES[(i + 1) % 6]} />
                  </div>
                  {item.caption && <figcaption>{rich(item.caption)}</figcaption>}
                </figure>
              ))}
            </Marquee>
          </section>
        )}
        {about && (
          <section className="sec about" id="about">
            <div className="wrap">
              <Reveal effect="wipe" className="frame">
                <Picture image={about.image} scene="home" lazy />
              </Reveal>
              <div className="txt">
                <h2>{rich(about.title)}</h2>
                <Trace kind="line" />
                <p>{rich(about.text)}</p>
                <Points items={about.points} />
              </div>
            </div>
          </section>
        )}
        {reviews && (
          <section className="sec said" id="reviews">
            <div className="wrap">
              <Head title={reviews.title} />
              <ul className="revs">
                {reviews.items.map((item, i) => (
                  <Reveal as="li" key={i} order={i}>
                    <Stars rating={item.rating} />
                    <p>{rich(item.text)}</p>
                    <div>
                      <b>{rich(item.author)}</b>
                      {item.role && <span className="note">{rich(item.role)}</span>}
                    </div>
                  </Reveal>
                ))}
              </ul>
            </div>
          </section>
        )}
        <section className="sec visit on-primary" id="visit">
          <div className="wrap come">
            <div className="txt">
              <h2>{rich(visit.title)}</h2>
              {visit.text && <p className="lead">{rich(visit.text)}</p>}
              <Hours items={visit.hours} />
              <Ways contact={{ phone: visit.phone, email: visit.email, address: visit.address }} />
              {visit.map && (
                <a className="quiet" href={visit.map.href}>
                  {rich(visit.map.label)}
                </a>
              )}
            </div>
            <LeadForm form={form} ui={content.ui} />
          </div>
        </section>
        {faq && (
          <section className="sec" id="faq">
            <div className="wrap ask">
              <Head title={faq.title} />
              <Faq items={faq.items} />
            </div>
          </section>
        )}
      </main>
      <Foot content={content} />
    </>
  );
}
