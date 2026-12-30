import { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GLOSSARY_ITEMS, type GlossaryEntry } from '../data/glossary';
import { t } from '../data/i18n';

export function GlossaryView() {
  const { prefs } = useApp();
  const lang = prefs.lang;
  const [queryText, setQueryText] = useState('');
  const [domain, setDomain] = useState<'all' | GlossaryEntry['domain']>('all');

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return GLOSSARY_ITEMS.filter((item) => {
      if (domain !== 'all' && item.domain !== domain) return false;
      if (!q) return true;
      return (
        item.termEn.toLowerCase().includes(q) ||
        item.termPl.toLowerCase().includes(q) ||
        item.defEn.toLowerCase().includes(q) ||
        item.defPl.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      const ta = lang === 'pl' ? a.termPl : a.termEn;
      const tb = lang === 'pl' ? b.termPl : b.termEn;
      return ta.localeCompare(tb, lang);
    });
  }, [queryText, domain, lang]);

  const domains: { id: 'all' | GlossaryEntry['domain']; labelPl: string; labelEn: string }[] = [
    { id: 'all', labelPl: 'Wszystkie', labelEn: 'All' },
    { id: 'fundamentals', labelPl: 'Podstawy', labelEn: 'Fundamentals' },
    { id: 'deep-space', labelPl: 'Głęboki kosmos', labelEn: 'Deep Space' },
    { id: 'observing', labelPl: 'Obserwacje', labelEn: 'Observing' },
    { id: 'missions', labelPl: 'Misje i orbity', labelEn: 'Missions' },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-cyan-400 flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          REFERENCE LEXICON · {GLOSSARY_ITEMS.length} TERMS
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
          {t(lang, 'glossaryTitle')}
        </h1>
      </div>

      <div className="bg-[#0D121D] border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={t(lang, 'glossarySearch')}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#07090E] border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {domains.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDomain(d.id)}
              className={`px-3 py-2 rounded-md text-xs font-mono border transition-colors cursor-pointer ${
                domain === d.id
                  ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                  : 'bg-[#07090E] border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {lang === 'pl' ? d.labelPl : d.labelEn}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="bg-[#0D121D] border border-slate-800 rounded-xl p-5 space-y-2"
          >
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-cyan-400">
              <span>{item.domain}</span>
              <span className="text-slate-500">
                {lang === 'pl' ? item.termEn : item.termPl}
              </span>
            </div>
            <h3 className="text-base font-bold text-white">
              {lang === 'pl' ? item.termPl : item.termEn}
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              {lang === 'pl' ? item.defPl : item.defEn}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
