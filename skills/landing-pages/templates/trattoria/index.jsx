import '@/fonts/young-serif.css';
import '@/fonts/figtree.css';
import './style.css';
import { Acts, Faq, Foot, Head, Hours, LeadForm, Nav, Picture, Points, PriceList, Stars, Ways, rich } from '@/components/ui';
import { Backdrop, Divider, Ornament, Reveal, Seal, Words } from '@/components/visuals';

const SCENES = ['shopfront', 'plants', 'plate', 'still', 'home', 'city'];

// Neighborhood kitchen: the first screen is an awning, the menu is a card on the table
export default function Trattoria({ content }) {
  const { hero, menu, about, gallery, reviews, visit, form, faq, visuals } = content;
  return (
    <>
      <div className="on-primary">
        <Nav content={content} />
        <section className="hero">
          <Backdrop name={visuals?.background || 'stripes'} calm="center" />
          <div className="wrap">
            {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
            <h1>
              <Words text={hero.title} />
            </h1>
            <p className="lead">{rich(hero.text)}</p>
            <Acts from={hero} />
          </div>
          <Divider kind="scallop" />
        </section>
      </div>
      <main id="main">
        <div className="wrap table">
          <Reveal effect="zoom" className="frame dish">
            <Picture image={hero.image} scene="plate" />
          </Reveal>
          <Seal text={content.brand.name} ornament="sprig" />
        </div>
        <section className="sec" id="menu">
          <div className="wrap card">
            <Head title={menu.title} text={menu.text} />
            <div className="groups">
              {menu.groups.map((group, i) => (
                <PriceList group={group} key={i} />
              ))}
            </div>
            {menu.note && <p className="note">{rich(menu.note)}</p>}
          </div>
        </section>
        {about && (
          <section className="sec about" id="about">
            <div className="wrap">
              <div className="txt">
                <Ornament name="sprig" motion="sway" />
                <h2>{rich(about.title)}</h2>
                <p>{rich(about.text)}</p>
                <Points items={about.points} />
              </div>
              <Reveal effect="right" className="frame">
                <Picture image={about.image} scene="shopfront" lazy />
              </Reveal>
            </div>
          </section>
        )}
        {gallery && (
          <section className="gallery" id="gallery">
            <div className="wrap">
              {gallery.title && <Head title={gallery.title} />}
              <ul>
                {gallery.items.map((item, i) => (
                  <Reveal as="li" key={i} effect="tilt" order={i % 3}>
                    <div className="frame">
                      <Picture image={item.image} scene={SCENES[(i + 1) % 6]} lazy />
                    </div>
                    {item.caption && <p>{rich(item.caption)}</p>}
                  </Reveal>
                ))}
              </ul>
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
        <section className="sec visit on-secondary" id="visit">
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
