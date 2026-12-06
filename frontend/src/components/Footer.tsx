import { useState, useEffect } from 'react';
import { FiMapPin, FiPhone, FiMail, FiClock, FiArrowUpRight } from 'react-icons/fi';
import { FaInstagram, FaTiktok } from 'react-icons/fa';
import { useLanguage } from '../context/LanguageContext';

const API = window.location.hostname === 'localhost' ? 'http://localhost:3000' : 'https://backend-three-beta-90.vercel.app';

const Footer = () => {
  const { t, lang, resolveDynamicText } = useLanguage();
  const [settings, setSettings] = useState<any>({});

  useEffect(() => {
    fetch(`${API}/api/data`)
      .then(res => res.json())
      .then(data => {
        if (data && data.settings) {
          setSettings(data.settings);
        }
      })
      .catch(err => console.error('Failed to load footer settings:', err));
  }, []);

  const getInstagramUrl = () => {
    if (!settings.instagram) return 'https://instagram.com/rayakonstruksi';
    if (settings.instagram.startsWith('http')) return settings.instagram;
    const cleanHandle = settings.instagram.replace(/^@/, '');
    return `https://instagram.com/${cleanHandle}`;
  };

  const getTiktokUrl = () => {
    if (!settings.tiktok) return 'https://www.tiktok.com/@rayakonstruksijaya';
    if (settings.tiktok.startsWith('http')) return settings.tiktok;
    const cleanHandle = settings.tiktok.replace(/^@/, '');
    return `https://www.tiktok.com/@${cleanHandle}`;
  };

  return (
    <footer className="bg-[#070C18] text-white pt-16 pb-10 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Brand */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-auto flex items-center justify-center flex-shrink-0">
                <img
                  src="/Profil.png"
                  alt="Raya Konstruksi Jaya Logo"
                  className="h-full w-auto max-w-[110px] object-contain"
                />
              </div>
              <div>
                <h3 className="font-display text-base font-bold tracking-wide uppercase leading-none">
                  {settings.companyName || 'Raya Konstruksi Jaya'}
                </h3>
                <span className="block text-[11px] text-blue-400 font-medium tracking-wider uppercase mt-1">
                  {resolveDynamicText(settings.brandTagline, 'footer.brandTagline')}
                </span>
              </div>
            </div>

            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              {t('footer.companyDesc')}
            </p>

            <div className="flex items-center gap-2">
              <a
                href={`https://wa.me/${(settings.whatsappNumber || '6281234567890').replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Resmi"
                className="h-9 w-9 rounded-md bg-white/5 border border-white/10 hover:border-emerald-500/60 hover:text-emerald-400 text-slate-300 flex items-center justify-center transition-colors"
                title="WhatsApp"
              >
                <FiPhone size={15} />
              </a>
              <a
                href={getInstagramUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Resmi"
                className="h-9 w-9 rounded-md bg-white/5 border border-white/10 hover:border-pink-400/60 hover:text-pink-400 text-slate-300 flex items-center justify-center transition-colors"
                title="Instagram"
              >
                <FaInstagram size={15} />
              </a>
              <a
                href={getTiktokUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok Resmi"
                className="h-9 w-9 rounded-md bg-white/5 border border-white/10 hover:border-white/40 hover:text-white text-slate-300 flex items-center justify-center transition-colors"
                title="TikTok"
              >
                <FaTiktok size={14} />
              </a>
              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('open-email-modal', {
                    detail: {
                      subject: `Konsultasi Proyek - ${settings.companyName || 'Raya Konstruksi Jaya'}`,
                      body: `Halo Tim ${settings.companyName || 'Raya Konstruksi Jaya'},\n\nSaya tertarik berkonsultasi mengenai kebutuhan proyek konstruksi.\n\nTerima kasih.`
                    }
                  }));
                }}
                aria-label="Email Resmi"
                className="h-9 w-9 rounded-md bg-white/5 border border-white/10 hover:border-blue-400/60 hover:text-blue-400 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                title="Email"
              >
                <FiMail size={15} />
              </button>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">
              {t('footer.quickLinks')}
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><a href="#about" className="hover:text-white transition-colors">{t('nav.about')}</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">{t('nav.services')}</a></li>
              <li><a href="#projects" className="hover:text-white transition-colors">{t('nav.projects')}</a></li>
              <li><a href="#clients" className="hover:text-white transition-colors">{t('nav.about.clients')}</a></li>
              <li><a href="#contact" className="hover:text-white transition-colors">{t('nav.contact')}</a></li>
            </ul>
          </div>

          {/* Column 3: Office & Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">
              {t('footer.ourOffice')}
            </h4>
            <ul className="space-y-3.5 text-sm text-slate-400">
              <li className="flex items-start gap-3">
                <FiMapPin className="text-blue-400 mt-1 flex-shrink-0" size={15} />
                <span className="leading-relaxed">{settings.companyAddress || 'Surakarta, Jawa Tengah, Indonesia'}</span>
              </li>
              <li className="flex items-center gap-3">
                <FiPhone className="text-blue-400 flex-shrink-0" size={15} />
                <a
                  href={`https://wa.me/${(settings.whatsappNumber || '6281234567890').replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  +{settings.whatsappNumber || '6281234567890'}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <FiMail className="text-blue-400 flex-shrink-0" size={15} />
                <button
                  type="button"
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent('open-email-modal', {
                      detail: {
                        subject: `Konsultasi Proyek - ${settings.companyName || 'Raya Konstruksi Jaya'}`,
                        body: `Halo Tim ${settings.companyName || 'Raya Konstruksi Jaya'},\n\nSaya tertarik berkonsultasi mengenai kebutuhan proyek konstruksi.\n\nTerima kasih.`
                      }
                    }));
                  }}
                  className="hover:text-white transition-colors truncate text-left cursor-pointer"
                >
                  {settings.emailAddress || 'contact@rayakonstruksi.com'}
                </button>
              </li>
              <li className="flex items-center gap-3 pt-2 border-t border-white/5 text-slate-400 text-xs">
                <FiClock className="text-blue-400 flex-shrink-0" size={14} />
                <span>{lang === 'EN' ? 'Mon - Sat: 08:00 - 17:00 WIB' : 'Senin - Sabtu: 08:00 - 17:00 WIB'}</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Map */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">
              {t('footer.mapTitle')}
            </h4>
            <div className="w-full h-44 rounded-lg overflow-hidden border border-white/10 relative bg-slate-900">
              <iframe
                title="Office Location Map"
                src={settings.mapsEmbedUrl || 'https://maps.google.com/maps?q=-7.5017637,111.0782002+(Raya+Konstruksi+Jaya)&t=&z=16&ie=UTF8&iwloc=&output=embed'}
                className="w-full h-full border-0 opacity-90 hover:opacity-100 transition-opacity"
                loading="lazy"
              />
              <a
                href={settings.mapsUrl || 'https://maps.app.goo.gl/RZbeLE6SmbqKgyN78'}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-2 right-2 inline-flex items-center gap-1 bg-slate-950/90 hover:bg-blue-600 text-[11px] font-semibold text-white px-2.5 py-1 rounded border border-white/15 transition-colors"
              >
                <span>{t('footer.openMaps')}</span>
                <FiArrowUpRight size={12} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
          <span>&copy; {new Date().getFullYear()} {settings.companyName || 'Raya Konstruksi Jaya'}. {t('footer.rights')}</span>
          <span className="text-slate-400">{settings.companyAddress || 'Surakarta, Indonesia'}</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
