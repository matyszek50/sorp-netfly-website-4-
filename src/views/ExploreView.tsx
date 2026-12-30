import { useMemo, useState } from 'react';
import {
  Sparkles,
  Trophy,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Calculator,
  Calendar,
  ArrowRight,
  LogIn,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ORIGINAL_FACTS_EN, ORIGINAL_FACTS_PL } from '../data/originalData';
import { EXTRA_FACTS_EN, EXTRA_FACTS_PL, SKY_EVENTS } from '../data/events';
import { QUIZ_QUESTIONS, type QuizQuestion } from '../data/quiz';
import {
  getMoonPhase,
  WORLD_PHYSICS,
  LIGHT_DESTINATIONS,
  formatLightTime,
  formatTimestamp,
} from '../utils/astronomy';
import { t } from '../data/i18n';
import type { QuizDifficulty } from '../types';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ExploreView() {
  const { prefs, user, login, quizScores, recordQuizResult } = useApp();
  const lang = prefs.lang;
  const moon = useMemo(() => getMoonPhase(), []);

  // Facts
  const facts = useMemo(
    () =>
      lang === 'pl'
        ? [...ORIGINAL_FACTS_PL, ...EXTRA_FACTS_PL]
        : [...ORIGINAL_FACTS_EN, ...EXTRA_FACTS_EN],
    [lang]
  );
  const [factIdx, setFactIdx] = useState(0);

  // Quiz state
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('all');
  const [questionCount, setQuestionCount] = useState<number>(prefs.quizCount);
  const [quizState, setQuizState] = useState<'idle' | 'active' | 'finished'>('idle');
  const [deck, setDeck] = useState<
    { question: QuizQuestion; shuffledChoicesEn: string[]; shuffledChoicesPl: string[] }[]
  >([]);
  const [step, setStep] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [savingScore, setSavingScore] = useState(false);

  // Calculators state
  const [calcTab, setCalcTab] = useState<'weight' | 'age' | 'light'>('weight');
  const [earthWeight, setEarthWeight] = useState<string>('70');
  const [earthAge, setEarthAge] = useState<string>('20');
  const [customLightKm, setCustomLightKm] = useState<string>('149597870');

  const startQuiz = () => {
    const pool =
      difficulty === 'all'
        ? QUIZ_QUESTIONS
        : QUIZ_QUESTIONS.filter((q) => q.difficulty === difficulty);
    const chosen = shuffle(pool).slice(0, Math.min(questionCount, pool.length));
    setDeck(
      chosen.map((question) => {
        // Keep matching shuffle indices across languages
        const indices = shuffle([0, 1, 2, 3]);
        return {
          question,
          shuffledChoicesEn: indices.map((i) => question.en.choices[i]),
          shuffledChoicesPl: indices.map((i) => question.pl.choices[i]),
        };
      })
    );
    setStep(0);
    setScore(0);
    setSelectedChoice(null);
    setQuizState('active');
  };

  const currentItem = deck[step];
  const currentQ = currentItem ? currentItem.question[lang] : null;
  const currentChoices = currentItem
    ? lang === 'pl'
      ? currentItem.shuffledChoicesPl
      : currentItem.shuffledChoicesEn
    : [];

  const handleChoose = (choice: string) => {
    if (selectedChoice !== null || !currentQ) return;
    setSelectedChoice(choice);
    if (choice === currentQ.answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = async () => {
    if (step + 1 < deck.length) {
      setStep((s) => s + 1);
      setSelectedChoice(null);
    } else {
      setQuizState('finished');
      if (user) {
        setSavingScore(true);
        try {
          await recordQuizResult({ score, total: deck.length, difficulty });
        } finally {
          setSavingScore(false);
        }
      }
    }
  };

  const topLeaderboard = useMemo(() => quizScores.slice(0, 12), [quizScores]);
  const weightVal = Math.max(0, parseFloat(earthWeight) || 0);
  const ageVal = Math.max(0, parseFloat(earthAge) || 0);
  const lightKmVal = Math.max(0, parseFloat(customLightKm) || 0);

  return (
    <div className="space-y-8">
      {/* Row 1: Moon Phase Telemetry + Did You Know */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-[#0D121D] border border-slate-800 rounded-xl p-6 flex items-center gap-6">
          <div className="shrink-0">
            <svg viewBox="0 0 100 100" className="w-24 h-24">
              <circle cx="50" cy="50" r="40" fill="#131b2e" stroke="#334155" strokeWidth="2" />
              <path d={moon.svgPath} fill="#e2e8f0" />
            </svg>
          </div>
          <div className="space-y-2 min-w-0">
            <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-cyan-400">
              {t(lang, 'moonTitle')}
            </div>
            <h2 className="text-xl font-bold text-white">
              {lang === 'pl' ? moon.namePl : moon.nameEn}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-300">
              <span>
                {t(lang, 'moonIllumination')}: <strong className="text-white">{moon.illumination}%</strong>
              </span>
              <span className="text-slate-600">·</span>
              <span>
                {t(lang, 'moonAge')}: <strong className="text-white">{moon.ageDays}</strong> {t(lang, 'moonDays')}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#0D121D] border border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.16em] text-cyan-400">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                {t(lang, 'didYouKnow')}
              </span>
              <span className="text-slate-500">
                {String(factIdx + 1).padStart(2, '0')} / {String(facts.length).padStart(2, '0')}
              </span>
            </div>
            <p className="text-base text-slate-100 leading-relaxed">{facts[factIdx % facts.length]}</p>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setFactIdx((i) => (i + 1) % facts.length)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-700 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {t(lang, 'nextFact')}
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Interactive Space Quiz + Live Global Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#0D121D] border border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-cyan-400">
                ASTROMETRY &amp; COSMOLOGY TEST · {QUIZ_QUESTIONS.length} Q
              </div>
              <h2 className="text-xl font-bold text-white mt-1">{t(lang, 'quizTitle')}</h2>
              <p className="text-xs text-slate-400 mt-1">{t(lang, 'quizSubtitle')}</p>
            </div>
          </div>

          {quizState === 'idle' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                    {lang === 'pl' ? 'Poziom trudności' : 'Difficulty Tier'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['all', 'beginner', 'intermediate', 'expert'] as QuizDifficulty[]).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={`px-3 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          difficulty === d
                            ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                            : 'bg-[#07090E] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {d === 'all'
                          ? lang === 'pl'
                            ? 'Wszystkie'
                            : 'All Tiers'
                          : d === 'beginner'
                          ? lang === 'pl'
                            ? 'Podstawowy'
                            : 'Beginner'
                          : d === 'intermediate'
                          ? lang === 'pl'
                            ? 'Średni'
                            : 'Intermediate'
                          : lang === 'pl'
                          ? 'Ekspert'
                          : 'Expert'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                    {lang === 'pl' ? 'Liczba pytań' : 'Questions per Run'}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[5, 10, 15].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setQuestionCount(n)}
                        className={`py-2 text-sm font-mono font-semibold rounded-md border transition-colors cursor-pointer ${
                          questionCount === n
                            ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                            : 'bg-[#07090E] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {!user && (
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#07090E] border border-slate-800 rounded-lg p-3.5 text-xs text-slate-300">
                  <span>{t(lang, 'quizSignInHint')}</span>
                  <button
                    type="button"
                    onClick={login}
                    className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    {t(lang, 'signIn')}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={startQuiz}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 transition-colors cursor-pointer"
              >
                {t(lang, 'quizStart')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {quizState === 'active' && currentQ && (
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>
                    Q {step + 1} / {deck.length} · {currentItem.question.difficulty.toUpperCase()}
                  </span>
                  <span>
                    {lang === 'pl' ? 'Wynik' : 'Score'}: <strong className="text-cyan-300">{score}</strong>
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 transition-all duration-300"
                    style={{ width: `${((step + 1) / deck.length) * 100}%` }}
                  />
                </div>
              </div>

              <h3 className="text-lg font-semibold text-white leading-snug">{currentQ.q}</h3>

              <div className="grid grid-cols-1 gap-2.5">
                {currentChoices.map((choice) => {
                  const isCorrect = choice === currentQ.answer;
                  const isSelected = selectedChoice === choice;
                  let style =
                    'bg-[#07090E] border-slate-800 text-slate-200 hover:border-cyan-500/50';
                  if (selectedChoice !== null) {
                    if (isCorrect) {
                      style = 'bg-emerald-500/15 border-emerald-500/60 text-emerald-200';
                    } else if (isSelected && !isCorrect) {
                      style = 'bg-rose-500/15 border-rose-500/60 text-rose-200';
                    } else {
                      style = 'bg-[#07090E] border-slate-800/60 text-slate-500';
                    }
                  }
                  return (
                    <button
                      key={choice}
                      type="button"
                      disabled={selectedChoice !== null}
                      onClick={() => handleChoose(choice)}
                      className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-medium flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span>{choice}</span>
                      {selectedChoice !== null && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                      {selectedChoice !== null && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedChoice !== null && (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 transition-colors cursor-pointer"
                  >
                    {step + 1 < deck.length ? t(lang, 'quizNext') : t(lang, 'quizFinish')}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {quizState === 'finished' && (
            <div className="py-4 flex flex-col sm:flex-row items-center gap-6">
              {(() => {
                const pct = Math.round((score / Math.max(1, deck.length)) * 100);
                const r = 46;
                const circ = 2 * Math.PI * r;
                const dash = circ * (1 - pct / 100);
                return (
                  <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                    <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
                      <circle cx="55" cy="55" r={r} fill="none" stroke="#1e293b" strokeWidth="8" />
                      <circle
                        cx="55"
                        cy="55"
                        r={r}
                        fill="none"
                        stroke={pct >= 70 ? '#22d3ee' : pct >= 40 ? '#f59e0b' : '#f43f5e'}
                        strokeWidth="8"
                        strokeDasharray={circ}
                        strokeDashoffset={dash}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <div className="text-2xl font-mono font-bold text-white">{pct}%</div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {score}/{deck.length}
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="space-y-3 text-center sm:text-left">
                <h3 className="text-xl font-bold text-white">
                  {lang === 'pl' ? 'Misja testowa zakończona!' : 'Quiz Telemetry Complete!'}
                </h3>
                <p className="text-sm text-slate-300">
                  {savingScore
                    ? lang === 'pl'
                      ? 'Zapisywanie wyniku w bazie Firebase…'
                      : 'Syncing score to Firebase…'
                    : user
                    ? lang === 'pl'
                      ? 'Twój wynik został zapisany w profilu i globalnym rankingu na żywo.'
                      : 'Your score has been recorded in your profile and the live leaderboard.'
                    : t(lang, 'quizSignInHint')}
                </p>
                <div className="flex flex-wrap justify-center sm:justify-start gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={startQuiz}
                    className="px-4 py-2 rounded-md bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 transition-colors cursor-pointer"
                  >
                    {t(lang, 'quizRetry')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuizState('idle')}
                    className="px-4 py-2 rounded-md border border-slate-700 text-slate-200 text-sm hover:border-slate-600 transition-colors cursor-pointer"
                  >
                    {lang === 'pl' ? 'Zmień ustawienia' : 'Change Tier'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live Global Leaderboard */}
        <div className="lg:col-span-5 bg-[#0D121D] border border-slate-800 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-amber-400 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" />
                FIREBASE LIVE
              </div>
              <h2 className="text-lg font-bold text-white mt-0.5">{t(lang, 'leaderboardTitle')}</h2>
            </div>
            <span className="text-xs font-mono text-slate-400">{quizScores.length} runs</span>
          </div>

          {topLeaderboard.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-center text-sm text-slate-400 py-10">
              {t(lang, 'leaderboardEmpty')}
            </div>
          ) : (
            <div className="space-y-2 overflow-y-auto max-h-[380px] pr-1">
              {topLeaderboard.map((entry, idx) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-[#07090E] border border-slate-800/80"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 text-xs font-mono font-bold text-center ${
                        idx === 0
                          ? 'text-amber-400'
                          : idx === 1
                          ? 'text-slate-300'
                          : idx === 2
                          ? 'text-orange-400'
                          : 'text-slate-500'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    {entry.photoURL ? (
                      <img
                        src={entry.photoURL}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-700"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-xs font-mono text-cyan-300 shrink-0">
                        {entry.displayName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-100 truncate">
                        {entry.displayName}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 uppercase">
                        {entry.difficulty} · {formatTimestamp(entry.createdAt, lang)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-mono font-bold text-cyan-300">
                      {entry.percentage}%
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {entry.score}/{entry.total}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 3: Multi-Mode Space Calculators */}
      <section className="bg-[#0D121D] border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Calculator className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">{t(lang, 'calcTitle')}</h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['weight', t(lang, 'calcWeightTab')],
                ['age', t(lang, 'calcAgeTab')],
                ['light', t(lang, 'calcLightTab')],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCalcTab(id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                  calcTab === id
                    ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                    : 'bg-[#07090E] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {calcTab === 'weight' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-sm text-slate-300">
                {lang === 'pl' ? 'Twoja masa na Ziemi (kg):' : 'Your Earth mass (kg):'}
              </label>
              <input
                type="number"
                min="0"
                max="10000"
                value={earthWeight}
                onChange={(e) => setEarthWeight(e.target.value)}
                className="w-32 px-3 py-1.5 rounded-md bg-[#07090E] border border-slate-700 font-mono text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {WORLD_PHYSICS.map((w) => (
                <div
                  key={w.id}
                  className="bg-[#07090E] border border-slate-800 rounded-lg p-3.5 space-y-1"
                >
                  <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                    {lang === 'pl' ? w.namePl : w.nameEn}
                  </div>
                  <div className="text-xl font-mono font-bold text-white">
                    {(weightVal * w.gravity).toFixed(1)}
                    <span className="text-xs text-slate-400 ml-1">kg</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    {w.gravity.toFixed(2)} g
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {calcTab === 'age' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-sm text-slate-300">
                {lang === 'pl' ? 'Twój wiek na Ziemi (lata):' : 'Your Earth age (years):'}
              </label>
              <input
                type="number"
                min="0"
                max="150"
                value={earthAge}
                onChange={(e) => setEarthAge(e.target.value)}
                className="w-32 px-3 py-1.5 rounded-md bg-[#07090E] border border-slate-700 font-mono text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {WORLD_PHYSICS.filter((w) => w.id !== 'moon' && w.id !== 'sun').map((w) => (
                <div
                  key={w.id}
                  className="bg-[#07090E] border border-slate-800 rounded-lg p-3.5 space-y-1"
                >
                  <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                    {lang === 'pl' ? w.namePl : w.nameEn}
                  </div>
                  <div className="text-xl font-mono font-bold text-cyan-300">
                    {(ageVal / w.orbitalYears).toFixed(2)}
                    <span className="text-xs text-slate-400 ml-1">
                      {lang === 'pl' ? 'lat' : 'yr'}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    1 yr = {w.orbitalYears} E-yr
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {calcTab === 'light' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-sm text-slate-300">
                {lang === 'pl' ? 'Własna odległość (km):' : 'Custom distance (km):'}
              </label>
              <input
                type="number"
                min="0"
                value={customLightKm}
                onChange={(e) => setCustomLightKm(e.target.value)}
                className="w-48 px-3 py-1.5 rounded-md bg-[#07090E] border border-slate-700 font-mono text-white focus:outline-none focus:border-cyan-400"
              />
              <span className="text-sm font-mono text-cyan-300">
                → {formatLightTime(lightKmVal, lang)}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {LIGHT_DESTINATIONS.map((dest) => (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => setCustomLightKm(String(dest.km))}
                  className="text-left bg-[#07090E] border border-slate-800 hover:border-cyan-500/40 rounded-lg p-3.5 space-y-1 transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-white">
                    {lang === 'pl' ? dest.namePl : dest.nameEn}
                  </div>
                  <div className="text-base font-mono font-bold text-cyan-300">
                    {formatLightTime(dest.km, lang)}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    {dest.km.toExponential(2)} km
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Row 4: Annual Sky Events Calendar */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">{t(lang, 'eventsTitle')}</h2>
          </div>
          <span className="text-xs font-mono text-slate-400 uppercase">
            {SKY_EVENTS.length} ANNUAL WINDOWS
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SKY_EVENTS.map((ev) => (
            <div
              key={ev.id}
              className="bg-[#0D121D] border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider">
                  <span className="text-cyan-400">{lang === 'pl' ? ev.peakPl : ev.peakEn}</span>
                  <span className="text-slate-500">{ev.type}</span>
                </div>
                <h3 className="text-base font-bold text-white">
                  {lang === 'pl' ? ev.titlePl : ev.titleEn}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {lang === 'pl' ? ev.descPl : ev.descEn}
                </p>
              </div>
              <div className="pt-2 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
                {lang === 'pl' ? ev.visibilityPl : ev.visibilityEn}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
