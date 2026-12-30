import { useState } from 'react';
import {
  Menu,
  X,
  LogIn,
  LogOut,
  Shield,
  User as UserIcon,
  Globe,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SORP_LOGO_DATA_URI } from '../data/assets';
import { t } from '../data/i18n';
import type { ActiveTab } from '../types';

export function Navbar() {
  const {
    activeTab,
    setActiveTab,
    prefs,
    updatePreferences,
    user,
    profile,
    isAdmin,
    signingIn,
    login,
    logout,
    reports,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const openReportsCount = reports.filter((r) => r.status === 'open').length;

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'home', label: t(prefs.lang, 'navHome') },
    { id: 'explore', label: t(prefs.lang, 'navExplore') },
    { id: 'catalog', label: t(prefs.lang, 'navCatalog') },
    { id: 'posts', label: t(prefs.lang, 'navPosts') },
    { id: 'glossary', label: t(prefs.lang, 'navGlossary') },
  ];

  const handleNav = (id: ActiveTab) => {
    setActiveTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: prefs.reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#07090E]/92 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-3 shrink-0 group cursor-pointer focus:outline-none"
        >
          <img
            src={SORP_LOGO_DATA_URI}
            alt="SORP Logo"
            className="w-8 h-8 rounded-full object-cover border border-slate-700 group-hover:border-cyan-400 transition-colors"
          />
          <span className="text-base font-extrabold tracking-[0.18em] text-slate-100 uppercase">
            SORP
          </span>
        </button>

        {/* Zone 2: Single-Line Navigation */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'text-cyan-300 bg-cyan-500/10 border border-cyan-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language + Primary Account Action */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => updatePreferences({ lang: prefs.lang === 'pl' ? 'en' : 'pl' })}
            title="Switch language / Zmień język"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono uppercase tracking-wider text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 rounded-md transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            {prefs.lang}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleNav('admin')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-md border transition-colors cursor-pointer ${
                    activeTab === 'admin'
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      : 'border-slate-800 text-amber-300 hover:border-amber-500/40 hover:bg-amber-500/10'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  {t(prefs.lang, 'navAdmin')}
                  {openReportsCount > 0 && (
                    <span className="font-bold text-rose-400">({openReportsCount})</span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => handleNav('profile')}
                className={`inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-md border text-sm transition-colors cursor-pointer ${
                  activeTab === 'profile'
                    ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200'
                    : 'border-slate-800 bg-[#0D121D] text-slate-200 hover:border-slate-700'
                }`}
              >
                {profile?.photoURL || user.photoURL ? (
                  <img
                    src={profile?.photoURL || user.photoURL || ''}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <UserIcon className="w-4 h-4 text-cyan-400 ml-1" />
                )}
                <span className="max-w-[120px] truncate font-medium">
                  {profile?.displayName || user.displayName || 'Observer'}
                </span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={signingIn}
              onClick={login}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-md bg-cyan-500 text-slate-950 hover:bg-cyan-400 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              {signingIn ? t(prefs.lang, 'signingIn') : t(prefs.lang, 'signIn')}
            </button>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => updatePreferences({ lang: prefs.lang === 'pl' ? 'en' : 'pl' })}
            className="px-2 py-1.5 text-xs font-mono uppercase text-slate-300 border border-slate-800 rounded-md"
          >
            {prefs.lang}
          </button>
          <button
            type="button"
            aria-label="Menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="p-2 text-slate-200 border border-slate-800 rounded-md hover:bg-slate-800/70"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0A0E17] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium ${
                activeTab === item.id
                  ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="pt-2 mt-2 border-t border-slate-800 space-y-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('profile')}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-md text-sm text-slate-200 hover:bg-slate-800/60"
                >
                  <UserIcon className="w-4 h-4 text-cyan-400" />
                  {t(prefs.lang, 'navProfile')} — {profile?.displayName || user.displayName}
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleNav('admin')}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-md text-sm text-amber-300 hover:bg-amber-500/10"
                  >
                    <Shield className="w-4 h-4" />
                    {t(prefs.lang, 'navAdmin')}
                    {openReportsCount > 0 ? ` (${openReportsCount})` : ''}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-md text-sm text-rose-400 hover:bg-rose-500/10"
                >
                  <LogOut className="w-4 h-4" />
                  {t(prefs.lang, 'signOut')}
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={() => {
                  setMobileOpen(false);
                  login();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-cyan-500 text-slate-950 font-semibold text-sm"
              >
                <LogIn className="w-4 h-4" />
                {t(prefs.lang, 'signIn')}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
