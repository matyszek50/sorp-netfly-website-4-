import { useMemo } from 'react';
import {
  ArrowRight,
  Compass,
  Database,
  GraduationCap,
  Radio,
  Telescope,
  ExternalLink,
  Calendar,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SORP_LOGO_DATA_URI, VIBELY_ICON_DATA_URI } from '../data/assets';
import { QUIZ_QUESTIONS } from '../data/quiz';
import { SKY_EVENTS } from '../data/events';
import { getMoonPhase } from '../utils/astronomy';
import { t } from '../data/i18n';

export function HomeView() {
  const { prefs, setActiveTab, allObjects, observations, posts, cloudObjects } = useApp();
  const lang = prefs.lang;
  const moon = useMemo(() => getMoonPhase(), []);

  const nextEvent = useMemo(() => {
    const now = new Date();
    const curVal = (now.getMonth() + 1) * 100 + now.getDate();
    return (
      SKY_EVENTS.find((ev) => ev.month * 100 + ev.day >= curVal) || SKY_EVENTS[0]
    );
  }, []);

  const pillars = [
    {
      icon: Telescope,
      code: '01',
      title: t(lang, 'mission1Title'),
      desc: t(lang, 'mission1Desc'),
      action: () => setActiveTab('catalog'),
    },
    {
      icon: Database,
      code: '02',
      title: t(lang, 'mission2Title'),
      desc: t(lang, 'mission2Desc'),
      action: () => setActiveTab('catalog'),
    },
    {
      icon: GraduationCap,
      code: '03',
      title: t(lang, 'mission3Title'),
      desc: t(lang, 'mission3Desc'),
      action: () => setActiveTab('explore'),
    },
    {
      icon: Radio,
      code: '04',
      title: t(lang, 'mission4Title'),
      desc: t(lang, 'mission4Desc'),
      action: () => setActiveTab('posts'),
    },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section: Asymmetric Observatory Command Viewport */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4 lg:pt-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-3 text-xs font-mono tracking-[0.2em] uppercase text-cyan-400">
            <span>{t(lang, 'heroEyebrow')}</span>
            <span className="text-slate-700">/</span>
            <span className="text-emerald-400">● {t(lang, 'liveSync')}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-white leading-[1.08]">
            {t(lang, 'heroTitle')}
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            {t(lang, 'heroSubtitle')}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 transition-colors cursor-pointer"
            >
              <Telescope className="w-4 h-4" />
              {t(lang, 'ctaExploreCatalog')}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('explore')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-slate-700 bg-[#0D121D] text-slate-100 font-semibold text-sm hover:border-cyan-500/50 hover:text-cyan-200 transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4 text-cyan-400" />
              {t(lang, 'ctaStartQuiz')}
            </button>
          </div>

          {/* Live Synchronized Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
            <div className="bg-[#0D121D] border border-slate-800 rounded-lg p-3.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                {t(lang, 'statObjects')}
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-2xl font-mono font-bold text-white">{allObjects.length}</span>
                {cloudObjects.length > 0 && (
                  <span className="text-[11px] font-mono text-cyan-400">+{cloudObjects.length} DB</span>
                )}
              </div>
            </div>
            <div className="bg-[#0D121D] border border-slate-800 rounded-lg p-3.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                {t(lang, 'statObservations')}
              </div>
              <div className="mt-1 text-2xl font-mono font-bold text-white">
                {observations.length}
              </div>
            </div>
            <div className="bg-[#0D121D] border border-slate-800 rounded-lg p-3.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                {t(lang, 'statQuizQs')}
              </div>
              <div className="mt-1 text-2xl font-mono font-bold text-white">
                {QUIZ_QUESTIONS.length}
              </div>
            </div>
            <div className="bg-[#0D121D] border border-slate-800 rounded-lg p-3.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                {t(lang, 'statCommunity')}
              </div>
              <div className="mt-1 text-2xl font-mono font-bold text-white">{posts.length}</div>
            </div>
          </div>
        </div>

        {/* Right Orbital Emblem & Live Ephemeris Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative bg-[#0D121D] border border-slate-800 rounded-xl p-6 flex flex-col items-center justify-center overflow-hidden">
            {/* Subtle Coordinate Hairlines */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-15 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            />

            <div className="relative w-52 h-52 sm:w-60 sm:h-60 flex items-center justify-center my-2">
              {/* Outer Orbit */}
              <div className="absolute inset-0 rounded-full border border-slate-700/80 animate-orbit-slow">
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
              </div>
              {/* Mid Orbit */}
              <div className="absolute inset-6 rounded-full border border-dashed border-slate-700/90 animate-orbit-reverse">
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-amber-400" />
              </div>
              {/* Inner Core */}
              <div className="relative z-10 w-28 h-28 rounded-full bg-[#07090E] border border-slate-700 p-2 flex items-center justify-center">
                <img
                  src={SORP_LOGO_DATA_URI}
                  alt="SORP Emblem"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>

            <div className="relative z-10 w-full mt-4 pt-4 border-t border-slate-800 grid grid-cols-2 gap-4">
              {/* Live Moon Snapshot */}
              <button
                type="button"
                onClick={() => setActiveTab('explore')}
                className="text-left group cursor-pointer"
              >
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  {t(lang, 'moonTitle')}
                </div>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <svg viewBox="0 0 100 100" className="w-8 h-8 shrink-0">
                    <circle cx="50" cy="50" r="40" fill="#1e293b" stroke="#334155" strokeWidth="2" />
                    <path d={moon.svgPath} fill="#e2e8f0" />
                  </svg>
                  <div>
                    <div className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors">
                      {lang === 'pl' ? moon.namePl : moon.nameEn}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {moon.illumination}% · {moon.ageDays}d
                    </div>
                  </div>
                </div>
              </button>

              {/* Next Sky Event Snapshot */}
              <button
                type="button"
                onClick={() => setActiveTab('explore')}
                className="text-left group cursor-pointer border-l border-slate-800 pl-4"
              >
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3 h-3 text-cyan-400" />
                  {lang === 'pl' ? 'Najbliższe zjawisko' : 'Next Sky Event'}
                </div>
                <div className="mt-1.5 text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                  {lang === 'pl' ? nextEvent.titlePl : nextEvent.titleEn}
                </div>
                <div className="text-[11px] font-mono text-cyan-400 mt-0.5">
                  {lang === 'pl' ? nextEvent.peakPl : nextEvent.peakEn}
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Four Mission Pillars */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-800/80 pb-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.18em] text-cyan-400">
              {t(lang, 'whatWeDoEyebrow')}
            </div>
            <h2 className="text-2xl font-bold text-white mt-1">{t(lang, 'whatWeDoTitle')}</h2>
          </div>
          <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
            INSPIRE · DISCOVER · REACH
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <button
                key={p.code}
                type="button"
                onClick={p.action}
                className="text-left bg-[#0D121D] border border-slate-800 hover:border-cyan-500/40 rounded-xl p-5 space-y-3 transition-colors group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 group-hover:border-cyan-500/40">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-mono text-slate-500">{p.code}</span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-cyan-200 transition-colors">
                  {p.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">{p.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Partner Showcase: Vibely */}
      <section className="bg-[#0D121D] border border-slate-800 rounded-xl p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4">
          <img
            src={VIBELY_ICON_DATA_URI}
            alt="Vibely Icon"
            className="w-14 h-14 rounded-xl object-cover border border-slate-700 shrink-0"
          />
          <div className="space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-cyan-400">
              {t(lang, 'vibelyEyebrow')}
            </div>
            <h3 className="text-xl font-bold text-white">{t(lang, 'vibelyTitle')}</h3>
            <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
              {t(lang, 'vibelyDesc')}
            </p>
          </div>
        </div>
        <a
          href="https://vibelyapp.ai.studio"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-slate-700 bg-slate-900 text-slate-100 hover:border-cyan-500/50 hover:text-cyan-300 text-sm font-semibold transition-colors shrink-0"
        >
          {t(lang, 'vibelyOpen')}
          <ExternalLink className="w-4 h-4" />
        </a>
      </section>
    </div>
  );
}
