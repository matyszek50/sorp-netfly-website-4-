import React, { useMemo, useState } from 'react';
import {
  Shield,
  Database,
  Flag,
  Users,
  BarChart3,
  Plus,
  Trash2,
  Pin,
  Edit3,
  Check,
  X,
  UploadCloud,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  OBJECT_CATEGORIES,
  type CelestialObject,
  type ObjectCategory,
  type UserRole,
} from '../types';
import { CATEGORY_LABELS, t } from '../data/i18n';
import { formatTimestamp } from '../utils/astronomy';

const EMPTY_FORM = {
  id: undefined as string | undefined,
  name: '',
  namePl: '',
  category: 'Exoplanet' as ObjectCategory,
  description: '',
  descriptionPl: '',
  distance: '',
  diameter: '',
  constellation: '',
  discoveryYear: '',
  magnitude: '',
  temperature: '',
  funFact: '',
  funFactPl: '',
  status: 'published' as 'published' | 'draft',
};

export function AdminView() {
  const {
    prefs,
    isAdmin,
    user,
    posts,
    cloudObjects,
    observations,
    quizScores,
    publicProfiles,
    reports,
    adminLogs,
    togglePinPost,
    deletePost,
    saveCelestialObject,
    deleteCelestialObject,
    seedFeaturedCloudObjects,
    resolveReport,
    updateUserRole,
  } = useApp();
  const lang = prefs.lang;

  const [adminTab, setAdminTab] = useState<'overview' | 'catalog' | 'users' | 'analytics'>('overview');
  const [form, setForm] = useState(EMPTY_FORM);
  const [savingObj, setSavingObj] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const openReports = useMemo(() => reports.filter((r) => r.status === 'open'), [reports]);

  // 14-day live activity telemetry across posts, observations, and quiz scores
  const chartData = useMemo(() => {
    const days: { label: string; key: string; posts: number; obs: number; quizzes: number }[] = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      days.push({
        key,
        label: key.slice(5),
        posts: 0,
        obs: 0,
        quizzes: 0,
      });
    }
    const map = new Map(days.map((d) => [d.key, d]));
    for (const p of posts) {
      const k = p.createdAt?.toDate?.()?.toISOString().slice(0, 10);
      if (k && map.has(k)) map.get(k)!.posts++;
    }
    for (const o of observations) {
      const k = o.createdAt?.toDate?.()?.toISOString().slice(0, 10);
      if (k && map.has(k)) map.get(k)!.obs++;
    }
    for (const q of quizScores) {
      const k = q.createdAt?.toDate?.()?.toISOString().slice(0, 10);
      if (k && map.has(k)) map.get(k)!.quizzes++;
    }
    return days;
  }, [posts, observations, quizScores]);

  if (!isAdmin) {
    return (
      <div className="bg-[#0D121D] border border-slate-800 rounded-xl p-10 text-center space-y-2">
        <Shield className="w-8 h-8 text-amber-400 mx-auto" />
        <h2 className="text-lg font-bold text-white">
          {lang === 'pl' ? 'Dostęp wyłącznie dla administratorów' : 'Administrator Access Required'}
        </h2>
        <p className="text-sm text-slate-400">
          {lang === 'pl'
            ? 'Twoje konto nie posiada uprawnień administratora w bazie Firebase.'
            : 'Your account does not hold administrator clearance in Firestore.'}
        </p>
      </div>
    );
  }

  const handleEditObj = (obj: CelestialObject) => {
    setForm({
      id: obj.id,
      name: obj.name,
      namePl: obj.namePl,
      category: obj.category,
      description: obj.description,
      descriptionPl: obj.descriptionPl,
      distance: obj.distance,
      diameter: obj.diameter,
      constellation: obj.constellation,
      discoveryYear: obj.discoveryYear,
      magnitude: obj.magnitude,
      temperature: obj.temperature,
      funFact: obj.funFact,
      funFactPl: obj.funFactPl,
      status: obj.status,
    });
  };

  const handleSaveObj = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || form.description.trim().length < 5) return;
    setSavingObj(true);
    try {
      await saveCelestialObject(form);
      setForm(EMPTY_FORM);
    } finally {
      setSavingObj(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedFeaturedCloudObjects();
    } finally {
      setSeeding(false);
    }
  };

  const maxDayTotal = Math.max(
    1,
    ...chartData.map((d) => d.posts + d.obs + d.quizzes)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-amber-400 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            RBAC COMMAND CONSOLE · FIREBASE LIVE
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            {t(lang, 'adminTitle')}
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['overview', Flag, lang === 'pl' ? `Moderacja (${openReports.length})` : `Moderation (${openReports.length})`],
              ['catalog', Database, lang === 'pl' ? `Baza Firebase (${cloudObjects.length})` : `Cloud DB (${cloudObjects.length})`],
              ['users', Users, lang === 'pl' ? `Role (${publicProfiles.length})` : `Roles (${publicProfiles.length})`],
              ['analytics', BarChart3, lang === 'pl' ? 'Statystyki i Logi' : 'Analytics & Audit'],
            ] as const
          ).map(([id, Icon, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setAdminTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-mono border transition-colors cursor-pointer ${
                adminTab === id
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-200'
                  : 'bg-[#0D121D] border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          [lang === 'pl' ? 'Otwarte zgłoszenia' : 'Open Reports', openReports.length, 'text-rose-400'],
          [lang === 'pl' ? 'Obiekty w Firestore' : 'Live Cloud Objects', cloudObjects.length, 'text-cyan-300'],
          [lang === 'pl' ? 'Posty' : 'Dispatches', posts.length, 'text-white'],
          [lang === 'pl' ? 'Obserwatorzy' : 'Observers', publicProfiles.length, 'text-emerald-400'],
        ].map(([label, val, tone]) => (
          <div key={String(label)} className="bg-[#0D121D] border border-slate-800 rounded-lg p-4">
            <div className="text-[11px] font-mono uppercase text-slate-400">{label}</div>
            <div className={`text-2xl font-mono font-bold mt-1 ${tone}`}>{val}</div>
          </div>
        ))}
      </div>

      {/* TAB 1: MODERATION & POSTS */}
      {adminTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-[#0D121D] border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              {lang === 'pl' ? 'Kolejka zgłoszeń komentarzy' : 'Comment Moderation Queue'}
            </h2>
            {openReports.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 py-6 text-center">
                {lang === 'pl' ? 'Brak otwartych zgłoszeń.' : 'Zero open moderation reports.'}
              </p>
            ) : (
              <div className="space-y-3">
                {openReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="bg-[#07090E] border border-slate-800 rounded-lg p-4 space-y-2.5 text-xs"
                  >
                    <div className="flex justify-between font-mono text-slate-400">
                      <span>{rep.commentAuthorName}</span>
                      <span>{formatTimestamp(rep.createdAt, lang)}</span>
                    </div>
                    <p className="text-slate-200 bg-[#0D121D] border border-slate-800 rounded p-2.5">
                      “{rep.commentText}”
                    </p>
                    <div className="text-amber-300 font-mono">
                      {lang === 'pl' ? 'Powód' : 'Reason'}: {rep.reason} ({rep.reporterName})
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => resolveReport(rep, 'resolved', true)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-rose-600 text-white font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        {lang === 'pl' ? 'Usuń komentarz i zamknij' : 'Remove Comment & Resolve'}
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveReport(rep, 'dismissed', false)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        {lang === 'pl' ? 'Odrzuć zgłoszenie' : 'Dismiss'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 bg-[#0D121D] border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              {lang === 'pl' ? 'Zarządzanie postami' : 'Manage Dispatches'} ({posts.length})
            </h2>
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {posts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 bg-[#07090E] border border-slate-800 rounded-lg px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-white truncate">{p.title}</div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {p.authorName} · {p.likesCount} likes · {p.category}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => togglePinPost(p)}
                      className={`p-1.5 rounded border cursor-pointer ${
                        p.pinned
                          ? 'border-amber-500/50 text-amber-300 bg-amber-500/10'
                          : 'border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePost(p.id, p.title)}
                      className="p-1.5 rounded border border-slate-800 text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE FIRESTORE CELESTIAL CATALOG MANAGER */}
      {adminTab === 'catalog' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveObj}
            className="lg:col-span-6 bg-[#0D121D] border border-slate-800 rounded-xl p-5 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-cyan-400" />
                {form.id
                  ? lang === 'pl'
                    ? 'Edytuj obiekt w Firebase'
                    : 'Edit Firestore Object'
                  : lang === 'pl'
                  ? 'Dodaj nowy obiekt do Firebase'
                  : 'Add Live Celestial Object'}
              </h2>
              {form.id && (
                <button
                  type="button"
                  onClick={() => setForm(EMPTY_FORM)}
                  className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Reset
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                placeholder="Name (EN)"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="px-3 py-2 rounded bg-[#07090E] border border-slate-700 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Nazwa (PL)"
                value={form.namePl}
                onChange={(e) => setForm({ ...form, namePl: e.target.value })}
                className="px-3 py-2 rounded bg-[#07090E] border border-slate-700 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ObjectCategory })}
                className="px-3 py-2 rounded bg-[#07090E] border border-slate-700 text-xs text-white"
              >
                {OBJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c][lang]}
                  </option>
                ))}
              </select>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as 'published' | 'draft' })
                }
                className="px-3 py-2 rounded bg-[#07090E] border border-slate-700 text-xs text-white"
              >
                <option value="published">Published (Live)</option>
                <option value="draft">Draft (Admin only)</option>
              </select>
            </div>

            <textarea
              required
              minLength={5}
              rows={2}
              placeholder="Description (EN)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded bg-[#07090E] border border-slate-700 text-xs text-white"
            />
            <textarea
              rows={2}
              placeholder="Opis (PL)"
              value={form.descriptionPl}
              onChange={(e) => setForm({ ...form, descriptionPl: e.target.value })}
              className="w-full px-3 py-2 rounded bg-[#07090E] border border-slate-700 text-xs text-white"
            />

            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Distance"
                value={form.distance}
                onChange={(e) => setForm({ ...form, distance: e.target.value })}
                className="px-2.5 py-1.5 rounded bg-[#07090E] border border-slate-700 text-xs font-mono text-white"
              />
              <input
                type="text"
                placeholder="Diameter"
                value={form.diameter}
                onChange={(e) => setForm({ ...form, diameter: e.target.value })}
                className="px-2.5 py-1.5 rounded bg-[#07090E] border border-slate-700 text-xs font-mono text-white"
              />
              <input
                type="text"
                placeholder="Constellation"
                value={form.constellation}
                onChange={(e) => setForm({ ...form, constellation: e.target.value })}
                className="px-2.5 py-1.5 rounded bg-[#07090E] border border-slate-700 text-xs font-mono text-white"
              />
              <input
                type="text"
                placeholder="Discovery Year"
                value={form.discoveryYear}
                onChange={(e) => setForm({ ...form, discoveryYear: e.target.value })}
                className="px-2.5 py-1.5 rounded bg-[#07090E] border border-slate-700 text-xs font-mono text-white"
              />
              <input
                type="text"
                placeholder="Magnitude"
                value={form.magnitude}
                onChange={(e) => setForm({ ...form, magnitude: e.target.value })}
                className="px-2.5 py-1.5 rounded bg-[#07090E] border border-slate-700 text-xs font-mono text-white"
              />
              <input
                type="text"
                placeholder="Temp / Class"
                value={form.temperature}
                onChange={(e) => setForm({ ...form, temperature: e.target.value })}
                className="px-2.5 py-1.5 rounded bg-[#07090E] border border-slate-700 text-xs font-mono text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Fun fact (EN)"
                value={form.funFact}
                onChange={(e) => setForm({ ...form, funFact: e.target.value })}
                className="px-2.5 py-1.5 rounded bg-[#07090E] border border-slate-700 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Ciekawostka (PL)"
                value={form.funFactPl}
                onChange={(e) => setForm({ ...form, funFactPl: e.target.value })}
                className="px-2.5 py-1.5 rounded bg-[#07090E] border border-slate-700 text-xs text-white"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingObj}
                className="px-4 py-2 rounded-md bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 disabled:opacity-50 cursor-pointer"
              >
                {savingObj
                  ? '…'
                  : form.id
                  ? lang === 'pl'
                    ? 'Zapisz zmiany'
                    : 'Update Object'
                  : lang === 'pl'
                  ? 'Dodaj do bazy na żywo'
                  : 'Publish Live Object'}
              </button>
            </div>
          </form>

          <div className="lg:col-span-6 bg-[#0D121D] border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white">
                {lang === 'pl' ? 'Obiekty w Firestore' : 'Live Firestore Objects'} ({cloudObjects.length})
              </h2>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-cyan-500/40 bg-cyan-500/10 text-cyan-200 text-xs font-mono hover:bg-cyan-500/20 disabled:opacity-50 cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                {seeding
                  ? '…'
                  : lang === 'pl'
                  ? 'Wgraj 6 obiektów flagowych'
                  : 'Sync 6 Featured Objects'}
              </button>
            </div>

            {cloudObjects.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                {lang === 'pl'
                  ? 'Brak własnych obiektów w kolekcji Firestore. Dodaj nowy po lewej lub kliknij przycisk powyżej.'
                  : 'No custom Firestore objects yet. Add one on the left or sync the 6 featured objects.'}
              </p>
            ) : (
              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {cloudObjects.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between gap-3 bg-[#07090E] border border-slate-800 rounded-lg px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">
                        {lang === 'pl' ? o.namePl : o.name}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {o.category} · {o.status.toUpperCase()} · {o.distance || '—'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditObj(o)}
                        className="p-1.5 rounded border border-slate-800 text-slate-400 hover:text-cyan-300 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCelestialObject(o.id, o.name)}
                        className="p-1.5 rounded border border-slate-800 text-slate-400 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: USER ROLES */}
      {adminTab === 'users' && (
        <div className="bg-[#0D121D] border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-base font-bold text-white border-b border-slate-800 pb-3">
            {lang === 'pl' ? 'Lista obserwatorów i uprawnienia RBAC' : 'Observer Roster & RBAC Roles'}
          </h2>
          <div className="space-y-2">
            {publicProfiles.map((u) => (
              <div
                key={u.uid}
                className="flex flex-wrap items-center justify-between gap-3 bg-[#07090E] border border-slate-800 rounded-lg px-4 py-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  {u.photoURL ? (
                    <img
                      src={u.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-slate-700"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-mono text-cyan-300">
                      {u.displayName.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="font-semibold text-white">{u.displayName}</div>
                    <div className="font-mono text-[11px] text-slate-500">
                      Quizzes: {u.quizzesPlayed} · Best: {u.bestScore}% · Observed: {u.observedIds?.length || 0}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    disabled={u.uid === user?.uid}
                    value={u.role}
                    onChange={(e) => updateUserRole(u, e.target.value as UserRole)}
                    className="px-2.5 py-1.5 rounded bg-[#0D121D] border border-slate-700 font-mono text-xs text-slate-200 disabled:opacity-50"
                  >
                    <option value="member">member</option>
                    <option value="researcher">researcher</option>
                    <option value="admin">admin</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: LIVE 14-DAY TELEMETRY CHART & AUDIT LOG */}
      {adminTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#0D121D] border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white">
                {lang === 'pl' ? 'Aktywność 14-dniowa (na żywo)' : '14-Day Live Telemetry'}
              </h2>
              <div className="flex items-center gap-3 text-[11px] font-mono">
                <span className="text-cyan-400">■ Posts</span>
                <span className="text-emerald-400">■ Logs</span>
                <span className="text-amber-400">■ Quizzes</span>
              </div>
            </div>

            <div className="h-56 flex items-end gap-2 pt-4">
              {chartData.map((d) => {
                const total = d.posts + d.obs + d.quizzes;
                const hPct = Math.round((total / maxDayTotal) * 100);
                return (
                  <div key={d.key} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <div className="text-[10px] font-mono text-slate-400">{total || ''}</div>
                    <div
                      className="w-full bg-[#07090E] border border-slate-800 rounded-t overflow-hidden flex flex-col justify-end"
                      style={{ height: '160px' }}
                    >
                      {total > 0 && (
                        <div
                          className="w-full flex flex-col justify-end"
                          style={{ height: `${Math.max(8, hPct)}%` }}
                        >
                          {d.posts > 0 && (
                            <div
                              className="w-full bg-cyan-400"
                              style={{ flex: d.posts }}
                              title={`Posts: ${d.posts}`}
                            />
                          )}
                          {d.obs > 0 && (
                            <div
                              className="w-full bg-emerald-400"
                              style={{ flex: d.obs }}
                              title={`Observations: ${d.obs}`}
                            />
                          )}
                          {d.quizzes > 0 && (
                            <div
                              className="w-full bg-amber-400"
                              style={{ flex: d.quizzes }}
                              title={`Quizzes: ${d.quizzes}`}
                            />
                          )}
                        </div>
                      )}
                    </div>
                    <div className="text-[9px] font-mono text-slate-500 rotate-0">
                      {d.label.slice(3)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#0D121D] border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              {lang === 'pl' ? 'Dziennik audytu (Immutable)' : 'Admin Audit Log'}
            </h2>
            {adminLogs.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 py-8 text-center">No entries yet.</p>
            ) : (
              <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {adminLogs.map((log) => (
                  <div
                    key={log.id}
                    className="bg-[#07090E] border border-slate-800 rounded-lg px-3 py-2 text-xs space-y-0.5"
                  >
                    <div className="flex justify-between font-mono">
                      <span className="text-amber-300">{log.action}</span>
                      <span className="text-slate-500 text-[10px]">
                        {formatTimestamp(log.createdAt, lang)}
                      </span>
                    </div>
                    <div className="text-slate-300 truncate">{log.detail}</div>
                    <div className="text-[10px] font-mono text-slate-500">by {log.actorName}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
