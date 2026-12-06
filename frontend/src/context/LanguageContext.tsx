import React, { createContext, useContext, useState, useRef } from 'react';

export type Language = 'ID' | 'EN';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: string) => string;
  translateText: (text: string) => string;
  resolveDynamicText: (dbValue: string | undefined, fallbackKey: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  ID: {
    // Navbar
    'nav.brandSubtitle': 'Teknik Sipil & Konstruksi',
    'nav.about': 'Tentang Kami',
    'nav.services': 'Layanan',
    'nav.projects': 'Proyek',
    'nav.whyUs': 'Keunggulan',
    'nav.contact': 'Kontak',
    'nav.searchPlaceholder': 'Cari proyek...',
    'nav.about.profile': 'Profil Perusahaan',
    'nav.about.whyUs': 'Keunggulan Kami',
    'nav.about.clients': 'Klien & Ulasan',
    'nav.services.residential': 'Residensial & Vila',
    'nav.services.commercial': 'Komersial & Gedung',
    'nav.services.infrastructure': 'Infrastruktur Sipil',
    'nav.services.fabrication': 'Fabrikasi Baja',
    'nav.projects.all': 'Semua Proyek',
    'nav.projects.residential': 'Proyek Residensial',
    'nav.projects.commercial': 'Proyek Komersial',
    'nav.projects.industrial': 'Proyek Industri',
    'nav.projects.infrastructure': 'Proyek Infrastruktur',

    // Hero
    'hero.tag1': 'ARSITEKTUR & BANGUNAN',
    'hero.title1': 'Konstruksi Terencana dengan Standar Teknik Jelas',
    'hero.sub1': 'Pembangunan rumah tinggal, vila, dan bangunan modern dari tahap gambar kerja hingga serah terima.',
    'hero.cta1': 'Diskusikan Proyek',

    'hero.tag2': 'BANGUNAN KOMERSIAL',
    'hero.title2': 'Pembangunan Gedung Komersial & Perkantoran',
    'hero.sub2': 'Konstruksi gedung kantor, ritel, dan ruang usaha dengan perhitungan struktur matang serta jadwal terukur.',
    'hero.cta2': 'Lihat Portofolio',

    'hero.tag3': 'STRUKTUR BAJA & INDUSTRI',
    'hero.title3': 'Konstruksi Baja, Pabrik & Infrastruktur Sipil',
    'hero.sub3': 'Pengerjaan pabrik, gudang logistik, dan fasilitas publik dengan struktur baja dan beton bertulang.',
    'hero.cta3': 'Hubungi Tim Kami',

    // About
    'about.heading': 'Tentang Kami',
    'about.title': 'Raya Konstruksi Jaya',
    'about.f1.title': 'Perencanaan Matang',
    'about.f1.desc': 'Setiap pekerjaan dimulai dari gambar kerja detail dan perhitungan struktur yang jelas.',
    'about.f2.title': 'Jadwal Terukur',
    'about.f2.desc': 'Progres lapangan dilaporkan berkala agar target serah terima tetap terjaga.',
    'about.f3.title': 'Standar Mutu & K3',
    'about.f3.desc': 'Pengawasan keselamatan kerja di lokasi proyek dan penggunaan material sesuai spesifikasi.',
    'about.f4.title': 'Struktur Kokoh',
    'about.f4.desc': 'Dikerjakan oleh tim teknik sipil dan konstruksi baja berpengalaman untuk pemakaian jangka panjang.',
    'about.cta': 'Lihat Bidang Layanan',

    // Why Us
    'whyUs.badge': 'Keunggulan',
    'whyUs.title': 'Cara Kerja Kami di Lapangan',
    'whyUs.desc': 'Setiap proyek ditangani dengan perhitungan struktur yang jelas, pengawasan keselamatan kerja, dan laporan progres yang terbuka.',

    // Services
    'services.badge': 'Layanan',
    'services.title': 'Bidang Keahlian Kami',
    'services.desc': 'Melayani perencanaan arsitektur, perhitungan struktur, pekerjaan konstruksi baja, hingga pembangunan dan renovasi bangunan.',
    'services.btnConsult': 'Konsultasi Layanan',

    // Reviews & Clients
    'reviews.badge': 'Ulasan Klien',
    'reviews.title': 'Pendapat Klien & Mitra Kerja',
    'reviews.desc': 'Pengalaman langsung dari pemilik proyek dan perusahaan yang pernah bekerja sama dengan tim kami.',
    'reviews.btnWrite': 'Tulis Ulasan',
    'reviews.trustedBy': 'Mitra & Klien yang Pernah Bekerja Sama',
    'reviews.filterAll': 'Semua',
    'reviews.filterAllRating': 'Semua',
    'reviews.searchPlaceholder': 'Cari nama klien atau isi ulasan...',
    'reviews.empty': 'Tidak ada ulasan yang cocok dengan filter saat ini.',
    'reviews.prev': 'Sebelumnya',
    'reviews.next': 'Berikutnya',
    'reviews.page': 'Halaman',

    // Review Modal Form
    'modal.title': 'Tulis Ulasan Klien',
    'modal.subtitle': 'Ulasan Proyek',
    'modal.desc': 'Bagikan penilaian Anda terhadap hasil pengerjaan dan komunikasi tim kami.',
    'modal.nameLabel': 'Nama Lengkap *',
    'modal.companyLabel': 'Perusahaan / Instansi',
    'modal.roleLabel': 'Jabatan / Peran',
    'modal.typeLabel': 'Jenis Proyek',
    'modal.ratingLabel': 'Rating',
    'modal.reviewLabel': 'Isi Ulasan *',
    'modal.submitBtn': 'Kirim Ulasan',
    'modal.submitting': 'Mengirim...',

    // Projects
    'projects.badge': 'Portofolio',
    'projects.title': 'Proyek yang Telah Dikerjakan',
    'projects.desc': 'Daftar beberapa pekerjaan residensial, komersial, pabrik, gudang, dan infrastruktur sipil yang telah kami selesaikan.',
    'projects.filterAll': 'Semua',
    'projects.filterResidential': 'Residensial',
    'projects.filterCommercial': 'Komersial',
    'projects.filterIndustrial': 'Industri',
    'projects.filterInfrastructure': 'Infrastruktur',
    'projects.detailsHeader': 'Detail Proyek',
    'projects.client': 'Klien',
    'projects.budget': 'Nilai Proyek',
    'projects.location': 'Lokasi',
    'projects.duration': 'Durasi',
    'projects.inquire': 'Tanyakan Proyek Serupa via WhatsApp',
    'projects.prev': 'Sebelumnya',
    'projects.next': 'Berikutnya',

    // Contact
    'contact.badge': 'Kontak',
    'contact.title': 'Punya Rencana Pembangunan?',
    'contact.desc': 'Diskusikan kebutuhan gambar, estimasi anggaran, dan jadwal pengerjaan proyek Anda bersama tim estimator kami.',
    'contact.btnWa': 'Hubungi via WhatsApp',
    'contact.btnEmail': 'Kirim Email Penawaran',

    // Footer
    'footer.companyDesc': 'Kontraktor umum dan spesialis konstruksi baja yang mengutamakan kekuatan struktur, ketepatan jadwal, dan kerapian hasil kerja.',
    'footer.brandTagline': 'Konstruksi & Struktur Baja',
    'footer.quickLinks': 'Navigasi',
    'footer.ourOffice': 'Kantor & Kontak',
    'footer.mapTitle': 'Lokasi Kantor',
    'footer.openMaps': 'Buka di Maps',
    'footer.rights': 'Seluruh hak cipta dilindungi.',

    // Consultation Modal
    'consult.title': 'Konsultasi Layanan',
    'consult.subtitle': 'Pilih saluran komunikasi yang paling nyaman untuk Anda.',
    'consult.forService': 'Layanan:',
    'consult.viaWa': 'Chat WhatsApp',
    'consult.viaEmail': 'Kirim Email',
    'consult.waTemplate': 'Halo {company}, saya ingin berkonsultasi mengenai layanan *{service}* untuk kebutuhan proyek saya.',
    'consult.emailSubject': 'Konsultasi Layanan {service} - {company}',
    'consult.emailBody': 'Halo Tim {company},\n\nSaya tertarik dengan layanan {service} dan ingin berkonsultasi mengenai rencana proyek saya:\n\n- Jenis Proyek: \n- Lokasi: \n- Perkiraan Anggaran: \n- Target Waktu: \n\nMohon informasi lebih lanjut. Terima kasih.',

    // Floating Widget
    'widget.wa': 'WhatsApp',
    'widget.instagram': 'Instagram',
    'widget.tiktok': 'TikTok'
  },
  EN: {
    // Navbar
    'nav.brandSubtitle': 'Civil & Steel Construction',
    'nav.about': 'About',
    'nav.services': 'Services',
    'nav.projects': 'Projects',
    'nav.whyUs': 'Strengths',
    'nav.contact': 'Contact',
    'nav.searchPlaceholder': 'Search projects...',
    'nav.about.profile': 'Company Profile',
    'nav.about.whyUs': 'How We Work',
    'nav.about.clients': 'Clients & Reviews',
    'nav.services.residential': 'Residential & Villas',
    'nav.services.commercial': 'Commercial Buildings',
    'nav.services.infrastructure': 'Civil Infrastructure',
    'nav.services.fabrication': 'Steel Fabrication',
    'nav.projects.all': 'All Projects',
    'nav.projects.residential': 'Residential',
    'nav.projects.commercial': 'Commercial',
    'nav.projects.industrial': 'Industrial',
    'nav.projects.infrastructure': 'Infrastructure',

    // Hero
    'hero.tag1': 'ARCHITECTURE & BUILD',
    'hero.title1': 'Structured Construction Built to Engineering Standards',
    'hero.sub1': 'Residential homes, villas, and modern buildings delivered from working drawings through handover.',
    'hero.cta1': 'Discuss Your Project',

    'hero.tag2': 'COMMERCIAL CONSTRUCTION',
    'hero.title2': 'Commercial Buildings & Office Construction',
    'hero.sub2': 'Offices, retail spaces, and commercial facilities built with sound structural work and clear timelines.',
    'hero.cta2': 'View Portfolio',

    'hero.tag3': 'STEEL & INDUSTRIAL WORKS',
    'hero.title3': 'Steel Structures, Factories & Civil Works',
    'hero.sub3': 'Factories, logistics warehouses, and civil infrastructure built with structural steel and reinforced concrete.',
    'hero.cta3': 'Contact Our Team',

    // About
    'about.heading': 'About Us',
    'about.title': 'Raya Konstruksi Jaya',
    'about.f1.title': 'Detailed Planning',
    'about.f1.desc': 'Every project starts with clear working drawings and thorough structural calculations.',
    'about.f2.title': 'Reliable Scheduling',
    'about.f2.desc': 'Regular site progress reports keep milestones transparent through final handover.',
    'about.f3.title': 'Quality & K3 Safety',
    'about.f3.desc': 'Strict on-site safety supervision and materials verified against project specifications.',
    'about.f4.title': 'Solid Structures',
    'about.f4.desc': 'Executed by experienced civil and steel construction teams for long-term durability.',
    'about.cta': 'View Our Services',

    // Why Us
    'whyUs.badge': 'Strengths',
    'whyUs.title': 'How We Work On Site',
    'whyUs.desc': 'Every project is backed by structural planning, consistent workplace safety supervision, and open progress reporting.',

    // Services
    'services.badge': 'Services',
    'services.title': 'Areas of Expertise',
    'services.desc': 'Covering architectural planning, structural calculation, steel construction, general building, and renovation works.',
    'services.btnConsult': 'Consult on Service',

    // Reviews & Clients
    'reviews.badge': 'Client Reviews',
    'reviews.title': 'What Clients & Partners Say',
    'reviews.desc': 'Direct feedback from project owners and companies who have worked with our construction team.',
    'reviews.btnWrite': 'Write a Review',
    'reviews.trustedBy': 'Clients & Partners We Have Worked With',
    'reviews.filterAll': 'All',
    'reviews.filterAllRating': 'All',
    'reviews.searchPlaceholder': 'Search client name or review...',
    'reviews.empty': 'No reviews match the selected filters.',
    'reviews.prev': 'Previous',
    'reviews.next': 'Next',
    'reviews.page': 'Page',

    // Review Modal Form
    'modal.title': 'Write a Client Review',
    'modal.subtitle': 'Project Feedback',
    'modal.desc': 'Share your experience working with our engineering and site teams.',
    'modal.nameLabel': 'Full Name *',
    'modal.companyLabel': 'Company / Organization',
    'modal.roleLabel': 'Role / Title',
    'modal.typeLabel': 'Project Type',
    'modal.ratingLabel': 'Rating',
    'modal.reviewLabel': 'Your Review *',
    'modal.submitBtn': 'Submit Review',
    'modal.submitting': 'Submitting...',

    // Projects
    'projects.badge': 'Portfolio',
    'projects.title': 'Completed Projects',
    'projects.desc': 'Selected residential, commercial, factory, warehouse, and civil infrastructure projects completed by our team.',
    'projects.filterAll': 'All',
    'projects.filterResidential': 'Residential',
    'projects.filterCommercial': 'Commercial',
    'projects.filterIndustrial': 'Industrial',
    'projects.filterInfrastructure': 'Infrastructure',
    'projects.detailsHeader': 'Project Overview',
    'projects.client': 'Client',
    'projects.budget': 'Project Value',
    'projects.location': 'Location',
    'projects.duration': 'Duration',
    'projects.inquire': 'Inquire Similar Project on WhatsApp',
    'projects.prev': 'Previous',
    'projects.next': 'Next',

    // Contact
    'contact.badge': 'Contact',
    'contact.title': 'Planning a Construction Project?',
    'contact.desc': 'Discuss drawings, budget estimates, and construction schedules directly with our estimator team.',
    'contact.btnWa': 'Chat on WhatsApp',
    'contact.btnEmail': 'Send Inquiry Email',

    // Footer
    'footer.companyDesc': 'General contractor and steel construction specialist focused on structural strength, clear scheduling, and clean workmanship.',
    'footer.brandTagline': 'General & Steel Construction',
    'footer.quickLinks': 'Navigation',
    'footer.ourOffice': 'Office & Contact',
    'footer.mapTitle': 'Office Location',
    'footer.openMaps': 'Open in Maps',
    'footer.rights': 'All rights reserved.',

    // Consultation Modal
    'consult.title': 'Service Consultation',
    'consult.subtitle': 'Choose how you would like to reach our team.',
    'consult.forService': 'Service:',
    'consult.viaWa': 'WhatsApp Chat',
    'consult.viaEmail': 'Send Email',
    'consult.waTemplate': 'Hello {company}, I would like to discuss your *{service}* service for my upcoming project.',
    'consult.emailSubject': '{service} Consultation - {company}',
    'consult.emailBody': 'Hello {company} Team,\n\nI am interested in your {service} service and would like to discuss my project:\n\n- Project Type: \n- Location: \n- Estimated Budget: \n- Target Timeline: \n\nPlease let me know the next steps. Thank you.',

    // Floating Widget
    'widget.wa': 'WhatsApp',
    'widget.instagram': 'Instagram',
    'widget.tiktok': 'TikTok'
  }
};

