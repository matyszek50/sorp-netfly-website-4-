import React, { useEffect, useMemo, useState } from 'react';
import {
  User as UserIcon,
  LogIn,
  LogOut,
  Bookmark,
  CheckCircle2,
  Trophy,
  Sliders,
  Save,
  Shield,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t, CATEGORY_LABELS } from '../data/i18n';
import { formatTimestamp } from '../utils/astronomy';
import type { QuizCount, TextSize } from '../types';

export function ProfileView() {
  const {
    prefs,
    updatePreferences,
    user,
    profile,
    isAdmin,
    login,
    logout,
    updateProfile,
    allObjects,
    quizScores,
    observations,
    toggleWatchlist,
    toggleObserved,
    setActiveTab,
  } = useApp();
  const lang = prefs.lang;

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [isPublic, setIsPublic] = useState(profile?.isPublic ?? true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setBio(profile.bio);
      setIsPublic(profile.isPublic);
    }
  }, [profile]);

  const myScores = useMemo(
    () => (user ? quizScores.filter((s) => s.userId === user.uid).slice(0, 10) : []),
    [quizScores, user]
  );

  const myObservations = useMemo(
    () => (user ? observations.filter((o) => o.authorId === user.uid) : []),
    [observations, user]
  );

  const watchlistObjects = useMemo(() => {
    const set = new Set(profile?.watchlist || []);
    return allObjects.filter((o) => set.has(o.id));
  }, [allObjects, profile]);

  const observedObjects = useMemo(() => {
    const set = new Set(profile?.observedIds || []);
    return allObjects.filter((o) => set.has(o.id));
  }, [allObjects, profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ displayName, bio, isPublic });
    } finally {
      setSaving(false);
    }
  };

  const accuracy =
    profile && profile.totalQuestions > 0
      ? Math.round((profile.totalCorrect / profile.totalQuestions) * 100)
      : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-cyan-400">
            OBSERVER IDENTITY &amp; CLOUD PREFERENCES
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            {t(lang, 'profileTitle')}
          </h1>
        </div>
        {user && (
          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-amber-500/40 bg-amber-500/10 text-amber-300 text-xs font-mono uppercase cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" />
                {t(lang, 'navAdmin')}
              </button>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-700 text-rose-300 hover:border-rose-500/40 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t(lang, 'signOut')}
            </button>
          </div>
        )}
      </div>

      {!user ? (
        <div className="bg-[#0D121D] border border-slate-800 rounded-xl p-8 text-center space-y-4">
          <UserIcon className="w-10 h-10 text-cyan-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">{t(lang, 'authRequiredTitle')}</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            {t(lang, 'authRequiredDesc')}
          </p>
          <button
            type="button"
            onClick={login}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {t(lang, 'signIn')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Cloud Profile Editor + Quiz KPIs */}
          <div className="lg:col-span-7 space-y-6">
            <form
              onSubmit={handleSaveProfile}
              className="bg-[#0D121D] border border-slate-800 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center gap-4">
                {profile?.photoURL || user.photoURL ? (
                  <img
                    src={profile?.photoURL || user.photoURL || ''}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-full object-cover border border-slate-700"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-xl font-mono text-cyan-300">
                    {(displayName || 'S').slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">
                    ROLE: {isAdmin ? 'ADMIN' : (profile?.role || 'MEMBER').toUpperCase()}
                  </div>
                  <div className="text-lg font-bold text-white">
                    {profile?.displayName || user.displayName}
                  </div>
                  <div className="text-xs font-mono text-slate-400">{user.email}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-xs font-mono uppercase text-slate-400 block mb-1">
                    {lang === 'pl' ? 'Nazwa obserwatora' : 'Display Name'}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-[#07090E] border border-slate-700 text-sm text-white"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2.5 text-sm text-slate-200 cursor-pointer pb-2">
                    <input
                      type="checkbox"
                      checked={isPublic}
                      onChange={(e) => setIsPublic(e.target.checked)}
                      className="accent-cyan-500 w-4 h-4"
                    />
                    {lang === 'pl'
                      ? 'Widoczny w globalnym rankingu'
                      : 'Show on public leaderboard'}
                  </label>
                </div>
              </div>

              <div>
                <label className="text-xs font-mono uppercase text-slate-400 block mb-1">
                  {lang === 'pl' ? 'Bio / Sprzęt obserwacyjny' : 'Bio / Telescope Setup'}
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={
                    lang === 'pl'
                      ? 'np. Dobson 8", lornetka 10x50, astrofotografia głębokiego nieba'
                      : 'e.g. 8" Dobsonian, 10x50 binoculars, deep-sky observer'
                  }
                  className="w-full px-3 py-2 rounded-md bg-[#07090E] border border-slate-700 text-sm text-white"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? '…' : lang === 'pl' ? 'Zapisz profil' : 'Save Profile'}
                </button>
              </div>
            </form>

            {/* Telemetry Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                [lang === 'pl' ? 'Quizy' : 'Quizzes', profile?.quizzesPlayed ?? 0],
                [lang === 'pl' ? 'Rekord' : 'Best', `${profile?.bestScore ?? 0}%`],
                [lang === 'pl' ? 'Trafność' : 'Accuracy', `${accuracy}%`],
                [lang === 'pl' ? 'Obserwacje' : 'Sightings', myObservations.length],
              ].map(([label, val]) => (
                <div
                  key={String(label)}
                  className="bg-[#0D121D] border border-slate-800 rounded-lg p-4"
                >
                  <div className="text-[11px] font-mono uppercase text-slate-400">{label}</div>
                  <div className="text-2xl font-mono font-bold text-white mt-1">{val}</div>
                </div>
              ))}
            </div>

            {/* Watchlist & Observed Checklist */}
            <div className="bg-[#0D121D] border border-slate-800 rounded-xl p-6 space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-amber-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Bookmark className="w-3.5 h-3.5" />
                    {lang === 'pl' ? 'Lista do obserwacji' : 'Watchlist'} ({watchlistObjects.length})
                  </span>
                </div>
                {watchlistObjects.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    {lang === 'pl'
                      ? 'Dodaj obiekty w zakładce Obserwatorium, aby zaplanować kolejną sesję.'
                      : 'Bookmark targets in Observatory to plan your next observing session.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {watchlistObjects.map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between gap-2 bg-[#07090E] border border-slate-800 rounded-lg px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">
                            {lang === 'pl' ? o.namePl : o.name}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500">
                            {CATEGORY_LABELS[o.category]?.[lang] || o.category}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleWatchlist(o.id)}
                          className="text-slate-500 hover:text-rose-400 font-mono cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-emerald-400">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {lang === 'pl' ? 'Zaobserwowane obiekty' : 'Observed Objects'} ({observedObjects.length})
                  </span>
                </div>
                {observedObjects.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    {lang === 'pl'
                      ? 'Oznaczaj zaliczone planety, mgławice i galaktyki w Katalogu.'
                      : 'Mark observed celestial targets in the Observatory Catalog.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {observedObjects.map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between gap-2 bg-[#07090E] border border-slate-800 rounded-lg px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">
                            {lang === 'pl' ? o.namePl : o.name}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500">
                            {CATEGORY_LABELS[o.category]?.[lang] || o.category}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleObserved(o.id)}
                          className="text-slate-500 hover:text-rose-400 font-mono cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Settings + Recent Cloud Quiz History */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#0D121D] border border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-white border-b border-slate-800 pb-3">
                <Sliders className="w-4 h-4 text-cyan-400" />
                {lang === 'pl' ? 'Ustawienia interfejsu (synchronizowane)' : 'Synced Interface Settings'}
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">{lang === 'pl' ? 'Język' : 'Language'}</span>
                  <div className="flex gap-1.5">
                    {(['pl', 'en'] as const).map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => updatePreferences({ lang: l })}
                        className={`px-3 py-1 rounded text-xs font-mono uppercase border cursor-pointer ${
                          prefs.lang === l
                            ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                            : 'bg-[#07090E] border-slate-800 text-slate-400'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-300">
                    {lang === 'pl' ? 'Rozmiar tekstu' : 'Text Size'}
                  </span>
                  <div className="flex gap-1.5">
                    {(['s', 'm', 'l'] as TextSize[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => updatePreferences({ textSize: sz })}
                        className={`px-3 py-1 rounded text-xs font-mono uppercase border cursor-pointer ${
                          prefs.textSize === sz
                            ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                            : 'bg-[#07090E] border-slate-800 text-slate-400'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-300">
                    {lang === 'pl' ? 'Domyślna długość quizu' : 'Default Quiz Length'}
                  </span>
                  <div className="flex gap-1.5">
                    {([5, 10, 15] as QuizCount[]).map((qn) => (
                      <button
                        key={qn}
                        type="button"
                        onClick={() => updatePreferences({ quizCount: qn })}
                        className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                          prefs.quizCount === qn
                            ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                            : 'bg-[#07090E] border-slate-800 text-slate-400'
                        }`}
                      >
                        {qn}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-slate-300">
                    {lang === 'pl' ? 'Gwieździste tło (Canvas)' : 'Starfield Background'}
                  </span>
                  <input
                    type="checkbox"
                    checked={prefs.starryBg}
                    onChange={(e) => updatePreferences({ starryBg: e.target.checked })}
                    className="accent-cyan-500 w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-slate-300">
                    {lang === 'pl' ? 'Ogranicz animacje' : 'Reduced Motion'}
                  </span>
                  <input
                    type="checkbox"
                    checked={prefs.reducedMotion}
                    onChange={(e) => updatePreferences({ reducedMotion: e.target.checked })}
                    className="accent-cyan-500 w-4 h-4"
                  />
                </label>
              </div>
            </div>

            {/* Recent Quiz History */}
            <div className="bg-[#0D121D] border border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-white border-b border-slate-800 pb-3">
                <Trophy className="w-4 h-4 text-amber-400" />
                {lang === 'pl' ? 'Historia wyników quizu' : 'Recent Quiz History'}
              </div>

              {myScores.length === 0 ? (
                <p className="text-xs text-slate-500">
                  {lang === 'pl' ? 'Brak ukończonych quizów.' : 'No quiz attempts yet.'}
                </p>
              ) : (
                <div className="space-y-2">
                  {myScores.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between bg-[#07090E] border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono"
                    >
                      <div>
                        <span className="text-slate-200 uppercase">{s.difficulty}</span>
                        <span className="text-slate-500 ml-2">
                          {formatTimestamp(s.createdAt, lang)}
                        </span>
                      </div>
                      <span className="text-cyan-300 font-bold">
                        {s.score}/{s.total} ({s.percentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
