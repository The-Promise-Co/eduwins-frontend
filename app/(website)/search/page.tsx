'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  Banknote,
  Star,
  CheckCircle2,
  SlidersHorizontal,
  X,
  Loader2,
  BookOpen,
  ArrowRight,
  Sparkles,
  Gem,
} from 'lucide-react';
import Link from 'next/link';
import { useTeacherSearch } from '@/misc/hooks/api/teachers';
import { useDirectConversationWith } from '@/misc/hooks/api/chat';
import MessageTutorModal from '@/misc/components/MessageTutorModal';
import { TeacherProfile } from '@/misc/types';
import { useSubjects } from '@/app/app/courses/misc/api';
import { useStates, useLgas } from '@/misc/hooks/api/locations';
import SearchableSelect from '@/misc/components/SearchableSelect';

/* ─── colour helpers for avatar gradients ─── */
const GRADIENT_COLORS = [
  'from-blue-600 to-blue-800',
  'from-purple-600 to-purple-800',
  'from-emerald-600 to-emerald-800',
  'from-rose-500 to-rose-700',
  'from-amber-500 to-amber-700',
  'from-sky-500 to-sky-700',
  'from-indigo-500 to-indigo-700',
];

function pickColor(id: string | undefined) {
  const n = parseInt(String(id ?? '0').replace(/\D/g, '') || '0', 10);
  return GRADIENT_COLORS[n % GRADIENT_COLORS.length];
}