// Known legacy AI-template default strings stored in older DB entries so they gracefully map to cleaner curated copy
const LEGACY_SLOP_DEFAULTS: Record<string, string[]> = {
  'hero.title1': [
    'Membangun Masa Depan Presisi & berkualitas',
    'Membangun Masa Depan Presisi & Berkualitas'
  ],
  'hero.sub1': [
    'Solusi terintegrasi konstruksi arsitektur modern & residensial mewah dengan standar mutu internasional.',
    'Solusi terintegrasi konstruksi arsitektur modern & residensial mewah.'
  ],
  'hero.title2': [
    'Konstruksi Megah Komersial & Perkantoran'
  ],
  'hero.sub2': [
    'Pusat bisnis bernilai tinggi dengan standar keselamatan kerja, keandalan struktur, dan efisiensi waktu.',
    'Pusat bisnis bernilai tinggi dengan standar keselamatan & mutu terbaik.'
  ],
  'hero.title3': [
    'Infrastruktur Vital & Fabrikasi Industri'
  ],
  'hero.sub3': [
    'Pabrik, pergudangan logistik, dan infrastruktur strategis nasional berdaya tahan tinggi.',
    'Pabrik, pergudangan logistik, dan infrastruktur strategis nasional.'
  ],
  'about.title': [
    'Raya Konstruksi'
  ],
  'whyUs.desc': [
    'Kami tidak sekadar menyusun beton dan besi. Kami merancang ruang hidup dan bisnis yang mengutamakan keamanan tinggi, presisi struktural, serta keselarasan estetika.'
  ],
  'services.desc': [
    'Menyediakan layanan penuh mulai dari konsep perencanaan arsitektur,Perhitungan Struktur, Pekerjaan konstruksi Baja'
  ],
  'projects.title': [
    'Mahakarya Arsitektur'
  ],
  'projects.desc': [
    'Eksplorasi portofolio karya arsitektur dan konstruksi presisi tinggi yang telah kami selesaikan di berbagai penjuru wilayah.'
  ],
  'reviews.desc': [
    'Dipercaya oleh perusahaan-perusahaan terkemuka di berbagai sektor industri di Indonesia.'
  ],
  'contact.desc': [
    'Konsultasikan konsep rancang bangun secara gratis bersama tim estimator ahli kami langsung di WhatsApp.',
    'Konsultasikan konsep rancang bangun secara gratis bersama tim estimator ahli kami langsung di WhatsApp atau Email.'
  ],
  'footer.brandTagline': [
    'Membangun Keunggulan Mutu'
  ]
};

