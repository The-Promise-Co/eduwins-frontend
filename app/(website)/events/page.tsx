import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarDays,
  Clock,
  MapPin,
  MessageCircle,
  Sparkles,
  Users,
} from 'lucide-react';

import { COMPANY_NAME } from '@/misc/constants';

const WHATSAPP_REGISTER =
  'https://wa.me/2347061760933?text=Hello%20Eduwins%2C%20I%20would%20like%20to%20register%20my%20interest%20for%20the%20Online%20Tutoring%20Workshop%20on%20December%2013%2C%202026.';

export const metadata: Metadata = {
  title: `Events | ${COMPANY_NAME}`,
  description:
    'Upcoming Eduwins workshops, tutor orientations and community events for tutors, parents and learners.',
};

type EduwinsEvent = {
  href: string;
  kicker: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  image: string;
  imageAlt: string;
};

const EVENTS: EduwinsEvent[] = [
  {
    href: '/events/online-tutoring-workshop',
    kicker: "Eduwins pioneer tutors' event",
    title: 'Online Tutoring Workshop',
    description:
      'A practical 2.5-hour online session covering platform orientation, professional growth and ways to grow your tutoring opportunities.',
    date: 'Sunday, 13 December 2026',
    time: '4:00 PM – 6:30 PM WAT',
    venue: 'Online via Zoom',
    image: '/events/workshop-flyer.jpg',
    imageAlt: 'Eduwins Online Tutoring Workshop flyer',
  },
];

export default function EventsPage(): ReactElement {
  return (
    <div className="bg-white">
      {/* ── HERO ── */}
      <section className="relative overflow-hidden bg-[#001A72]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute -right-28 -top-28 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -right-10 top-10 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-[#FFB81C]/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#FFB81C] px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-[#001A72]">
            <Sparkles size={13} />
            Eduwins events
          </span>

          <h1 className="mt-6 text-5xl font-black tracking-tight text-white sm:text-6xl md:text-7xl">
            Events
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-blue-100 md:text-lg">
            Workshops, orientations and community sessions for Eduwins tutors,
            parents and learners.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm font-semibold text-blue-100">
            <span className="inline-flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              {EVENTS.length} upcoming event{EVENTS.length === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin size={16} className="text-[#FFB81C]" />
              Online sessions
            </span>
            <span className="inline-flex items-center gap-2">
              <Users size={16} className="text-[#FFB81C]" />
              Open to the Eduwins community
            </span>
          </div>
        </div>
      </section>

      {/* ── UPCOMING EVENTS ── */}
      <section className="bg-white py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-amber-600">
                What&apos;s coming up
              </p>
              <h2 className="mt-2 text-2xl font-black tracking-tight text-[#001A72] md:text-3xl">
                Upcoming events
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3.5 py-1.5 text-xs font-bold text-gray-600">
              <CalendarDays size={14} className="text-[#001A72]" />
              {EVENTS.length} scheduled
            </span>
          </div>

          {EVENTS.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-gray-200 bg-gray-50 px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#001A72] shadow-sm">
                <CalendarDays size={22} />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#001A72]">
                No upcoming events right now
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                New workshops and tutor community sessions will be announced
                here. Reach out to the team to hear first.
              </p>
            </div>
          ) : (
            <div className="mt-8 space-y-6">
              {EVENTS.map((event) => (
                <article
                  key={event.href}
                  className="group grid overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-[0_18px_50px_rgba(0,26,114,0.07)] transition hover:shadow-[0_24px_70px_rgba(0,26,114,0.12)] md:grid-cols-[300px_1fr]"
                >
                  <div className="relative bg-[#001A72]">
                    <img
                      src={event.image}
                      alt={event.imageAlt}
                      width={1000}
                      height={1000}
                      className="h-full min-h-[260px] w-full object-cover"
                      loading="lazy"
                    />
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#FFB81C] px-3 py-1 text-[10px] font-black uppercase tracking-wide text-[#001A72] shadow-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#001A72]" />
                      Upcoming
                    </span>
                  </div>

                  <div className="flex flex-col p-6 md:p-8">
                    <p className="text-[11px] font-black uppercase tracking-[0.16em] text-amber-600">
                      {event.kicker}
                    </p>
                    <h3 className="mt-2 text-2xl font-black tracking-tight text-[#001A72] md:text-3xl">
                      {event.title}
                    </h3>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-600">
                      {event.description}
                    </p>

                    <div className="mt-6 grid gap-4 sm:grid-cols-3">
                      {[
                        { icon: CalendarDays, label: 'Date', value: event.date },
                        { icon: Clock, label: 'Time', value: event.time },
                        { icon: MapPin, label: 'Venue', value: event.venue },
                      ].map(({ icon: Icon, label, value }) => (
                        <div key={label} className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#001A72]/5 text-[#001A72]">
                            <Icon size={15} />
                          </span>
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                              {label}
                            </p>
                            <p className="mt-0.5 text-sm font-semibold text-gray-800">
                              {value}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-7 flex flex-wrap gap-3">
                      <Link
                        href={event.href}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#001A72] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#001A72]/90"
                      >
                        View event details
                        <ArrowRight size={16} />
                      </Link>
                      <a
                        href={WHATSAPP_REGISTER}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#FFB81C] bg-[#FFB81C]/10 px-4 py-2.5 text-sm font-bold text-[#001A72] transition hover:bg-[#FFB81C]/20"
                      >
                        <MessageCircle size={16} />
                        Register interest
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── STAY IN THE LOOP ── */}
      <section className="bg-white pb-16 md:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#001A72] px-6 py-10 md:px-12 md:py-12">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-20 right-24 h-52 w-52 rounded-full bg-[#FFB81C]/10 blur-2xl"
            />

            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[#FFB81C]">
                  Stay in the loop
                </p>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-white md:text-3xl">
                  Never miss an Eduwins event.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-blue-100">
                  Get workshop dates, registration details and tutor community
                  updates directly from the Eduwins team.
                </p>
              </div>

              <a
                href={WHATSAPP_REGISTER}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FFB81C] px-5 py-3 text-sm font-black text-[#001A72] shadow-sm transition hover:bg-[#ffd06f]"
              >
                <MessageCircle size={17} />
                Chat with us on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
