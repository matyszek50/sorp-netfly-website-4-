import React, { useMemo, useState } from 'react';
import {
  Search,
  Bookmark,
  CheckCircle2,
  Telescope,
  X,
  Plus,
  Trash2,
  Eye,
  Lock,
  Globe,
  Sparkles,
  LogIn,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  OBJECT_CATEGORIES,
  EQUIPMENT_TYPES,
  type CelestialObject,
  type EquipmentType,
  type ObjectCategory,
} from '../types';
import { CATEGORY_LABELS, EQUIPMENT_LABELS, t } from '../data/i18n';
import { formatTimestamp } from '../utils/astronomy';

export function CatalogView() {
  const {
    prefs,
    user,
    profile,
    isAdmin,
    login,
    allObjects,
    observations,
    toggleWatchlist,
    toggleObserved,
    createObservation,
    deleteObservation,
  } = useApp();
  const lang = prefs.lang;

  const [subTab, setSubTab] = useState<'catalog' | 'journal'>('catalog');
  const [queryText, setQueryText] = useState('');
  const [selectedCat, setSelectedCat] = useState<'ALL' | ObjectCategory>('ALL');
  const [filterMode, setFilterMode] = useState<'all' | 'watchlist' | 'observed' | 'cloud'>('all');
  const [visibleLimit, setVisibleLimit] = useState(36);

  // Inspection Drawer / Modal
  const [selectedObject, setSelectedObject] = useState<CelestialObject | null>(null);

  // New Observation Modal
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logTargetId, setLogTargetId] = useState('');
  const [logTargetName, setLogTargetName] = useState('');
  const [logTargetCategory, setLogTargetCategory] = useState('Planet');
  const [logDate, setLogDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [logLocation, setLogLocation] = useState('');
  const [logEquipment, setLogEquipment] = useState<EquipmentType>('Naked Eye');
  const [logSeeing, setLogSeeing] = useState(4);
  const [logNotes, setLogNotes] = useState('');
  const [logVisibility, setLogVisibility] = useState<'public' | 'private'>('public');
  const [submittingLog, setSubmittingLog] = useState(false);

  const watchlistSet = useMemo(() => new Set(profile?.watchlist || []), [profile]);
  const observedSet = useMemo(() => new Set(profile?.observedIds || []), [profile]);

  const filteredObjects = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return allObjects.filter((obj) => {
      if (selectedCat !== 'ALL' && obj.category !== selectedCat) return false;
      if (filterMode === 'watchlist' && !watchlistSet.has(obj.id)) return false;
      if (filterMode === 'observed' && !observedSet.has(obj.id)) return false;
      if (filterMode === 'cloud' && obj.source !== 'firestore') return false;
      if (!q) return true;
      return (
        obj.name.toLowerCase().includes(q) ||
        obj.namePl.toLowerCase().includes(q) ||
        obj.description.toLowerCase().includes(q) ||
        obj.descriptionPl.toLowerCase().includes(q) ||
        obj.constellation.toLowerCase().includes(q) ||
        obj.category.toLowerCase().includes(q)
      );
    });
  }, [allObjects, selectedCat, filterMode, queryText, watchlistSet, observedSet]);

  const openLogModalFor = (obj?: CelestialObject) => {
    if (!user) {
      login();
      return;
    }
    if (obj) {
      setLogTargetId(obj.id);
      setLogTargetName(lang === 'pl' ? obj.namePl : obj.name);
      setLogTargetCategory(obj.category);
    } else {
      const first = allObjects[0];
      setLogTargetId(first?.id || 'custom-target');
      setLogTargetName(first ? (lang === 'pl' ? first.namePl : first.name) : '');
      setLogTargetCategory(first?.category || 'Planet');
    }
    setLogModalOpen(true);
  };

  const handleSubmitObservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logTargetName.trim() || !logLocation.trim() || logNotes.trim().length < 2) return;
    setSubmittingLog(true);
    try {
      await createObservation({
        objectId: logTargetId || 'custom-target',
        objectName: logTargetName,
        objectCategory: logTargetCategory,
        observedDate: logDate,
        location: logLocation,
        equipment: logEquipment,
        seeing: logSeeing,
        notes: logNotes,
        visibility: logVisibility,
      });
      setLogNotes('');
      setLogModalOpen(false);
      setSubTab('journal');
    } finally {
      setSubmittingLog(false);
    }
  };

  const selectedObjectLogs = useMemo(() => {
    if (!selectedObject) return [];
    return observations.filter((o) => o.objectId === selectedObject.id);
  }, [selectedObject, observations]);

  return (
    <div className="space-y-6">
      {/* Header & Workspace Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-cyan-400">
            DEEP-SKY CATALOG &amp; TELEMETRY · {allObjects.length} OBJECTS
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            {t(lang, 'catalogTitle')}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('catalog')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
              subTab === 'catalog'
                ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                : 'bg-[#0D121D] border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            {t(lang, 'catalogTabObjects')} ({allObjects.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('journal')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
              subTab === 'journal'
                ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                : 'bg-[#0D121D] border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            {t(lang, 'catalogTabLogs')} ({observations.length})
          </button>
          <button
            type="button"
            onClick={() => openLogModalFor()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {t(lang, 'logObservation')}
          </button>
        </div>
      </div>

      {/* SUBTAB 1: OBJECT DATABASE */}
      {subTab === 'catalog' && (
        <div className="space-y-5">
          {/* Search & Quick Filters */}
          <div className="bg-[#0D121D] border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={queryText}
                  onChange={(e) => {
                    setQueryText(e.target.value);
                    setVisibleLimit(36);
                  }}
                  placeholder={t(lang, 'catalogSearchPlaceholder')}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#07090E] border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', t(lang, 'allCategories')],
                    ['watchlist', `${t(lang, 'onlyWatchlist')} (${profile?.watchlist.length || 0})`],
                    ['observed', `${t(lang, 'onlyObserved')} (${profile?.observedIds.length || 0})`],
                    ['cloud', t(lang, 'onlyCloud')],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setFilterMode(mode)}
                    className={`px-3 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                      filterMode === mode
                        ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                        : 'bg-[#07090E] border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Bar */}
            <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => {
                  setSelectedCat('ALL');
                  setVisibleLimit(36);
                }}
                className={`px-2.5 py-1.5 rounded text-xs font-mono transition-colors cursor-pointer ${
                  selectedCat === 'ALL'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'bg-[#07090E] text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {t(lang, 'allCategories')}
              </button>
              {OBJECT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCat(cat);
                    setVisibleLimit(36);
                  }}
                  className={`px-2.5 py-1.5 rounded text-xs font-mono transition-colors cursor-pointer ${
                    selectedCat === cat
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'bg-[#07090E] text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {CATEGORY_LABELS[cat][lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Count Summary */}
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span>
              {lang === 'pl' ? 'Wyświetlane wyniki' : 'Showing'}:{' '}
              <strong className="text-white">
                {Math.min(visibleLimit, filteredObjects.length)}
              </strong>{' '}
              / {filteredObjects.length}
            </span>
            {(queryText || selectedCat !== 'ALL' || filterMode !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setQueryText('');
                  setSelectedCat('ALL');
                  setFilterMode('all');
                }}
                className="text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                {lang === 'pl' ? 'Resetuj filtry' : 'Reset filters'}
              </button>
            )}
          </div>

          {/* Objects Grid */}
          {filteredObjects.length === 0 ? (
            <div className="bg-[#0D121D] border border-slate-800 rounded-xl p-10 text-center text-sm text-slate-400">
              {lang === 'pl'
                ? 'Nie znaleziono obiektów spełniających kryteria.'
                : 'No celestial objects match your current filters.'}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredObjects.slice(0, visibleLimit).map((obj) => {
                  const isSaved = watchlistSet.has(obj.id);
                  const isObs = observedSet.has(obj.id);
                  const title = lang === 'pl' ? obj.namePl : obj.name;
                  const desc = lang === 'pl' ? obj.descriptionPl : obj.description;
                  return (
                    <article
                      key={obj.id}
                      className="bg-[#0D121D] border border-slate-800 hover:border-cyan-500/40 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider">
                          <span className="text-cyan-400 truncate">
                            {CATEGORY_LABELS[obj.category]?.[lang] || obj.category}
                            {obj.constellation && obj.constellation !== '—'
                              ? ` · ${obj.constellation}`
                              : ''}
                          </span>
                          {obj.source === 'firestore' && (
                            <span className="text-emerald-400 shrink-0">● LIVE DB</span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedObject(obj)}
                          className="text-left block w-full group cursor-pointer"
                        >
                          <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                            {title}
                          </h3>
                        </button>

                        <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">
                          {desc}
                        </p>

                        {(obj.distance !== 'Cataloged' || obj.diameter !== '—') && (
                          <div className="pt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-mono text-slate-500">
                            {obj.distance && obj.distance !== 'Cataloged' && (
                              <span>DIST: {obj.distance}</span>
                            )}
                            {obj.diameter && obj.diameter !== '—' && (
                              <span>SIZE: {obj.diameter}</span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleWatchlist(obj.id)}
                            title={t(lang, 'addToWatchlist')}
                            className={`p-1.5 rounded border text-xs transition-colors cursor-pointer ${
                              isSaved
                                ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                                : 'bg-[#07090E] border-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleObserved(obj.id)}
                            title={t(lang, 'markObserved')}
                            className={`p-1.5 rounded border text-xs transition-colors cursor-pointer ${
                              isObs
                                ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                                : 'bg-[#07090E] border-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedObject(obj)}
                          className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:text-cyan-300 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {lang === 'pl' ? 'Telemetria' : 'Inspect'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {visibleLimit < filteredObjects.length && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((v) => v + 36)}
                    className="px-5 py-2.5 rounded-md border border-slate-700 bg-[#0D121D] text-sm font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300 transition-colors cursor-pointer"
                  >
                    {lang === 'pl'
                      ? `Pokaż więcej (${filteredObjects.length - visibleLimit} pozostało)`
                      : `Load more (${filteredObjects.length - visibleLimit} remaining)`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* SUBTAB 2: REAL-TIME SKY OBSERVATION JOURNAL */}
      {subTab === 'journal' && (
        <div className="space-y-4">
          {!user && (
            <div className="bg-[#0D121D] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-slate-300">
                {lang === 'pl'
                  ? 'Zaloguj się kontem Google, aby dodawać własne obserwacje nieba i budować dziennik.'
                  : 'Sign in with Google to record your own telescope or naked-eye sightings.'}
              </div>
              <button
                type="button"
                onClick={login}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-cyan-500 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                {t(lang, 'signIn')}
              </button>
            </div>
          )}

          {observations.length === 0 ? (
            <div className="bg-[#0D121D] border border-slate-800 rounded-xl p-12 text-center space-y-3">
              <Telescope className="w-8 h-8 text-cyan-400 mx-auto" />
              <div className="text-base font-semibold text-white">
                {lang === 'pl'
                  ? 'Dziennik obserwacji czeka na pierwszy wpis'
                  : 'The sky observation journal is ready for first light'}
              </div>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                {lang === 'pl'
                  ? 'Zapisz dowolny obiekt obserwowany gołym okiem, przez lornetkę lub teleskop — wpis pojawi się na żywo w Firebase.'
                  : 'Log any planet, nebula, or satellite you observed — entries sync instantly via Firestore.'}
              </p>
              <button
                type="button"
                onClick={() => openLogModalFor()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-cyan-500 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {t(lang, 'logObservation')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {observations.map((obs) => {
                const canDelete = user && (obs.authorId === user.uid || isAdmin);
                return (
                  <article
                    key={obs.id}
                    className="bg-[#0D121D] border border-slate-800 rounded-xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-cyan-400">
                          <span>{obs.objectCategory}</span>
                          <span className="text-slate-600">·</span>
                          <span>{obs.observedDate}</span>
                          <span className="text-slate-600">·</span>
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            {obs.visibility === 'private' ? (
                              <>
                                <Lock className="w-3 h-3" /> PRIVATE
                              </>
                            ) : (
                              <>
                                <Globe className="w-3 h-3" /> PUBLIC
                              </>
                            )}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white mt-0.5">{obs.objectName}</h3>
                      </div>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => deleteObservation(obs.id)}
                          title="Delete"
                          className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs font-mono bg-[#07090E] border border-slate-800/80 rounded-lg p-2.5">
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase">
                          {lang === 'pl' ? 'Lokalizacja' : 'Site'}
                        </div>
                        <div className="text-slate-200 truncate">{obs.location}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase">
                          {lang === 'pl' ? 'Sprzęt' : 'Optics'}
                        </div>
                        <div className="text-slate-200 truncate">
                          {EQUIPMENT_LABELS[obs.equipment]?.[lang] || obs.equipment}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase">Seeing</div>
                        <div className="text-cyan-300 font-semibold">{obs.seeing} / 5</div>
                      </div>
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {obs.notes}
                    </p>

                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                      <div className="flex items-center gap-2">
                        {obs.authorPhoto ? (
                          <img
                            src={obs.authorPhoto}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 rounded-full object-cover"
                          />
                        ) : null}
                        <span>{obs.authorName}</span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-500">
                        {formatTimestamp(obs.createdAt, lang)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TELEMETRY DETAIL MODAL */}
      {selectedObject && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedObject(null)}
        >
          <div
            className="bg-[#0D121D] border border-slate-700 rounded-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">
                  {CATEGORY_LABELS[selectedObject.category]?.[lang] || selectedObject.category}
                  {selectedObject.source === 'firestore' ? ' · LIVE FIRESTORE RECORD' : ''}
                </div>
                <h2 className="text-2xl font-bold text-white mt-1">
                  {lang === 'pl' ? selectedObject.namePl : selectedObject.name}
                </h2>
                {selectedObject.name !== selectedObject.namePl && (
                  <div className="text-xs font-mono text-slate-400 mt-0.5">
                    {lang === 'pl' ? selectedObject.name : selectedObject.namePl}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedObject(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-md border border-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-200 leading-relaxed">
              {lang === 'pl' ? selectedObject.descriptionPl : selectedObject.description}
            </p>

            {/* Telemetry Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                [lang === 'pl' ? 'Odległość' : 'Distance', selectedObject.distance],
                [lang === 'pl' ? 'Rozmiar / Średnica' : 'Diameter / Span', selectedObject.diameter],
                [lang === 'pl' ? 'Gwiazdozbiór / Orbita' : 'Constellation / Orbit', selectedObject.constellation],
                [lang === 'pl' ? 'Odkrycie / Start' : 'Discovery / Launch', selectedObject.discoveryYear],
                [lang === 'pl' ? 'Jasność (mag)' : 'Magnitude', selectedObject.magnitude],
                [lang === 'pl' ? 'Temperatura / Typ' : 'Temp / Class', selectedObject.temperature],
              ].map(([label, val]) => (
                <div key={label} className="bg-[#07090E] border border-slate-800 rounded-lg p-3">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                    {label}
                  </div>
                  <div className="text-sm font-mono font-semibold text-slate-100 mt-0.5">
                    {val || '—'}
                  </div>
                </div>
              ))}
            </div>

            {(selectedObject.funFact || selectedObject.funFactPl) && (
              <div className="bg-cyan-500/5 border border-cyan-500/25 rounded-lg p-4 text-sm text-cyan-100 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{lang === 'pl' ? selectedObject.funFactPl || selectedObject.funFact : selectedObject.funFact}</span>
              </div>
            )}

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => toggleWatchlist(selectedObject.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                  watchlistSet.has(selectedObject.id)
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                    : 'bg-[#07090E] border-slate-700 text-slate-200 hover:border-slate-600'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {watchlistSet.has(selectedObject.id)
                  ? t(lang, 'inWatchlist')
                  : t(lang, 'addToWatchlist')}
              </button>

              <button
                type="button"
                onClick={() => toggleObserved(selectedObject.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                  observedSet.has(selectedObject.id)
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                    : 'bg-[#07090E] border-slate-700 text-slate-200 hover:border-slate-600'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {observedSet.has(selectedObject.id)
                  ? t(lang, 'observedBadge')
                  : t(lang, 'markObserved')}
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = selectedObject;
                  setSelectedObject(null);
                  openLogModalFor(target);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 transition-colors cursor-pointer"
              >
                <Telescope className="w-3.5 h-3.5" />
                {t(lang, 'logObservation')}
              </button>
            </div>

            {/* Community Observations for this Object */}
            {selectedObjectLogs.length > 0 && (
              <div className="pt-4 border-t border-slate-800 space-y-2.5">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  {lang === 'pl' ? 'Obserwacje społeczności' : 'Community Sightings'} ({selectedObjectLogs.length})
                </div>
                {selectedObjectLogs.slice(0, 4).map((l) => (
                  <div
                    key={l.id}
                    className="bg-[#07090E] border border-slate-800 rounded-lg p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-mono text-slate-400">
                      <span>{l.authorName} · {l.location}</span>
                      <span>Seeing {l.seeing}/5 · {l.observedDate}</span>
                    </div>
                    <p className="text-slate-200">{l.notes}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* NEW OBSERVATION MODAL */}
      {logModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLogModalOpen(false)}
        >
          <form
            onSubmit={handleSubmitObservation}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0D121D] border border-slate-700 rounded-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-white">{t(lang, 'logObservation')}</h2>
              <button
                type="button"
                onClick={() => setLogModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-mono uppercase text-slate-400 block mb-1">
                  {lang === 'pl' ? 'Obiekt z bazy lub własny' : 'Target Object'}
                </label>
                <select
                  value={logTargetId}
                  onChange={(e) => {
                    const found = allObjects.find((o) => o.id === e.target.value);
                    if (found) {
                      setLogTargetId(found.id);
                      setLogTargetName(lang === 'pl' ? found.namePl : found.name);
                      setLogTargetCategory(found.category);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-md bg-[#07090E] border border-slate-700 text-sm text-white"
                >
                  {allObjects.map((o) => (
                    <option key={o.id} value={o.id}>
                      {lang === 'pl' ? o.namePl : o.name} ({CATEGORY_LABELS[o.category]?.[lang] || o.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono uppercase text-slate-400 block mb-1">
                    {lang === 'pl' ? 'Data obserwacji' : 'Observed Date'}
                  </label>
                  <input
                    type="date"
                    required
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-[#07090E] border border-slate-700 text-sm font-mono text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-mono uppercase text-slate-400 block mb-1">
                    {lang === 'pl' ? 'Miejsce / Miasto' : 'Observing Site'}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    placeholder={lang === 'pl' ? 'np. Bieszczady, Bortle 2' : 'e.g. Atacama / Backyard'}
                    value={logLocation}
                    onChange={(e) => setLogLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-[#07090E] border border-slate-700 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono uppercase text-slate-400 block mb-1">
                    {lang === 'pl' ? 'Sprzęt' : 'Equipment'}
                  </label>
                  <select
                    value={logEquipment}
                    onChange={(e) => setLogEquipment(e.target.value as EquipmentType)}
                    className="w-full px-3 py-2 rounded-md bg-[#07090E] border border-slate-700 text-sm text-white"
                  >
                    {EQUIPMENT_TYPES.map((eq) => (
                      <option key={eq} value={eq}>
                        {EQUIPMENT_LABELS[eq][lang]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-mono uppercase text-slate-400 block mb-1">
                    Seeing (1–5)
                  </label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setLogSeeing(n)}
                        className={`flex-1 py-2 rounded-md border font-mono text-xs font-semibold cursor-pointer ${
                          logSeeing === n
                            ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                            : 'bg-[#07090E] border-slate-800 text-slate-400'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-mono uppercase text-slate-400 block mb-1">
                  {lang === 'pl' ? 'Notatki obserwacyjne' : 'Observation Notes'}
                </label>
                <textarea
                  required
                  minLength={2}
                  maxLength={1500}
                  rows={4}
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  placeholder={
                    lang === 'pl'
                      ? 'Opisz warunki, widoczne detale, użyte okulary lub filtry…'
                      : 'Describe sky conditions, eyepiece, visual details…'
                  }
                  className="w-full px-3 py-2 rounded-md bg-[#07090E] border border-slate-700 text-sm text-white"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="text-xs font-mono uppercase text-slate-400">
                  {lang === 'pl' ? 'Widoczność' : 'Visibility'}
                </label>
                <div className="flex gap-2">
                  {(['public', 'private'] as const).map((vis) => (
                    <button
                      key={vis}
                      type="button"
                      onClick={() => setLogVisibility(vis)}
                      className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                        logVisibility === vis
                          ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                          : 'bg-[#07090E] border-slate-800 text-slate-400'
                      }`}
                    >
                      {vis === 'public'
                        ? lang === 'pl'
                          ? 'Publiczny'
                          : 'Public'
                        : lang === 'pl'
                        ? 'Prywatny'
                        : 'Private'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setLogModalOpen(false)}
                className="px-4 py-2 rounded-md border border-slate-700 text-xs text-slate-300 cursor-pointer"
              >
                {lang === 'pl' ? 'Anuluj' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={submittingLog}
                className="px-4 py-2 rounded-md bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 disabled:opacity-50 cursor-pointer"
              >
                {submittingLog
                  ? lang === 'pl'
                    ? 'Zapisywanie…'
                    : 'Saving…'
                  : lang === 'pl'
                  ? 'Zapisz w Firebase'
                  : 'Save to Firestore'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