const LanguageContext = createContext<LanguageContextType>({
  lang: 'ID',
  setLang: () => {},
  toggleLang: () => {},
  t: (key: string) => key,
  translateText: (text: string) => text,
  resolveDynamicText: (dbValue: string | undefined, fallbackKey: string) => dbValue || fallbackKey
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('site_lang');
    return saved === 'EN' ? 'EN' : 'ID';
  });

  const [translationCache, setTranslationCache] = useState<Record<string, Record<string, string>>>(() => {
    try {
      const saved = localStorage.getItem('site_auto_translations');
      if (!saved) return { ID_to_EN: {}, EN_to_ID: {} };
      const parsed = JSON.parse(saved);
      const cleanMap = (obj: Record<string, string> = {}) => {
        const res: Record<string, string> = {};
        for (const [k, v] of Object.entries(obj)) {
          if (typeof v === 'string' && !v.toUpperCase().includes('MYMEMORY WARNING') && !v.toUpperCase().includes('USAGELIMITS.PHP')) {
            res[k] = v;
          }
        }
        return res;
      };
      const cleaned = {
        ID_to_EN: cleanMap(parsed.ID_to_EN),
        EN_to_ID: cleanMap(parsed.EN_to_ID)
      };
      localStorage.setItem('site_auto_translations', JSON.stringify(cleaned));
      return cleaned;
    } catch {
      return { ID_to_EN: {}, EN_to_ID: {} };
    }
  });

  const inFlightRef = useRef<Set<string>>(new Set());

  const saveTranslation = (key: string, translated: string) => {
    if (!translated || translated.toUpperCase().includes('MYMEMORY WARNING') || translated.toUpperCase().includes('USAGELIMITS.PHP')) {
      return;
    }
    setTranslationCache(prev => {
      const updated = {
        ...prev,
        ID_to_EN: {
          ...prev.ID_to_EN,
          [key]: translated
        }
      };
      try {
        localStorage.setItem('site_auto_translations', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('site_lang', newLang);
  };

  const toggleLang = () => {
    setLang(lang === 'ID' ? 'EN' : 'ID');
  };

  const t = (key: string): string => {
    return translations[lang]?.[key] || translations['ID']?.[key] || key;
  };

  const translateText = (text: string): string => {
    if (!text || typeof text !== 'string') return text;
    const trimmed = text.trim();
    if (!trimmed) return text;

    if (lang === 'ID') {
      const fromEn = translationCache.EN_to_ID?.[trimmed];
      return fromEn || text;
    }

    const cached = translationCache.ID_to_EN?.[trimmed];
    if (cached && !cached.toUpperCase().includes('MYMEMORY WARNING')) {
      return cached;
    }

    if (!inFlightRef.current.has(trimmed)) {
      inFlightRef.current.add(trimmed);
      fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=id&tl=en&dt=t&q=${encodeURIComponent(trimmed)}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data) && Array.isArray(data[0])) {
            const translated = data[0].map((seg: any) => seg?.[0] || '').join('').trim();
            if (translated) {
              saveTranslation(trimmed, translated);
              return;
            }
          }
          throw new Error('Fallback to MyMemory');
        })
        .catch(() => {
          fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=id|en`)
            .then(res => res.json())
            .then(data => {
              const translated = data?.responseData?.translatedText;
              const isValid = data?.responseStatus === 200 && !data?.quotaFinished && typeof translated === 'string' && !translated.toUpperCase().includes('MYMEMORY WARNING') && !translated.toUpperCase().includes('USAGELIMITS.PHP');
              if (isValid) {
                saveTranslation(trimmed, translated);
              }
            })
            .catch(() => {});
        });
    }

    return text;
  };

  // Sync admin-edited settings with curated fallback translations across ID & EN
  const resolveDynamicText = (dbValue: string | undefined, fallbackKey: string): string => {
    const trimmed = dbValue?.trim();
    if (!trimmed) return t(fallbackKey);

    const idDefault = translations['ID'][fallbackKey];
    if (idDefault && trimmed.toLowerCase() === idDefault.toLowerCase()) {
      return t(fallbackKey);
    }

    const legacyMatches = LEGACY_SLOP_DEFAULTS[fallbackKey];
    if (legacyMatches && legacyMatches.some(item => item.toLowerCase() === trimmed.toLowerCase())) {
      return t(fallbackKey);
    }

    return lang === 'EN' ? translateText(trimmed) : trimmed;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t, translateText, resolveDynamicText }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
