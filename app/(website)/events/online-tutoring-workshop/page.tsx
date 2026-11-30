import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import './workshop.css';

import WorkshopCountdown from '@/misc/components/WorkshopCountdown';

const WHATSAPP_REGISTER =
  'https://wa.me/2347061760933?text=Hello%20Eduwins%2C%20I%20would%20like%20to%20register%20my%20interest%20for%20the%20Online%20Tutoring%20Workshop%20on%20December%2013%2C%202026.';
const WHATSAPP_DETAILS =
  'https://wa.me/2347061760933?text=Hello%20Eduwins%2C%20please%20register%20my%20interest%20for%20the%20Online%20Tutoring%20Workshop.';
const WHATSAPP_CTA =
  'https://wa.me/2347061760933?text=Hello%20Eduwins%2C%20I%20would%20like%20to%20register%20for%20the%20Online%20Tutoring%20Workshop%20on%20December%2013%2C%202026.';

export const metadata: Metadata = {
  metadataBase: new URL('https://eduwins.com.ng'),
  title: 'Eduwins Online Tutoring Workshop | December 13, 2026',
  description:
    'Join the Eduwins Online Tutoring Workshop on Sunday, December 13, 2026, 4:00 PM–6:30 PM. Platform orientation, teaching development and tutor growth.',
  openGraph: {
    title: 'Eduwins Online Tutoring Workshop | December 13, 2026',
    description:
      'Join the Eduwins Online Tutoring Workshop on Sunday, December 13, 2026, 4:00 PM–6:30 PM. Platform orientation, teaching development and tutor growth.',
    type: 'website',
    images: [
      {
        url: '/events/workshop-flyer.jpg',
        width: 1000,
        height: 1000,
        alt: 'Eduwins Online Tutoring Workshop flyer',
      },
    ],
  },
};