function initials(name: string | undefined) {
  if (!name) return '??';
  return name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function highlightMatch(text: string, term: string) {
  if (!term) return <span>{text}</span>;
  const regex = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  return (
    <span>
      {parts.map((part, i) => regex.test(part) ? (
        <mark key={i} className="bg-[#FFB81C]/30 px-0.5 rounded">{part}</mark>
      ) : (
        <span key={i}>{part}</span>
      ))}
    </span>
  );
}

/* ─── Tutor result card ─── */
interface ResultCardProps {
  teacher: Partial<TeacherProfile> & {
    photo_url?: string;
    full_name?: string;
    baseHourlyRate?: number | string;
    lga?: string;
    students?: number;
    fullName?: string;
    subject?: string;
    ratingAvg?: number | string;
    featured?: boolean;
    searchRank?: string;
  };
  searchTerm: string;
}

function ResultCard({ teacher, searchTerm }: ResultCardProps) {
  const name = teacher.full_name || teacher.fullName || 'Tutor';
  const subjectsQuery = useSubjects();
  const subjectNameById = (subjectsQuery.data || []).reduce<Record<string, string>>((acc, item) => {
    acc[item.id] = item.name;
    return acc;
  }, {});
  const subject = teacher.subject || (teacher.subjects && (subjectNameById[teacher.subjects[0]] || teacher.subjects[0])) || '—';
  const rate = teacher.hourlyRate ?? teacher.baseHourlyRate ?? 0;
  const locationParts = [teacher.locationState, teacher.locationLga].filter(Boolean);
  const location = locationParts.length > 0 || teacher.locationArea
    ? `${locationParts.join(', ')}${teacher.locationArea ? ` - ${teacher.locationArea}` : ''}`
    : teacher.lga || teacher.location || '';
  const rating = teacher.ratingAvg;
  const reviews = teacher.students ?? teacher.reviewsCount ?? 0;
  const color = pickColor(teacher.id);
  const photo = teacher.photo || teacher.photoUrl || teacher.photo_url;

  const router = useRouter();
  const [showChatModal, setShowChatModal] = useState(false);
  const chat = useDirectConversationWith(teacher.id);

  const handleChat = () => {
    if (!chat.isAuthed) {
      router.push(`/login?redirect=${encodeURIComponent('/search')}`);
      return;
    }
    if (chat.conversation) {
      router.push(`/app/chat?conversationId=${chat.conversation.id}`);
      return;
    }
    setShowChatModal(true);
  };

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-[#001A72]/20 transition overflow-hidden flex flex-col">
      {/* avatar header */}
      <div className={`bg-gradient-to-br ${color} p-6 flex flex-col items-center`}>
        {photo ? (
          <img src={photo} alt={name} className="w-16 h-16 rounded-2xl object-cover mb-3 group-hover:scale-105 transition-transform" />
        ) : (
          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-white text-xl font-black mb-3 group-hover:scale-105 transition-transform">
            {initials(name)}
          </div>
        )}
        <p className="font-bold text-white text-sm text-center">{highlightMatch(name, searchTerm)}</p>
        <p className="text-white/80 text-xs text-center mt-0.5">{highlightMatch(subject, searchTerm)}</p>
      </div>

      {/* body */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1">
            <Star size={13} className={rating ? 'fill-[#FFB81C] text-[#FFB81C]' : 'text-gray-300'} />
            <span className="font-black text-sm text-[#001A72]">{rating ? Number(rating).toFixed(1) : 'New'}</span>
          </div>
          <span className="text-xs text-gray-400">{reviews} reviews</span>
        </div>

        <div className="space-y-1.5 mb-4 flex-1">
          {Number(rate) > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <Banknote size={12} className="text-gray-400" />
              ₦{Number(rate).toLocaleString()}/hr
            </div>
          )}
          {location && (
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <MapPin size={12} className="text-gray-400" />
              {location}
            </div>
          )}
        </div>

        {teacher.isAdminApproved && (
          <div className="flex items-center gap-1.5 mb-3">
            <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
            <span className="text-[10px] font-bold text-emerald-700">Verified Tutor</span>
          </div>
        )}

        {(teacher.featured || teacher.searchRank === 'priority' || teacher.searchRank === 'premium') && (
          <div className="flex items-center gap-1.5 mb-3">
            <Gem size={12} className="text-[#b98a10] shrink-0" />
            <span className="text-[10px] font-bold text-[#b98a10]">Featured Teacher</span>
          </div>
        )}

        <div className="flex gap-2">
          <Link
            href={`/tutors/${teacher.id}`}
            className="flex-1 bg-[#001A72] text-white text-xs font-bold py-2.5 rounded-xl text-center hover:bg-[#001A72]/90 transition"
          >
            View &amp; Book
          </Link>
          <button
            onClick={handleChat}
            disabled={chat.isLoading}
            className="px-3 py-2.5 rounded-xl border border-[#FFB81C] text-[#FFB81C] text-xs font-bold hover:bg-[#FFB81C]/10 transition disabled:opacity-60"
          >
            Chat
          </button>
        </div>
      </div>

      {showChatModal && teacher.id && (
        <MessageTutorModal
          tutor={{ id: teacher.id, name, photo, subject }}
          onClose={() => setShowChatModal(false)}
        />
      )}
    </div>
  );
}

/* ─── Empty state ─── */
function EmptyState({ query }: { query: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center px-4">
      <div className="w-20 h-20 rounded-2xl bg-[#001A72]/5 flex items-center justify-center mb-5">
        <BookOpen size={32} className="text-[#001A72]/40" />
      </div>
      <h3 className="text-xl font-black text-[#001A72] mb-2">No Tutors Found</h3>
      <p className="text-gray-500 text-sm max-w-xs">
        {query
          ? `We couldn't find any tutors matching "${query}". Try a different subject or remove a filter.`
          : 'Start searching by entering a subject, location or rate above.'}
      </p>
    </div>
  );
}

/* ─── Page Content ─── */
type FilterKey = 'search' | 'locationState' | 'locationLga' | 'maxRate' | 'minRating' | 'subject' | 'certified';

function SearchContent() {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get('search') ?? '',
    locationState: '',
    locationLga: '',
    maxRate: '',
    minRating: '',
    subject: '',
    certified: '',
  });
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);
  const [submittedFilters, setSubmittedFilters] = useState(filters);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const params = new URLSearchParams(
    Object.fromEntries(Object.entries({ ...submittedFilters, search: debouncedSearch }).filter(([_, v]) => v))
  ).toString();
  const teachersQuery = useTeacherSearch(params);
  const teachers = (teachersQuery.data?.data || []) as ResultCardProps['teacher'][];
  const loading = teachersQuery.isLoading || teachersQuery.isFetching;

  const statesQuery = useStates();
  const lgasQuery = useLgas(filters.locationState);
  const states = statesQuery.data || [];
  const lgas = lgasQuery.data || [];

  /* ── filter bar constants ── */
  const RATE_MAX = 100000;
  const stateOptions = [{ value: '', label: 'All States' }, ...states.map((s) => ({ value: s, label: s }))];
  const lgaOptions = [{ value: '', label: 'All LGAs' }, ...lgas.map((l) => ({ value: l, label: l }))];
  const subjectsQuery = useSubjects();
  const subjectOptions = [{ value: '', label: 'All Subjects' }, ...(subjectsQuery.data || []).map((s) => ({ value: s.id, label: s.name }))];
  const ratingOptions = [
    { value: '', label: 'Any Rating' },
    { value: '4.5', label: '4.5+ Stars' },
    { value: '4.0', label: '4.0+ Stars' },
    { value: '3.5', label: '3.5+ Stars' },
    { value: '3.0', label: '3.0+ Stars' },
  ];
  const rateValue = Number(filters.maxRate) || 0;
  const rateLabel = rateValue === 0 ? 'Any rate' : `Up to ₦${rateValue.toLocaleString()}`;

  const activePillClasses = '!bg-[#001A72]/5 !border-[#001A72]/30 [&_span]:!text-[#001A72]';
  const idlePillClasses = '!border-gray-200 hover:!border-gray-300';

  const applyFilters = () => setSubmittedFilters(filters);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters();
  };

  const clearFilter = (key: FilterKey) =>
    setFilters((f) => ({ ...f, [key]: '' }));

  // Chips represent applied filters: removing one takes effect immediately.
  const clearAppliedFilter = (key: FilterKey) => {
    setFilters((f) => ({ ...f, [key]: '' }));
    setSubmittedFilters((f) => ({ ...f, [key]: '' }));
  };

  const clearAllFilters = () => {
    const empty = { search: '', locationState: '', locationLga: '', maxRate: '', minRating: '', subject: '', certified: '' };
    setFilters(empty);
    setSubmittedFilters(empty);
  };

  // Pill shows an amber dot when its pending value differs from what's applied.
  const pillDirty = (key: FilterKey) =>
    filters[key] !== submittedFilters[key];

  const activeFilters = Object.entries(submittedFilters).filter(([_, v]) => v);

  return (
    <div className="min-h-screen bg-white">

      {/* ── Hero search bar ── */}
      <section className="relative overflow-hidden bg-[#001A72]">
        {/* decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-16 -right-16 w-72 h-72 bg-[#FFB81C]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 -left-16 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20">
          {/* label */}
          <div className="inline-flex items-center gap-2 bg-[#FFB81C]/15 border border-[#FFB81C]/30 text-[#FFB81C] text-sm font-semibold px-4 py-1.5 rounded-full mb-5">
            <Sparkles size={14} />
            Find Tutors
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-3 leading-tight">
            Find Your Perfect <span className="text-[#FFB81C]">Tutor</span>
          </h1>
          <p className="text-white/60 text-sm mb-8 max-w-lg">
            Search by name, subject, location, or rate. Every tutor is verified and rated by real students.
          </p>

          {/* main search */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-2xl">
            <div className="flex-1 flex items-center gap-3 bg-white rounded-2xl px-4 py-3.5 shadow-lg">
              <Search size={18} className="text-[#001A72] shrink-0" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                placeholder="Search tutors by name, subject, e.g. Mathematics, IELTS…"
                className="flex-1 text-sm text-gray-800 placeholder-gray-400 bg-transparent outline-none"
              />
              {filters.search && (
                <button type="button" onClick={() => clearFilter('search')} className="text-gray-300 hover:text-gray-500 transition">
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="bg-[#FFB81C] text-[#001A72] font-black px-7 py-3.5 rounded-2xl hover:bg-[#ffd06f] transition flex items-center justify-center gap-2 shadow-lg whitespace-nowrap"
            >
              Search <ArrowRight size={16} />
            </button>
          </form>
        </div>

        {/* wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 60 L0 30 Q360 0 720 30 Q1080 60 1440 30 L1440 60 Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ── Sticky filter bar ── */}
      <div className="sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3">
          <SlidersHorizontal size={16} className="text-[#001A72] shrink-0 hidden sm:block" />

          <div
            role="group"
            aria-label="Search filters"
            className="flex items-center gap-2 flex-1 min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {/* State pill */}
            <div className="relative shrink-0 w-36">
              <SearchableSelect
                options={stateOptions}
                value={filters.locationState}
                onChange={(v) => setFilters((f) => ({ ...f, locationState: v, locationLga: '' }))}
                placeholder="All States"
                icon={<MapPin size={14} className="shrink-0" />}
                triggerClassName={`!rounded-full !py-1.5 !pl-3.5 !pr-3 !text-[13px] !font-semibold ${
                  filters.locationState
                    ? '!bg-[#001A72]/5 !border-[#001A72]/30 [&_span]:!text-[#001A72]'
                    : '!border-gray-200 hover:!border-gray-300'
                }`}
              />
              {pillDirty('locationState') && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#FFB81C] ring-2 ring-white z-10" />}
            </div>

            {/* LGA pill */}
            <div className="relative shrink-0 w-32">
              <SearchableSelect
                options={lgaOptions}
                value={filters.locationLga}
                onChange={(v) => setFilters((f) => ({ ...f, locationLga: v }))}
                placeholder="All LGAs"
                loading={lgasQuery.isLoading}
                disabled={!filters.locationState}
                icon={<MapPin size={14} className="shrink-0" />}
                triggerClassName={`!rounded-full !py-1.5 !pl-3.5 !pr-3 !text-[13px] !font-semibold ${
                  filters.locationLga
                    ? '!bg-[#001A72]/5 !border-[#001A72]/30 [&_span]:!text-[#001A72]'
                    : '!border-gray-200 hover:!border-gray-300'
                }`}
              />
              {pillDirty('locationLga') && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#FFB81C] ring-2 ring-white z-10" />}
            </div>

            {/* Max rate slider pill */}
            <div className={`relative shrink-0 flex items-center gap-2.5 rounded-full border pl-3.5 pr-4 py-2 transition focus-within:ring-2 focus-within:ring-[#001A72]/15 ${
              filters.maxRate
                ? 'border-[#001A72]/30 bg-[#001A72]/5 text-[#001A72]'
                : 'border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
            >
              <Banknote size={14} className="shrink-0" />
              <span aria-live="polite" className="text-[13px] font-bold whitespace-nowrap">
                {rateLabel}
              </span>
              <input
                type="range"
                min={0}
                max={RATE_MAX}
                step={500}
                value={rateValue}
                onChange={(e) => {
                  const v = e.target.value;
                  setFilters((f) => ({ ...f, maxRate: v === '0' ? '' : v }));
                }}
                aria-label="Maximum hourly rate in Naira"
                className="w-24 sm:w-32 accent-[#FFB81C] cursor-pointer focus:outline-none"
              />
              {pillDirty('maxRate') && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#FFB81C] ring-2 ring-white" />}
            </div>

            {/* Rating pill */}
            <div className="relative shrink-0 w-32">
              <SearchableSelect
                options={ratingOptions}
                value={filters.minRating}
                onChange={(v) => setFilters((f) => ({ ...f, minRating: v }))}
                placeholder="Any Rating"
                showValue={false}
                icon={<Star size={14} className="shrink-0" />}
                triggerClassName={`!rounded-full !py-1.5 !pl-3.5 !pr-3 !text-[13px] !font-semibold ${
                  filters.minRating ? activePillClasses : idlePillClasses
                }`}
              />
              {pillDirty('minRating') && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#FFB81C] ring-2 ring-white z-10" />}
            </div>

            {/* Subject pill */}
            <div className="relative shrink-0 w-36">
              <SearchableSelect
                options={subjectOptions}
                value={filters.subject}
                onChange={(v) => setFilters((f) => ({ ...f, subject: v }))}
                placeholder="All Subjects"
                showValue={false}
                loading={subjectsQuery.isLoading}
                icon={<BookOpen size={14} className="shrink-0" />}
                triggerClassName={`!rounded-full !py-1.5 !pl-3.5 !pr-3 !text-[13px] !font-semibold ${
                  filters.subject ? activePillClasses : idlePillClasses
                }`}
              />
              {pillDirty('subject') && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#FFB81C] ring-2 ring-white z-10" />}
            </div>

            {/* Certified toggle pill */}
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, certified: f.certified ? '' : 'true' }))}
              aria-pressed={Boolean(filters.certified)}
              className={`relative shrink-0 flex items-center gap-1.5 rounded-full border pl-3.5 pr-4 py-2 text-[13px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#001A72]/15 ${
                filters.certified
                  ? 'border-[#001A72]/30 bg-[#001A72]/5 text-[#001A72]'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <CheckCircle2 size={14} className="shrink-0" />
              Certified
              {pillDirty('certified') && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#FFB81C] ring-2 ring-white" />}
            </button>
          </div>

          {/* Apply — outside the scroll area so it stays visible */}
          <button
            type="button"
            onClick={applyFilters}
            className="shrink-0 bg-[#FFB81C] text-[#001A72] text-sm font-bold px-4 py-2 rounded-full hover:bg-[#ffd06f] transition shadow-sm"
          >
            Apply
          </button>

          {activeFilters.length > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="shrink-0 text-xs font-semibold text-gray-400 hover:text-red-500 transition whitespace-nowrap"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* ── Results area ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* active filter chips */}
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {activeFilters.map(([key, value]) => {
              const labels: Record<string, string> = {
                search: 'Search',
                locationState: 'State',
                locationLga: 'LGA',
                maxRate: 'Max Rate',
                minRating: 'Rating',
                subject: 'Subject',
                certified: 'Certified',
              };
              const displayValue = key === 'certified' ? 'Yes'
                : key === 'minRating' ? `${value}+`
                : key === 'subject' ? (subjectOptions.find((o) => o.value === value)?.label ?? value)
                : value;
              return (
                <span
                  key={key}
                  className="flex items-center gap-1.5 bg-[#001A72]/5 border border-[#001A72]/10 text-[#001A72] text-xs font-semibold px-3 py-1.5 rounded-full"
                >
                  {labels[key] || key}: {displayValue}
                  <button onClick={() => clearAppliedFilter(key as any)} aria-label={`Remove ${labels[key] || key} filter`} className="hover:text-red-500 transition">
                    <X size={12} />
                  </button>
                </span>
              );
            })}
          </div>
        )}

        {/* result count header */}
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-xs font-black text-[#FFB81C] uppercase tracking-widest mb-1">Results</p>
            <h2 className="text-2xl font-black text-[#001A72]">
              {loading ? 'Searching…' : `${teachers.length} Tutor${teachers.length !== 1 ? 's' : ''} Found`}
            </h2>
          </div>
        </div>

        {/* grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 size={36} className="text-[#001A72] animate-spin" />
            <p className="text-gray-500 font-medium text-sm">Finding the best tutors…</p>
          </div>
        ) : teachers.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {teachers.map((teacher) => (
              <ResultCard key={teacher.id} teacher={teacher} searchTerm={debouncedSearch} />
            ))}
          </div>
        ) : (
          <EmptyState query={filters.search} />
        )}
      </section>

      {/* ── Bottom CTA ── */}
      {!loading && teachers.length > 0 && (
        <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="bg-gradient-to-r from-[#001A72] via-[#0028a8] to-[#001A72] rounded-3xl p-10 text-center relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 right-0 w-48 h-48 bg-[#FFB81C]/10 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-3xl" />
            </div>
            <div className="relative">
              <p className="text-xs font-black text-[#FFB81C] uppercase tracking-widest mb-3">Are You a Tutor?</p>
              <h2 className="text-2xl md:text-3xl font-black text-white mb-3">Join Eduwins &amp; Start Earning</h2>
              <p className="text-white/60 text-sm mb-7 max-w-md mx-auto">
                Create your tutor profile for free and connect with hundreds of students across Nigeria.
              </p>
              <Link
                href="/register-teacher"
                className="inline-flex items-center gap-2 bg-[#FFB81C] text-[#001A72] font-black px-8 py-3.5 rounded-2xl hover:bg-[#ffd06f] transition shadow-lg"
              >
                Apply as a Tutor <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 size={36} className="text-[#001A72] animate-spin" />
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
