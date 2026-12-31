import '@/fonts/bricolage-grotesque.css';
import '@/fonts/figtree.css';
import './style.css';
import { Acts, Faq, Foot, Head, Hours, LeadForm, Nav, Picture, Points, PriceList, Stars, Ways, rich } from '@/components/ui';
import { Backdrop, Divider, Parallax, Reveal, Words } from '@/components/visuals';

const SCENES = ['shore', 'plants', 'plate', 'still', 'shopfront', 'home'];

// Morning by the sea: three arches at different heights, each one with its own speed
export default function Terrace({ content }) {
  const { hero, menu, about, gallery, reviews, visit, form, faq, visuals } = content;
  const arches = [gallery?.items[0]?.image, hero.image, gallery?.items[1]?.image];
  return (
    <>
      <Nav content={content} />
      <main id="main">
        <section className="hero">
          <Backdrop name={visuals?.background || 'waves'} />
          <div className="wrap">
            <div className="copy">
              <h1>
                <Words text={hero.title} />
              </h1>
              <div className="side">
                {hero.eyebrow && <p className="eyebrow">{rich(hero.eyebrow)}</p>}
                <p className="lead">{rich(hero.text)}</p>
                <Acts from={hero} />
              </div>
            </div>
            <div className="arches">
              {arches.map((image, i) => (
                <Parallax depth={[0.7, -0.5, 1.2][i]} key={i}>
                  <div className="frame">
                    <Picture image={image} scene={['plants', 'shore', 'plate'][i]} />
                  </div>
                </Parallax>
              ))}
            </div>
          </div>
        </section>
        <section className="sec carte" id="menu">
          <div className="wrap">
            <Head title={menu.title} text={menu.text} />
            <div className="groups">
              {menu.groups.map((group, i) => (
                <Reveal key={i} order={i % 3} className="group">
                  <PriceList group={group} />
                </Reveal>
              ))}
            </div>
            {menu.note && <p className="note">{rich(menu.note)}</p>}
          </div>
        </section>
        {about && (
          <section className="sec about on-secondary" id="about">
            <div className="wrap">
              <h2>{rich(about.title)}</h2>
              <div className="txt">
                <p>{rich(about.text)}</p>
                <Points items={about.points} />
              </div>
              {about.image && (
                <div className="frame">
                  <Picture image={about.image} lazy />
                </div>
              )}
            </div>
            <Divider kind="wave" />
          </section>
        )}
        {gallery && (
          <section className="sec" id="gallery">
            <div className="wrap">
              {gallery.title && <Head title={gallery.title} />}
              <ul className="views">
                {gallery.items.map((item, i) => (
                  <Reveal as="li" key={i} effect="zoom">
                    <div className="frame">
                      <Picture image={item.image} scene={SCENES[(i + 3) % 6]} lazy />
                    </div>
                    {item.caption && <p>{rich(item.caption)}</p>}
                  </Reveal>
                ))}
              </ul>
            </div>
          </section>
        )}
        {reviews && (
          <section className="said" id="reviews">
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
          <Backdrop name="waves" />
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
