import { Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { FiChevronDown, FiSearch, FiMenu, FiX } from 'react-icons/fi';
import { useLanguage } from '../context/LanguageContext';

const API = window.location.hostname === 'localhost' ? 'http://localhost:3000' : 'https://backend-three-beta-90.vercel.app';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchActive, setSearchActive] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const [companyName, setCompanyName] = useState('Raya Konstruksi Jaya');
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const { lang, setLang, t } = useLanguage();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    fetch(`${API}/api/data`)
      .then(res => res.json())
      .then(data => {
        if (data?.settings?.companyName?.trim()) {
          setCompanyName(data.settings.companyName.trim());
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (id: string, category?: string) => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);

    if (category !== undefined) {
      window.dispatchEvent(new CustomEvent('project-filter', { detail: category }));
    }

    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchVal.trim();
    if (!query) {
      setSearchActive(false);
      return;
    }

    const target = query.toLowerCase();
    if (target.includes('layanan') || target.includes('service') || target.includes('desain') || target.includes('bangun')) {
      handleNavClick('services');
    } else if (target.includes('tentang') || target.includes('about') || target.includes('profil')) {
      handleNavClick('about');
    } else if (target.includes('unggul') || target.includes('why') || target.includes('keunggulan')) {
      handleNavClick('why-us');
    } else if (target.includes('klien') || target.includes('client') || target.includes('review') || target.includes('testimoni') || target.includes('ulasan')) {
      handleNavClick('clients');
    } else if (target.includes('kontak') || target.includes('wa') || target.includes('contact') || target.includes('telepon') || target.includes('email')) {
      handleNavClick('contact');
    } else {
      window.dispatchEvent(new CustomEvent('site-search', { detail: query }));
      handleNavClick('projects');
    }

    setSearchActive(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      {/* Subtle 2px corporate hairline */}
      <div className="h-[2px] w-full bg-blue-600" />

      <nav
        ref={navRef}
        className={`w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-[#0B1120]/90 backdrop-blur-md shadow-lg shadow-slate-950/20'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-stretch justify-between h-16 sm:h-[72px] px-4 sm:px-6 lg:px-8">
          {/* Left: Architectural Blue Brand Block */}
          <Link
            to="/"
            className="flex items-center gap-3 bg-blue-700 hover:bg-blue-600 px-4 sm:px-6 transition-colors self-stretch select-none"
          >
            <div className="h-9 sm:h-10 w-auto flex items-center justify-center flex-shrink-0">
              <img
                src="/Profil.png"
                alt="Raya Konstruksi Jaya Logo"
                className="h-full w-auto max-w-[110px] object-contain"
              />
            </div>
            <span className="hidden sm:inline font-display text-sm sm:text-base lg:text-[17px] font-bold text-white tracking-wide uppercase leading-none">
              {companyName}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-7 text-[13px] font-medium text-slate-200 tracking-wide">
            {/* About Dropdown */}
            <div
              className="relative py-2"
              onMouseEnter={() => setActiveDropdown('about')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                type="button"
                onClick={() => handleNavClick('about')}
                className={`flex items-center gap-1 transition-colors cursor-pointer ${
                  activeDropdown === 'about' ? 'text-white' : 'hover:text-white'
                }`}
              >
                <span>{t('nav.about')}</span>
                <FiChevronDown
                  size={13}
                  className={`transition-transform duration-200 ${activeDropdown === 'about' ? 'rotate-180 text-blue-400' : 'text-slate-400'}`}
                />
              </button>

              {activeDropdown === 'about' && (
                <div className="absolute top-full left-0 pt-2.5 w-52 z-50">
                  <div className="bg-[#0F172A] border border-white/10 rounded-lg shadow-2xl py-1.5 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => handleNavClick('about')}
                      className="w-full text-left px-4 py-2.5 text-xs text-slate-200 hover:text-white hover:bg-white/5 transition-colors block cursor-pointer"
                    >
                      {t('nav.about.profile')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('why-us')}
                      className="w-full text-left px-4 py-2.5 text-xs text-slate-200 hover:text-white hover:bg-white/5 transition-colors block cursor-pointer border-t border-white/5"
                    >
                      {t('nav.about.whyUs')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('clients')}
                      className="w-full text-left px-4 py-2.5 text-xs text-slate-200 hover:text-white hover:bg-white/5 transition-colors block cursor-pointer border-t border-white/5"
                    >
                      {t('nav.about.clients')}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Services Dropdown */}
            <div
              className="relative py-2"
              onMouseEnter={() => setActiveDropdown('services')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                type="button"
                onClick={() => handleNavClick('services')}
                className={`flex items-center gap-1 transition-colors cursor-pointer ${
                  activeDropdown === 'services' ? 'text-white' : 'hover:text-white'
                }`}
              >
                <span>{t('nav.services')}</span>
                <FiChevronDown
                  size={13}
                  className={`transition-transform duration-200 ${activeDropdown === 'services' ? 'rotate-180 text-blue-400' : 'text-slate-400'}`}
                />
              </button>

              {activeDropdown === 'services' && (
                <div className="absolute top-full left-0 pt-2.5 w-56 z-50">
                  <div className="bg-[#0F172A] border border-white/10 rounded-lg shadow-2xl py-1.5 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => handleNavClick('services')}
                      className="w-full text-left px-4 py-2.5 text-xs text-slate-200 hover:text-white hover:bg-white/5 transition-colors block cursor-pointer"
                    >
                      {t('nav.services.residential')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('services')}
                      className="w-full text-left px-4 py-2.5 text-xs text-slate-200 hover:text-white hover:bg-white/5 transition-colors block cursor-pointer border-t border-white/5"
                    >
                      {t('nav.services.commercial')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('services')}
                      className="w-full text-left px-4 py-2.5 text-xs text-slate-200 hover:text-white hover:bg-white/5 transition-colors block cursor-pointer border-t border-white/5"
                    >
                      {t('nav.services.infrastructure')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('services')}
                      className="w-full text-left px-4 py-2.5 text-xs text-slate-200 hover:text-white hover:bg-white/5 transition-colors block cursor-pointer border-t border-white/5"
                    >
                      {t('nav.services.fabrication')}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Projects Dropdown */}
            <div
              className="relative py-2"
              onMouseEnter={() => setActiveDropdown('projects')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                type="button"
                onClick={() => handleNavClick('projects')}
                className={`flex items-center gap-1 transition-colors cursor-pointer ${
                  activeDropdown === 'projects' ? 'text-white' : 'hover:text-white'
                }`}
              >
                <span>{t('nav.projects')}</span>
                <FiChevronDown
                  size={13}
                  className={`transition-transform duration-200 ${activeDropdown === 'projects' ? 'rotate-180 text-blue-400' : 'text-slate-400'}`}
                />
              </button>

              {activeDropdown === 'projects' && (
                <div className="absolute top-full left-0 pt-2.5 w-52 z-50">
                  <div className="bg-[#0F172A] border border-white/10 rounded-lg shadow-2xl py-1.5 overflow-hidden">
                    {[
                      { cat: 'All', label: t('nav.projects.all') },
                      { cat: 'Residential', label: t('nav.projects.residential') },
                      { cat: 'Commercial', label: t('nav.projects.commercial') },
                      { cat: 'Industrial', label: t('nav.projects.industrial') },
                      { cat: 'Infrastructure', label: t('nav.projects.infrastructure') }
                    ].map((item, i) => (
                      <button
                        key={item.cat}
                        type="button"
                        onClick={() => handleNavClick('projects', item.cat)}
                        className={`w-full text-left px-4 py-2.5 text-xs text-slate-200 hover:text-white hover:bg-white/5 transition-colors block cursor-pointer ${
                          i > 0 ? 'border-t border-white/5' : ''
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Strengths Link */}
            <button
              type="button"
              onClick={() => handleNavClick('why-us')}
              className="hover:text-white transition-colors py-2 cursor-pointer"
            >
              {t('nav.whyUs')}
            </button>

            <div className="h-4 w-[1px] bg-white/15" />

            {/* Clean Typographic Language Toggle (ID | EN) */}
            <div className="inline-flex items-center rounded-md border border-white/15 bg-white/5 p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setLang('ID')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  lang === 'ID' ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang('EN')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  lang === 'EN' ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            {/* Search */}
            {searchActive ? (
              <form onSubmit={handleSearchSubmit} className="flex items-center bg-slate-900/95 border border-white/20 rounded-md px-2.5 py-1">
                <input
                  type="text"
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  placeholder={t('nav.searchPlaceholder')}
                  autoFocus
                  className="bg-transparent text-white text-xs w-32 focus:outline-none placeholder-slate-400"
                />
                <button type="submit" aria-label="Cari" className="text-blue-400 hover:text-white p-1 cursor-pointer">
                  <FiSearch size={14} />
                </button>
                <button type="button" onClick={() => setSearchActive(false)} aria-label="Tutup" className="text-slate-400 hover:text-white p-1 cursor-pointer">
                  <FiX size={14} />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchActive(true)}
                className="text-slate-300 hover:text-white transition-colors p-1.5 cursor-pointer"
                aria-label="Cari"
                title="Cari Proyek"
              >
                <FiSearch size={17} />
              </button>
            )}

            {/* Primary Contact CTA */}
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold tracking-wide transition-colors cursor-pointer"
            >
              {t('nav.contact')}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="inline-flex items-center rounded-md border border-white/15 bg-white/5 p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setLang('ID')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  lang === 'ID' ? 'bg-white text-slate-950' : 'text-slate-300'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang('EN')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  lang === 'EN' ? 'bg-white text-slate-950' : 'text-slate-300'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-white hover:text-blue-400 transition-colors p-2 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0B1120] border-t border-white/10 px-5 py-5 space-y-4 text-sm font-medium text-white shadow-2xl">
            <div className="divide-y divide-white/5">
              <button
                type="button"
                onClick={() => handleNavClick('about')}
                className="w-full text-left py-3 hover:text-blue-400 transition-colors cursor-pointer block"
              >
                {t('nav.about')}
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('services')}
                className="w-full text-left py-3 hover:text-blue-400 transition-colors cursor-pointer block"
              >
                {t('nav.services')}
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('projects')}
                className="w-full text-left py-3 hover:text-blue-400 transition-colors cursor-pointer block"
              >
                {t('nav.projects')}
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('why-us')}
                className="w-full text-left py-3 hover:text-blue-400 transition-colors cursor-pointer block"
              >
                {t('nav.whyUs')}
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('clients')}
                className="w-full text-left py-3 hover:text-blue-400 transition-colors cursor-pointer block"
              >
                {t('nav.about.clients')}
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="block w-full py-3 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-semibold text-center text-sm transition-colors cursor-pointer"
            >
              {t('nav.contact')}
            </button>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