export default function OnlineTutoringWorkshopPage(): ReactElement {
  return (
    <div className="workshop-page">
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="kicker">Eduwins pioneer tutors&apos; event</span>
            <h1>
              ONLINE
              <br />
              <span>TUTORING</span>
              <br />
              WORKSHOP
            </h1>
            <p className="lead">
              Orientation • Training • Growth. A practical online session to
              welcome our pioneer tutors, introduce the Eduwins platform and
              explore ways to strengthen your teaching practice and grow your
              tutoring opportunities.
            </p>
            <div className="hero-actions">
              <a className="btn" href={WHATSAPP_REGISTER}>
                Register via WhatsApp
              </a>
              <a className="btn-outline" href="#agenda">
                Explore the programme ↓
              </a>
            </div>
            <div className="event-meta">
              <span>📅 Sunday, 13 December 2026</span>
              <span>🕓 4:00 PM – 6:30 PM</span>
              <span>💻 Online via Zoom</span>
            </div>
            <WorkshopCountdown />
          </div>
          <div className="hero-art">
            <img
              src="/events/workshop-flyer.jpg"
              alt="Eduwins Online Tutors Workshop event flyer"
              width={1000}
              height={1000}
            />
            <div className="hero-badge">Your next step as an Eduwins tutor</div>
          </div>
        </div>
      </section>

      <section id="about">
        <div className="wrap about-grid">
          <div>
            <span className="section-kicker">
              A warm welcome to our pioneers
            </span>
            <h2>Be part of the Eduwins tutor community.</h2>
            <p className="section-intro">
              You are among the early tutors joining Eduwins. This workshop is
              designed to help you understand the platform, present your
              expertise professionally and make the most of the opportunities
              available through online tutoring.
            </p>
            <div className="feature-list">
              <div className="feature">
                <span className="check">✓</span>
                <div>
                  <strong>Understand how Eduwins works</strong>
                  <br />
                  <span style={{ color: '#607086' }}>
                    Get oriented on the tutor journey and how learners can
                    discover and connect with you.
                  </span>
                </div>
              </div>
              <div className="feature">
                <span className="check">✓</span>
                <div>
                  <strong>Strengthen your teaching business</strong>
                  <br />
                  <span style={{ color: '#607086' }}>
                    Explore practical ways to communicate your value, build
                    trust and serve learners well.
                  </span>
                </div>
              </div>
              <div className="feature">
                <span className="check">✓</span>
                <div>
                  <strong>Grow your tutoring opportunities</strong>
                  <br />
                  <span style={{ color: '#607086' }}>
                    Learn how to improve your profile, visibility and readiness
                    to engage prospective students.
                  </span>
                </div>
              </div>
            </div>
            <div className="pill-row">
              <span className="pill">Teacher development</span>
              <span className="pill">Platform orientation</span>
              <span className="pill">Tutor growth</span>
            </div>
          </div>
          <div className="about-panel">
            <span className="section-kicker">Our promise</span>
            <h2 style={{ fontSize: 30 }}>
              Share your knowledge. Earn on your terms.
            </h2>
            <p>
              Eduwins connects learners and families with tutors. We want our
              tutors to feel welcomed, informed and equipped to build a strong
              professional presence on the platform.
            </p>
            <p style={{ fontWeight: 800, color: '#a87900' }}>
              Teach • Earn • Build • Grow
            </p>
            <a
              href="https://eduwins.com.ng"
              className="btn"
              target="_blank"
              rel="noopener"
            >
              Visit eduwins.com.ng
            </a>
          </div>
        </div>
      </section>

      <section id="speakers" className="speakers">
        <div className="wrap">
          <span className="section-kicker">Learn from our guests</span>
          <h2>Meet the workshop speakers.</h2>
          <p className="section-intro">
            An engaging session bringing together transformational coaching, IT
            expertise and the Eduwins platform vision.
          </p>
          <div className="speaker-grid">
            <article className="speaker">
              <img
                src="/events/coach-francisca-chijioke.jpg"
                alt="Coach Francisca Chijioke"
                width={719}
                height={723}
                loading="lazy"
              />
              <div>
                <div className="role">Special Guest</div>
                <h3>Coach Francisca Chijioke</h3>
                <strong>Transformational Coach</strong>
                <p>
                  Bringing a growth-focused perspective to personal and
                  professional development.
                </p>
              </div>
            </article>
            <article className="speaker">
              <img
                src="/events/promise-femi.jpg"
                alt="Promise Femi"
                width={960}
                height={1280}
                loading="lazy"
              />
              <div>
                <div className="role">Guest Speaker</div>
                <h3>Promise Femi</h3>
                <strong>IT Engineer</strong>
                <p>
                  Sharing an IT perspective to support tutors in navigating
                  digital learning and online teaching.
                </p>
              </div>
            </article>
            <article className="speaker">
              <img
                src="/events/chidiadi-winston-chikodinaka.webp"
                alt="Chidiadi Winston Chikodinaka"
                width={800}
                height={766}
                loading="lazy"
              />
              <div>
                <div className="role">Host</div>
                <h3>Chidiadi Winston Chikodinaka</h3>
                <strong>Founder &amp; Executive Director, Eduwins</strong>
                <p>
                  Introducing the Eduwins vision, tutor marketplace and
                  practical ways to get started on the platform.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="agenda">
        <div className="wrap">
          <span className="section-kicker">A practical 2.5-hour session</span>
          <h2>What you can expect.</h2>
          <p className="section-intro">
            The workshop will combine orientation, professional development and
            time for your questions.
          </p>
          <div className="agenda-grid">
            <div className="agenda">
              <strong>01 / Welcome &amp; Eduwins orientation</strong>
              <p>
                Meet the Eduwins team and understand the platform, its purpose
                and how tutors can use it.
              </p>
            </div>
            <div className="agenda">
              <strong>02 / Professional growth for tutors</strong>
              <p>
                Explore mindset, confidence, communication and the habits that
                support excellent teaching.
              </p>
            </div>
            <div className="agenda">
              <strong>03 / Building your tutoring opportunities</strong>
              <p>
                Practical guidance on presenting your expertise, improving your
                tutor profile and engaging learners.
              </p>
            </div>
            <div className="agenda">
              <strong>04 / Questions &amp; interactive discussion</strong>
              <p>
                Bring your questions, share your experiences and learn with
                fellow pioneer tutors.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="details">
        <div className="wrap">
          <span className="section-kicker">Save your place</span>
          <h2>Put the date in your calendar.</h2>
          <p className="section-intro">
            Join us online for an informative and empowering afternoon with the
            Eduwins tutor community.
          </p>
          <div className="detail-cards">
            <div className="detail-card">
              <small>Date</small>
              <strong>
                Sunday
                <br />
                13 December 2026
              </strong>
            </div>
            <div className="detail-card">
              <small>Time</small>
              <strong>
                4:00 PM – 6:30 PM
                <br />
                <span
                  style={{
                    fontSize: 13,
                    color: '#d4e1f2',
                    fontWeight: 500,
                  }}
                >
                  West Africa Time (WAT)
                </span>
              </strong>
            </div>
            <div className="detail-card">
              <small>Venue</small>
              <strong>
                Online via Zoom
                <br />
                <span
                  style={{
                    fontSize: 13,
                    color: '#d4e1f2',
                    fontWeight: 500,
                  }}
                >
                  Joining details shared after registration
                </span>
              </strong>
            </div>
          </div>
          <div className="details-bottom">
            <div>
              <strong style={{ fontSize: 19 }}>
                Ready to join the workshop?
              </strong>
              <br />
              <span style={{ color: '#d4e1f2', fontSize: 14 }}>
                Register your interest with the Eduwins team.
              </span>
            </div>
            <a className="btn" href={WHATSAPP_DETAILS}>
              Register via WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <span className="section-kicker">Frequently asked questions</span>
          <h2>Before you join.</h2>
          <div className="faq-grid">
            <details>
              <summary>Who should attend?</summary>
              <p>
                Registered Eduwins tutors and teachers interested in
                understanding the platform and developing their tutoring
                practice.
              </p>
            </details>
            <details>
              <summary>Is the workshop online?</summary>
              <p>
                Yes. The workshop will take place online via Zoom on Sunday,
                December 13, 2026.
              </p>
            </details>
            <details>
              <summary>How do I receive the Zoom link?</summary>
              <p>
                Contact Eduwins through the WhatsApp registration button. The
                team can share the registration and joining details.
              </p>
            </details>
            <details>
              <summary>What should I prepare?</summary>
              <p>
                Bring your questions about the platform, your tutor profile and
                how to grow as an education professional. Please join from a
                stable internet connection.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section id="register" className="cta">
        <div className="wrap">
          <span className="section-kicker">
            Eduwins • Building a path to dignity
          </span>
          <h2>
            Your knowledge has value.
            <br />
            Let&apos;s help it reach more learners.
          </h2>
          <p>
            Join the pioneer tutor community for orientation, practical learning
            and a shared commitment to better teaching and better learning
            experiences.
          </p>
          <a className="btn" href={WHATSAPP_CTA}>
            I&apos;m interested — contact Eduwins
          </a>
          <p style={{ fontSize: 13, marginTop: 18 }}>
            Website:{' '}
            <a href="https://eduwins.com.ng">eduwins.com.ng</a> · WhatsApp: 0706
            176 0933
          </p>
        </div>
      </section>
    </div>
  );
}
