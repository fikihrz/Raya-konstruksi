import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import {
  FiArrowRight,
  FiMail,
  FiX,
  FiCalendar,
  FiMapPin,
  FiChevronLeft,
  FiChevronRight,
  FiPause,
  FiPlay,
  FiStar,
  FiEdit3,
  FiMaximize,
  FiMinimize,
  FiVolume2,
  FiVolumeX,
  FiSearch,
  FiShield,
  FiCompass,
  FiClock,
  FiLayers
} from 'react-icons/fi';
import { FaWhatsapp, FaStar } from 'react-icons/fa';
import { useLanguage } from '../context/LanguageContext';
import { EmailModal } from '../components/EmailModal';

const LEGACY_REASON_CLEANUP: Record<string, { title: string; desc: string }> = {
  'architectural excellence': {
    title: 'Struktur & Detail Terukur',
    desc: 'Perhitungan teknik sipil dan detail gambar kerja disusun selaras agar bangunan aman, fungsional, dan rapi.'
  },
  'premium material selection': {
    title: 'Material Sesuai Spesifikasi',
    desc: 'Setiap material baja, beton, dan finishing dipilih sesuai standar mutu proyek tanpa pengurangan spesifikasi.'
  },
  'seamless workflow & timeline': {
    title: 'Alur Kerja & Jadwal Jelas',
    desc: 'Tahapan pekerjaan dan laporan progres lapangan disampaikan berkala agar jadwal serah terima tetap terjaga.'
  }
};

const LEGACY_SERVICE_TITLE_CLEANUP: Record<string, { id: string; en: string }> = {
  'residential design': { id: 'Konstruksi Residensial', en: 'Residential Construction' },
  'commercial spaces': { id: 'Bangunan Komersial', en: 'Commercial Buildings' },
  'industrial development': { id: 'Pabrik & Gudang Industri', en: 'Industrial & Warehouses' },
  'infrastructure works': { id: 'Infrastruktur Sipil', en: 'Civil Infrastructure' }
};

const LEGACY_SERVICE_DESC_CLEANUP: Record<string, string> = {
  'pembangunan rumah tinggal eksklusif, vila modern, dan residensial premium dengan detail arsitektur tingkat tinggi.':
    'Pembangunan rumah tinggal, vila, dan hunian baru dari perencanaan gambar kerja hingga tahap finishing.',
  'konstruksi gedung perkantoran mewah, pusat perbelanjaan, dan ruko modern yang fungsional dan estetis.':
    'Pembangunan gedung perkantoran, ruko, area ritel, dan ruang usaha yang siap pakai.',
  'pembangunan kawasan industri, gudang logistik skala besar, dan pabrik dengan spesifikasi standar tinggi.':
    'Pembangunan pabrik, gudang logistik, dan area produksi menggunakan struktur baja maupun beton bertulang.',
  'pengerjaan infrastruktur vital seperti jalan raya modern, jembatan kokoh, dan fasilitas publik.':
    'Pekerjaan infrastruktur sipil meliputi jembatan, akses jalan, drainase, dan fasilitas umum.',
  'fabrikasi baja struktural, rangka atap baja ringan, dan komponen logam presisi untuk kebutuhan konstruksi sipil dan industri.':
    'Fabrikasi struktur baja WF, rangka atap bentang lebar, dan komponen baja di workshop untuk proyek sipil maupun industri.',
  'alih fungsi dan renovasi total bangunan eksisting, modernisasi fasad, dan perkuatan struktur gedung lama.':
    'Renovasi menyeluruh, perkuatan struktur bangunan lama, penggantian atap, serta pembaruan fasad.'
};

const Home = () => {
  const { t, lang, translateText, resolveDynamicText } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState<any>(null);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const [services, setServices] = useState<any[]>([]);
  const [reasons, setReasons] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);

  const API_BASE = window.location.hostname === 'localhost' ? 'http://localhost:3000' : 'https://backend-three-beta-90.vercel.app';

  // Portfolio Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 6;

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const getAssetUrl = (src?: string, fallback = 'https://images.unsplash.com/photo-1541888946425-d0fbb18f15f6?w=800&q=80') => {
    if (!src || !src.trim()) return fallback;
    const clean = src.trim();
    if (clean.startsWith('http') || clean.startsWith('data:')) return clean;
    if (clean.startsWith('/uploads')) return `${API_BASE}${clean}`;
    return clean;
  };

  const getAboutVideoSrc = () => {
    const v = settings.aboutVideo?.trim();
    if (!v) return '/construction-video.mp4';
    if (v.startsWith('data:video') || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(v) || v.startsWith('/') || v.startsWith('http')) {
      return v;
    }
    return '/construction-video.mp4';
  };

  // Review Form & Modal State
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState('');

  // Review Filter & Carousel Pagination (3 cards per page)
  const [reviewCategoryFilter, setReviewCategoryFilter] = useState('All');
  const [reviewRatingFilter, setReviewRatingFilter] = useState<number | 'All'>('All');
  const [reviewSearchQuery, setReviewSearchQuery] = useState('');
  const [reviewPage, setReviewPage] = useState(1);
  const reviewsPerPage = 3;

  const handleReviewPageChange = (newPage: number) => {
    setReviewPage(newPage);
  };

  // Consultation Modal State
  const [consultService, setConsultService] = useState<string | null>(null);

  // Email Modal State
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailModalSubject, setEmailModalSubject] = useState('');
  const [emailModalBody, setEmailModalBody] = useState('');

  useEffect(() => {
    const handler = (e: any) => {
      if (e.detail?.subject) setEmailModalSubject(e.detail.subject);
      if (e.detail?.body) setEmailModalBody(e.detail.body);
      setIsEmailModalOpen(true);
    };
    window.addEventListener('open-email-modal', handler);
    return () => window.removeEventListener('open-email-modal', handler);
  }, []);

  const [newReview, setNewReview] = useState({
    name: '',
    company: '',
    role: '',
    projectType: 'Residensial',
    rating: 5,
    review: ''
  });

  // About Video Player State
  const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [isVideoMini, setIsVideoMini] = useState(false);
  const [videoCurrentTime, setVideoCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [videoProgress, setVideoProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fullscreenVideoRef = useRef<HTMLVideoElement>(null);
  const videoContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsVideoFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const formatVideoTime = (seconds: number) => {
    if (isNaN(seconds) || seconds <= 0) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const total = videoRef.current.duration || 1;
      setVideoCurrentTime(current);
      setVideoDuration(total);
      setVideoProgress((current / total) * 100);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    if (videoRef.current && videoDuration) {
      videoRef.current.currentTime = pos * videoDuration;
      setVideoCurrentTime(pos * videoDuration);
      setVideoProgress(pos * 100);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      if (videoContainerRef.current?.requestFullscreen) {
        videoContainerRef.current.requestFullscreen().catch(() => {
          openFullscreen();
        });
      } else {
        openFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  const openFullscreen = () => {
    setIsVideoFullscreen(true);
    setIsVideoMini(false);
    if (videoRef.current) {
      const currentTime = videoRef.current.currentTime;
      setTimeout(() => {
        if (fullscreenVideoRef.current) {
          fullscreenVideoRef.current.currentTime = currentTime;
          fullscreenVideoRef.current.muted = isVideoMuted;
          fullscreenVideoRef.current.play().catch(() => {});
        }
      }, 60);
    }
  };

  const closeFullscreen = () => {
    if (fullscreenVideoRef.current && videoRef.current) {
      videoRef.current.currentTime = fullscreenVideoRef.current.currentTime;
    }
    setIsVideoFullscreen(false);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isVideoFullscreen) {
        closeFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVideoFullscreen]);

  const toggleVideoPlay = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsVideoPlaying(true);
      } else {
        videoRef.current.pause();
        setIsVideoPlaying(false);
      }
    }
  };

  const toggleVideoMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsVideoMuted(videoRef.current.muted);
    }
  };

  const getYouTubeEmbedId = (url?: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  useEffect(() => {
    fetch(`${API_BASE}/api/data`)
      .then(res => res.json())
      .then(data => {
        setServices(data.services || []);
        setReasons(data.reasons || []);
        setProjects(data.projects || []);
        setClients(data.clients || []);
        setReviews(data.reviews || []);
        setSettings(data.settings || {});
        setLoading(false);
        window.dispatchEvent(new CustomEvent('app-data-ready'));
      })
      .catch(err => {
        console.error('Failed to fetch data:', err);
        setLoading(false);
        window.dispatchEvent(new CustomEvent('app-data-ready'));
      });
  }, []);

  // Hero Carousel Auto-Play Timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % 3);
    }, 6500);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handleSearchEvent = (e: any) => {
      const q = e.detail || '';
      setSearchQuery(q);
      if (q) {
        setActiveCategory('All');
        setCurrentPage(1);
      }
    };

    const handleProjectFilterEvent = (e: any) => {
      const cat = e.detail || 'All';
      setActiveCategory(cat);
      setCurrentPage(1);
      setSearchQuery('');
    };

    window.addEventListener('site-search', handleSearchEvent);
    window.addEventListener('project-filter', handleProjectFilterEvent);
    return () => {
      window.removeEventListener('site-search', handleSearchEvent);
      window.removeEventListener('project-filter', handleProjectFilterEvent);
    };
  }, []);

  const filteredProjects = projects.filter(p => {
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    if (!matchesCategory) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const titleMatch = (p.title || '').toLowerCase().includes(q);
    const descMatch = (p.desc || p.fullDesc || '').toLowerCase().includes(q);
    const locMatch = (p.location || '').toLowerCase().includes(q);
    const clientMatch = (p.client || '').toLowerCase().includes(q);
    return titleMatch || descMatch || locMatch || clientMatch;
  });

  const formatCategoryLabel = (cat?: string) => {
    if (cat === 'Residential') return lang === 'EN' ? 'Residential' : 'Residensial';
    if (cat === 'Commercial') return lang === 'EN' ? 'Commercial' : 'Komersial';
    if (cat === 'Industrial') return lang === 'EN' ? 'Industrial' : 'Industri';
    if (cat === 'Infrastructure') return lang === 'EN' ? 'Infrastructure' : 'Infrastruktur';
    return cat || (lang === 'EN' ? 'Construction' : 'Konstruksi');
  };

  const formatDurationLabel = (val?: string | number) => {
    const raw = String(val ?? '').trim();
    if (!raw) return '';
    if (/^\d+$/.test(raw)) {
      return lang === 'EN' ? `${raw} Months` : `${raw} Bulan`;
    }
    return translateText(raw);
  };

  if (loading) {
    return <div className="h-screen w-full flex items-center justify-center bg-[#0B1120] text-white font-display font-semibold text-base">Memuat...</div>;
  }

  return (
    <div className="bg-white text-slate-900">
      {/* === 01. ARCHITECTURAL FULL-SCREEN HERO === */}
      <section className="relative w-full overflow-hidden bg-[#0B1120] h-screen min-h-[580px] max-h-[960px]">
        {(() => {
          const slides = [
            {
              id: 1,
              tag: resolveDynamicText(settings.heroTag1, 'hero.tag1'),
              title: resolveDynamicText(settings.heroTitle, 'hero.title1'),
              subtitle: resolveDynamicText(settings.heroDesc, 'hero.sub1'),
              img: getAssetUrl(settings.heroImage, '/galery/WhatsApp Image 2026-07-01 at 23.38.36.jpeg'),
              cta: t('hero.cta1'),
              href: '#contact'
            },
            {
              id: 2,
              tag: resolveDynamicText(settings.heroTag2, 'hero.tag2'),
              title: resolveDynamicText(settings.heroTitle2, 'hero.title2'),
              subtitle: resolveDynamicText(settings.heroDesc2, 'hero.sub2'),
              img: getAssetUrl(settings.heroImage2, '/galery/WhatsApp Image 2026-07-01 at 23.38.36 (2).jpeg'),
              cta: t('hero.cta2'),
              href: '#projects'
            },
            {
              id: 3,
              tag: resolveDynamicText(settings.heroTag3, 'hero.tag3'),
              title: resolveDynamicText(settings.heroTitle3, 'hero.title3'),
              subtitle: resolveDynamicText(settings.heroDesc3, 'hero.sub3'),
              img: getAssetUrl(settings.heroImage3, '/galery/WhatsApp Image 2026-07-01 at 23.38.37.jpeg'),
              cta: t('hero.cta3'),
              href: '#contact'
            }
          ];

          const current = slides[currentSlide];

          return (
            <>
              {/* Background Photograph */}
              <div className="absolute inset-0 z-0">
                <AnimatePresence initial={false} mode="sync">
                  <motion.div
                    key={currentSlide}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                    className="absolute inset-0"
                  >
                    <img
                      src={current.img}
                      alt={current.title}
                      fetchPriority="high"
                      decoding="sync"
                      className="w-full h-full object-cover brightness-[0.82]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120]/90 via-[#0B1120]/35 to-[#0B1120]/25" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0B1120]/75 via-[#0B1120]/25 to-transparent" />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Editorial Left-Aligned Content + Unified Bottom Bar */}
              <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-8 sm:pb-12 pt-28">
                <div className="max-w-3xl mb-10 sm:mb-14">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`content-${currentSlide}`}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.45, ease: 'easeOut' }}
                      className="space-y-4 sm:space-y-5"
                    >
                      <div className="inline-flex items-center gap-3">
                        <span className="h-[2px] w-8 bg-blue-500" />
                        <span className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-blue-300">
                          {current.tag}
                        </span>
                      </div>

                      <h1 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-bold text-white leading-[1.08] tracking-[-0.03em]">
                        {current.title}
                      </h1>

                      <p className="text-slate-200/90 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl">
                        {current.subtitle}
                      </p>

                      <div className="pt-2">
                        <a
                          href={current.href}
                          className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors group"
                        >
                          <span>{current.cta}</span>
                          <FiArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                        </a>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Cohesive Architectural Bottom Controls Bar */}
                <div className="pt-5 border-t border-white/15 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-semibold text-white tabular-nums tracking-wider">
                      0{currentSlide + 1} <span className="text-white/40">/ 0{slides.length}</span>
                    </span>

                    <div className="flex items-center gap-2">
                      {slides.map((_, idx) => {
                        const isActive = currentSlide === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setCurrentSlide(idx)}
                            className="py-2 cursor-pointer focus:outline-none"
                            aria-label={`Slide ${idx + 1}`}
                          >
                            <div className={`h-[2px] rounded-full overflow-hidden transition-all ${isActive ? 'w-12 sm:w-16 bg-white/25' : 'w-5 sm:w-7 bg-white/30 hover:bg-white/60'}`}>
                              {isActive && (
                                <motion.div
                                  key={`progress-${currentSlide}-${isPlaying}`}
                                  initial={{ width: '0%' }}
                                  animate={{ width: isPlaying ? '100%' : '0%' }}
                                  transition={{ duration: 6.5, ease: 'linear' }}
                                  className="h-full bg-blue-500"
                                />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentSlide(prev => (prev === 0 ? 2 : prev - 1))}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-md border border-white/20 hover:border-white/50 hover:bg-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Slide sebelumnya"
                    >
                      <FiChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentSlide(prev => (prev + 1) % 3)}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-md border border-white/20 hover:border-white/50 hover:bg-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Slide berikutnya"
                    >
                      <FiChevronRight size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPlaying(prev => !prev)}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-md border border-white/20 hover:border-white/50 hover:bg-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
                      aria-label={isPlaying ? 'Jeda slideshow' : 'Putar slideshow'}
                      title={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? <FiPause size={14} /> : <FiPlay size={14} className="ml-0.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </>
          );
        })()}
      </section>

      {/* === 02. ABOUT US + LIVE COMPANY METRICS === */}
      <section id="about" className="bg-white py-20 sm:py-24 lg:py-28 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left: Heading + Frameless Video Showcase */}
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-700">
                  {resolveDynamicText(settings.aboutHeading, 'about.heading')}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-950 tracking-tight">
                  {resolveDynamicText(settings.aboutTitle, 'about.title')}
                </h2>
              </div>

              {getYouTubeEmbedId(settings.aboutVideo) ? (
                <div className="relative rounded-lg overflow-hidden bg-slate-950 aspect-video">
                  <iframe
                    src={`https://www.youtube.com/embed/${getYouTubeEmbedId(settings.aboutVideo)}?autoplay=1&mute=1&loop=1&playlist=${getYouTubeEmbedId(settings.aboutVideo)}&controls=1&rel=0`}
                    title="Company Video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>
              ) : (
                <div
                  ref={videoContainerRef}
                  className="relative rounded-lg overflow-hidden bg-black aspect-video group select-none flex flex-col justify-between"
                >
                  <video
                    ref={videoRef}
                    src={getAboutVideoSrc()}
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.src.endsWith('/construction-video.mp4')) {
                        target.src = '/construction-video.mp4';
                        target.play().catch(() => {});
                      }
                    }}
                    preload="metadata"
                    autoPlay
                    loop
                    muted={isVideoMuted}
                    playsInline
                    onTimeUpdate={handleTimeUpdate}
                    onClick={toggleVideoPlay}
                    className="absolute inset-0 w-full h-full object-cover cursor-pointer"
                  />

                  <div
                    onClick={toggleVideoPlay}
                    className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 cursor-pointer transition-opacity duration-300 ${
                      !isVideoPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  />

                  {/* Top-Right Mute Button */}
                  <div className={`relative z-10 p-3.5 sm:p-4 flex items-center justify-end text-white transition-opacity duration-300 ${
                    !isVideoPlaying ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'
                  }`}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleVideoMute();
                      }}
                      className="p-2 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-sm text-white transition-colors border border-white/15 cursor-pointer"
                      title={isVideoMuted ? (lang === 'EN' ? 'Unmute' : 'Aktifkan Suara') : (lang === 'EN' ? 'Mute' : 'Bisukan')}
                    >
                      {isVideoMuted ? <FiVolumeX size={15} /> : <FiVolume2 size={15} />}
                    </button>
                  </div>

                  {/* Center Play/Pause */}
                  <div
                    onClick={toggleVideoPlay}
                    className="relative z-10 flex-1 flex items-center justify-center cursor-pointer pointer-events-auto"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleVideoPlay();
                      }}
                      className={`w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-black/60 hover:bg-black/85 backdrop-blur-sm text-white flex items-center justify-center border border-white/25 transition-all cursor-pointer ${
                        isVideoPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
                      }`}
                      title={isVideoPlaying ? 'Pause' : 'Play'}
                    >
                      {isVideoPlaying ? <FiPause size={22} /> : <FiPlay size={22} className="ml-0.5" />}
                    </button>
                  </div>

                  {/* Bottom Scrubber & Controls */}
                  <div className={`relative z-10 px-4 pb-3 pt-5 space-y-2 bg-gradient-to-t from-black/90 to-transparent transition-all duration-300 ${
                    !isVideoPlaying
                      ? 'opacity-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto'
                  }`}>
                    <div
                      onClick={handleSeek}
                      className="group/seek relative w-full h-1.5 hover:h-2 bg-white/25 rounded-full cursor-pointer transition-all flex items-center"
                    >
                      <div
                        className="bg-red-600 h-full rounded-full relative"
                        style={{ width: `${videoProgress}%` }}
                      >
                        <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-3 bg-red-600 rounded-full border-2 border-white scale-0 group-hover/seek:scale-100 transition-transform" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-white text-xs pt-0.5">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={toggleVideoPlay}
                          className="p-1 hover:text-blue-400 transition-colors cursor-pointer"
                          aria-label={isVideoPlaying ? 'Pause video' : 'Play video'}
                        >
                          {isVideoPlaying ? <FiPause size={15} /> : <FiPlay size={15} />}
                        </button>
                        <span className="font-mono text-[11px] text-white/90 tabular-nums">
                          {formatVideoTime(videoCurrentTime)} / {formatVideoTime(videoDuration)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsVideoMini(true)}
                          className="hidden sm:flex items-center gap-1 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white/90 text-[11px] font-medium transition-colors cursor-pointer"
                          title={lang === 'EN' ? 'Mini Player' : 'Mode Mini'}
                        >
                          <FiMinimize size={12} />
                          <span>{lang === 'EN' ? 'Mini' : 'Kecil'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={toggleFullscreen}
                          className="p-1.5 hover:text-blue-400 rounded transition-colors text-white cursor-pointer"
                          aria-label={isVideoFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
                        >
                          {isVideoFullscreen ? <FiMinimize size={16} /> : <FiMaximize size={16} />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Clean 2x2 Expertise Grid + CTA */}
            <div className="lg:col-span-6 space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
                {[
                  {
                    icon: <FiCompass size={20} strokeWidth={1.75} />,
                    title: resolveDynamicText(settings.aboutFeature1Title, 'about.f1.title'),
                    desc: resolveDynamicText(settings.aboutFeature1Desc, 'about.f1.desc')
                  },
                  {
                    icon: <FiClock size={20} strokeWidth={1.75} />,
                    title: resolveDynamicText(settings.aboutFeature2Title, 'about.f2.title'),
                    desc: resolveDynamicText(settings.aboutFeature2Desc, 'about.f2.desc')
                  },
                  {
                    icon: <FiShield size={20} strokeWidth={1.75} />,
                    title: resolveDynamicText(settings.aboutFeature3Title, 'about.f3.title'),
                    desc: resolveDynamicText(settings.aboutFeature3Desc, 'about.f3.desc')
                  },
                  {
                    icon: <FiLayers size={20} strokeWidth={1.75} />,
                    title: resolveDynamicText(settings.aboutFeature4Title, 'about.f4.title'),
                    desc: resolveDynamicText(settings.aboutFeature4Desc, 'about.f4.desc')
                  }
                ].map((item, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="w-10 h-10 rounded-md border border-slate-200 bg-slate-50 text-blue-700 flex items-center justify-center">
                      {item.icon}
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-display text-[15px] font-bold text-slate-950">{item.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-1">
                <a
                  href="#services"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-blue-700 hover:bg-blue-600 text-white text-sm font-semibold transition-colors group"
                >
                  <span>{resolveDynamicText(settings.aboutCtaText, 'about.cta')}</span>
                  <FiArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* === 03. WHY US (ARCHITECTURAL HAIRLINE GRID, NO GLOW BLOBS) === */}
      <section id="why-us" className="bg-[#0B1120] text-white py-20 sm:py-24 lg:py-28 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end pb-12 lg:pb-14 border-b border-white/10">
            <div className="lg:col-span-7 space-y-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-400">
                {t('whyUs.badge')}
              </span>
              <h2 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.12] tracking-tight">
                {resolveDynamicText(settings.whyTitle, 'whyUs.title')}
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                {resolveDynamicText(settings.whyDesc, 'whyUs.desc')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10">
            {reasons.map((reason, i) => {
              const rawTitle = (reason.title || '').trim();
              const legacyMatch = LEGACY_REASON_CLEANUP[rawTitle.toLowerCase()];
              const cleanIdTitle = legacyMatch ? legacyMatch.title : rawTitle;
              const cleanIdDesc = legacyMatch ? legacyMatch.desc : (reason.desc || '');
              const rTitle = lang === 'EN' ? translateText(cleanIdTitle) : cleanIdTitle;
              const rDesc = lang === 'EN' ? translateText(cleanIdDesc) : cleanIdDesc;

              return (
                <div
                  key={reason.id || i}
                  className="py-8 md:py-12 md:px-8 first:md:pl-0 last:md:pr-0 space-y-4"
                >
                  <span className="inline-block font-mono text-xs font-semibold tracking-[0.2em] text-blue-400 tabular-nums">
                    {reason.number || `0${i + 1}`}
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                    {rTitle}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {rDesc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* === 04. SERVICES SLIDER === */}
      <section className="py-20 sm:py-24 lg:py-28 bg-[#F8FAFC] border-b border-slate-200/80">
        <div id="services" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-700">
                {t('services.badge')}
              </span>
              <h2 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-bold text-slate-950 leading-[1.12] tracking-tight">
                {resolveDynamicText(settings.servicesTitle, 'services.title')}
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {resolveDynamicText(settings.servicesDesc, 'services.desc')}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-end">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('services-slider');
                  if (el) el.scrollBy({ left: -360, behavior: 'smooth' });
                }}
                className="h-10 w-10 rounded-md border border-slate-300 bg-white hover:bg-slate-950 hover:border-slate-950 text-slate-700 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Layanan sebelumnya"
              >
                <FiChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('services-slider');
                  if (el) el.scrollBy({ left: 360, behavior: 'smooth' });
                }}
                className="h-10 w-10 rounded-md border border-slate-300 bg-white hover:bg-slate-950 hover:border-slate-950 text-slate-700 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Layanan berikutnya"
              >
                <FiChevronRight size={20} />
              </button>
            </div>
          </div>

          <div
            id="services-slider"
            className="flex gap-6 overflow-x-auto pb-4 scroll-smooth no-scrollbar snap-x snap-mandatory"
          >
            {services.map((service, idx) => {
              const rawTitle = (service.title || '').trim();
              const mappedTitle = LEGACY_SERVICE_TITLE_CLEANUP[rawTitle.toLowerCase()];
              const rawDesc = (service.desc || '').trim();
              const cleanedDesc = LEGACY_SERVICE_DESC_CLEANUP[rawDesc.toLowerCase()] || rawDesc;
              const sTitle = mappedTitle
                ? (lang === 'EN' ? mappedTitle.en : mappedTitle.id)
                : (lang === 'EN' ? translateText(rawTitle) : rawTitle);
              const sDesc = lang === 'EN' ? translateText(cleanedDesc) : cleanedDesc;

              return (
                <div
                  key={service.id || idx}
                  className="group bg-white border border-slate-200/90 hover:border-blue-300 rounded-xl overflow-hidden flex flex-col justify-between flex-shrink-0 w-[285px] sm:w-[340px] snap-start transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                >
                  <div>
                    <div className="aspect-[16/10] overflow-hidden bg-slate-900 relative">
                      <img
                        src={getAssetUrl(service.img)}
                        alt={sTitle}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1541888946425-d0fbb18f15f6?w=800&q=80';
                        }}
                      />
                    </div>

                    <div className="p-6 space-y-2.5">
                      <h3 className="font-display text-lg font-bold text-slate-950 group-hover:text-blue-700 transition-colors">
                        {sTitle}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {sDesc}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setConsultService(sTitle)}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 hover:text-blue-900 transition-colors cursor-pointer"
                    >
                      <span>{t('services.btnConsult')}</span>
                      <FiArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* === 05. PROJECTS PORTFOLIO === */}
      <section id="projects" className="py-20 sm:py-24 lg:py-28 bg-white scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 pb-8 border-b border-slate-200">
            <div className="space-y-2.5 max-w-2xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-700">
                {t('projects.badge')}
              </span>
              <h2 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-bold text-slate-950 leading-[1.12] tracking-tight">
                {resolveDynamicText(settings.projectsTitle, 'projects.title')}
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {resolveDynamicText(settings.projectsDesc, 'projects.desc')}
              </p>

              {searchQuery && (
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-md text-xs font-semibold">
                  <span>{lang === 'EN' ? `Search: "${searchQuery}"` : `Pencarian: "${searchQuery}"`}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      window.dispatchEvent(new CustomEvent('site-search', { detail: '' }));
                    }}
                    className="hover:text-red-600 cursor-pointer"
                    aria-label="Hapus pencarian"
                  >
                    <FiX size={13} />
                  </button>
                </div>
              )}
            </div>

            {/* Clean Architectural Category Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-1">
              {[
                { key: 'All', label: t('projects.filterAll') },
                { key: 'Residential', label: t('projects.filterResidential') },
                { key: 'Commercial', label: t('projects.filterCommercial') },
                { key: 'Industrial', label: t('projects.filterIndustrial') },
                { key: 'Infrastructure', label: t('projects.filterInfrastructure') }
              ].map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.key);
                    handlePageChange(1);
                  }}
                  className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeCategory === cat.key
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {(() => {
            const totalPages = Math.ceil(filteredProjects.length / projectsPerPage) || 1;
            const startIndex = (currentPage - 1) * projectsPerPage;
            const currentProjects = filteredProjects.slice(startIndex, startIndex + projectsPerPage);

            return (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
                  {currentProjects.map((p, i) => (
                    <div
                      key={p.id || i}
                      onClick={() => setSelectedProject(p)}
                      className="group relative overflow-hidden rounded-xl bg-slate-950 cursor-pointer h-[300px] sm:h-[360px] flex flex-col justify-end"
                    >
                      <img
                        className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700 bg-slate-800"
                        src={getAssetUrl(p.img)}
                        alt={p.title}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1541888946425-d0fbb18f15f6?w=800&q=80';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/35 to-transparent" />

                      <div className="relative z-10 p-6 text-white space-y-1.5">
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                          {formatCategoryLabel(p.category)}
                        </span>
                        <h3 className="font-display text-lg sm:text-xl font-bold leading-snug text-white">
                          {translateText(p.title)}
                        </h3>
                        {(p.desc || p.fullDesc) && (
                          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                            {translateText(p.desc || p.fullDesc)}
                          </p>
                        )}
                        <div className="flex items-center justify-between text-[11px] text-slate-300 border-t border-white/15 pt-3 mt-2">
                          <span className="truncate pr-2">{translateText(p.location || 'Indonesia')}</span>
                          <span className="font-mono tabular-nums flex-shrink-0">{p.year}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
                      disabled={currentPage === 1}
                      className="px-3.5 py-2 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <FiChevronLeft size={15} />
                      <span className="hidden sm:inline">{t('projects.prev')}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      {[...Array(totalPages)].map((_, pageIdx) => {
                        const pageNum = pageIdx + 1;
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => handlePageChange(pageNum)}
                            className={`w-9 h-9 rounded-md text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                              currentPage === pageNum
                                ? 'bg-slate-950 text-white'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="px-3.5 py-2 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <span className="hidden sm:inline">{t('projects.next')}</span>
                      <FiChevronRight size={15} />
                    </button>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      </section>

      {/* === 06. CLIENT REVIEWS (CORPORATE DEEP BLUE + CLEAN WHITE CARDS) & PARTNER STRIP === */}
      <section id="clients" className="py-20 sm:py-24 lg:py-28 bg-[#0B1736] text-white overflow-hidden scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-300">
                {t('reviews.badge')}
              </span>
              <h2 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.12] tracking-tight">
                {resolveDynamicText(settings.clientsTitle, 'reviews.title')}
              </h2>
              <p className="text-blue-100/75 text-sm sm:text-base leading-relaxed">
                {resolveDynamicText(settings.clientsDesc, 'reviews.desc')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setReviewSuccessMsg('');
                setReviewModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm transition-colors self-start md:self-end cursor-pointer"
            >
              <FiEdit3 size={15} />
              <span>{t('reviews.btnWrite')}</span>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="bg-white/[0.04] border border-white/10 p-2.5 sm:p-3 rounded-xl flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <div className="relative flex-1 min-w-0">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
              <input
                type="text"
                value={reviewSearchQuery}
                onChange={(e) => {
                  setReviewSearchQuery(e.target.value);
                  setReviewPage(1);
                }}
                placeholder={t('reviews.searchPlaceholder')}
                className="w-full bg-[#091229] border border-white/10 focus:border-blue-400 rounded-lg pl-10 pr-8 py-2 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none transition-colors"
              />
              {reviewSearchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setReviewSearchQuery('');
                    setReviewPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Reset Pencarian"
                >
                  <FiX size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="bg-[#091229] border border-white/10 p-1 rounded-lg flex items-center gap-1 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => {
                    setReviewRatingFilter('All');
                    setReviewPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    reviewRatingFilter === 'All'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {t('reviews.filterAllRating')}
                </button>
                {[5, 4, 3].map((stars) => (
                  <button
                    key={stars}
                    type="button"
                    onClick={() => {
                      setReviewRatingFilter(stars);
                      setReviewPage(1);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      reviewRatingFilter === stars
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span>{stars}</span>
                    <FaStar size={11} className="text-amber-400" />
                  </button>
                ))}
              </div>

              <select
                value={reviewCategoryFilter}
                onChange={(e) => {
                  setReviewCategoryFilter(e.target.value);
                  setReviewPage(1);
                }}
                aria-label="Filter Kategori Proyek"
                className="bg-[#091229] border border-white/10 rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-blue-400 cursor-pointer w-full sm:w-auto"
              >
                <option value="All" className="bg-[#0B1736] text-white">{lang === 'EN' ? 'All Project Types' : 'Semua Jenis Proyek'}</option>
                <option value="Residensial" className="bg-[#0B1736] text-white">{lang === 'EN' ? 'Residential' : 'Residensial'}</option>
                <option value="Komersial" className="bg-[#0B1736] text-white">{lang === 'EN' ? 'Commercial' : 'Komersial'}</option>
                <option value="Industri" className="bg-[#0B1736] text-white">{lang === 'EN' ? 'Industrial' : 'Industri'}</option>
                <option value="Infrastruktur" className="bg-[#0B1736] text-white">{lang === 'EN' ? 'Infrastructure' : 'Infrastruktur'}</option>
                <option value="Renovasi" className="bg-[#0B1736] text-white">{lang === 'EN' ? 'Renovation' : 'Renovasi'}</option>
              </select>

              {(reviewCategoryFilter !== 'All' || reviewRatingFilter !== 'All' || reviewSearchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setReviewCategoryFilter('All');
                    setReviewRatingFilter('All');
                    setReviewSearchQuery('');
                    setReviewPage(1);
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-blue-200 hover:text-white hover:bg-white/10 border border-white/15 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* 3-Card Paged Showcase (Clean Straight Architectural Cards) */}
          {(() => {
            const filteredReviews = reviews.filter((rev) => {
              const matchesCat = reviewCategoryFilter === 'All' ||
                (rev.projectType && rev.projectType.toLowerCase().includes(reviewCategoryFilter.toLowerCase()));
              const matchesRating = reviewRatingFilter === 'All' || (Number(rev.rating) || 5) === reviewRatingFilter;
              const q = reviewSearchQuery.toLowerCase().trim();
              const matchesSearch = !q ||
                (rev.name && rev.name.toLowerCase().includes(q)) ||
                (rev.company && rev.company.toLowerCase().includes(q)) ||
                (rev.role && rev.role.toLowerCase().includes(q)) ||
                (rev.review && rev.review.toLowerCase().includes(q)) ||
                (rev.projectType && rev.projectType.toLowerCase().includes(q));
              return matchesCat && matchesRating && matchesSearch;
            });

            const totalReviewPages = Math.max(1, Math.ceil(filteredReviews.length / reviewsPerPage));
            const safeReviewPage = Math.min(reviewPage, totalReviewPages);
            const currentReviews = filteredReviews.slice((safeReviewPage - 1) * reviewsPerPage, safeReviewPage * reviewsPerPage);

            if (filteredReviews.length === 0) {
              return (
                <div className="bg-white/[0.04] border border-white/10 rounded-xl p-10 text-center space-y-3 max-w-lg mx-auto">
                  <p className="text-sm font-medium text-white">{t('reviews.empty')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setReviewSearchQuery('');
                      setReviewCategoryFilter('All');
                      setReviewRatingFilter('All');
                      setReviewPage(1);
                    }}
                    className="px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-md transition-colors cursor-pointer"
                  >
                    {lang === 'EN' ? 'Reset Filters' : 'Reset Filter'}
                  </button>
                </div>
              );
            }

            return (
              <div className="space-y-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${safeReviewPage}-${reviewCategoryFilter}-${reviewRatingFilter}-${reviewSearchQuery}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className={`grid grid-cols-1 ${
                      currentReviews.length === 1
                        ? 'sm:grid-cols-1 max-w-lg mx-auto'
                        : currentReviews.length === 2
                          ? 'md:grid-cols-2 max-w-4xl mx-auto'
                          : 'md:grid-cols-2 lg:grid-cols-3'
                    } gap-6 items-stretch`}
                  >
                    {currentReviews.map((rev, idx) => {
                      const starCount = Math.min(5, Math.max(1, Number(rev.rating) || 5));

                      return (
                        <div
                          key={rev.id || idx}
                          className="bg-white text-slate-900 rounded-xl p-6 sm:p-7 border border-slate-200/80 shadow-lg shadow-slate-950/20 flex flex-col justify-between"
                        >
                          <div className="space-y-4">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <div className="flex items-center gap-0.5 text-amber-500">
                                  {[...Array(starCount)].map((_, i) => (
                                    <FaStar key={i} size={13} />
                                  ))}
                                </div>
                                <span className="text-xs font-bold text-slate-800 tabular-nums">
                                  {starCount.toFixed(1)}
                                </span>
                              </div>
                              {rev.projectType && (
                                <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded">
                                  {translateText(rev.projectType)}
                                </span>
                              )}
                            </div>

                            <p className="text-sm text-slate-700 leading-relaxed line-clamp-5">
                              "{translateText(rev.review)}"
                            </p>
                          </div>

                          <div className="flex items-center gap-3.5 pt-5 mt-5 border-t border-slate-100">
                            <div className="w-11 h-11 rounded-full overflow-hidden bg-slate-100 ring-1 ring-slate-200 flex items-center justify-center flex-shrink-0">
                              {rev.avatar ? (
                                <img
                                  src={getAssetUrl(rev.avatar)}
                                  alt={rev.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                                    const fallback = e.currentTarget.nextElementSibling as HTMLElement | null;
                                    if (fallback) fallback.style.display = 'flex';
                                  }}
                                />
                              ) : null}
                              <div
                                style={{ display: rev.avatar ? 'none' : 'flex' }}
                                className="w-full h-full bg-blue-700 text-white font-bold text-sm items-center justify-center"
                              >
                                {rev.name ? rev.name.charAt(0).toUpperCase() : 'K'}
                              </div>
                            </div>

                            <div className="min-w-0 flex-1">
                              <h4 className="font-display text-sm font-bold text-slate-950 truncate">
                                {rev.name}
                              </h4>
                              <p className="text-xs text-slate-500 truncate">
                                {rev.role ? `${translateText(rev.role)}, ` : ''}
                                {rev.company || (lang === 'EN' ? 'Private Client' : 'Klien Privat')}
                              </p>
                              {rev.date && (
                                <span className="block text-[11px] text-slate-400 mt-0.5">{rev.date}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>

                {/* Carousel Controls */}
                {totalReviewPages > 1 && (
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-1.5">
                      {Array.from({ length: totalReviewPages }).map((_, i) => {
                        const pageNum = i + 1;
                        const active = safeReviewPage === pageNum;
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => handleReviewPageChange(pageNum)}
                            aria-label={`${t('reviews.page')} ${pageNum}`}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              active ? 'w-8 bg-blue-400' : 'w-2 bg-white/25 hover:bg-white/50'
                            }`}
                          />
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-blue-200/80 tabular-nums mr-1">
                        {safeReviewPage} / {totalReviewPages}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleReviewPageChange(Math.max(safeReviewPage - 1, 1))}
                        disabled={safeReviewPage === 1}
                        aria-label={t('reviews.prev')}
                        className="w-9 h-9 rounded-md bg-white/10 border border-white/15 text-white hover:bg-blue-600 hover:border-blue-500 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <FiChevronLeft size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewPageChange(Math.min(safeReviewPage + 1, totalReviewPages))}
                        disabled={safeReviewPage === totalReviewPages}
                        aria-label={t('reviews.next')}
                        className="w-9 h-9 rounded-md bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <FiChevronRight size={17} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Partner Logos Ticker */}
          <div className="space-y-5 pt-10 border-t border-white/10">
            <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-200/70">
              {resolveDynamicText(settings.clientsTickerTitle, 'reviews.trustedBy')}
            </p>
            <div className="relative">
              <div className="flex gap-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_12%,white_88%,transparent)]">
                <div className="flex gap-5 animate-[scroll_34s_linear_infinite] min-w-max">
                  {[...clients, ...clients].map((client, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 bg-white/[0.04] border border-white/10 rounded-lg px-4 py-2.5 flex-shrink-0"
                    >
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-blue-800 border border-white/15 flex items-center justify-center flex-shrink-0">
                        {client.logo || client.image ? (
                          <img
                            src={getAssetUrl(client.logo || client.image)}
                            alt={client.name}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.currentTarget as HTMLElement).style.display = 'none';
                              const parent = e.currentTarget.parentElement;
                              if (parent) {
                                parent.classList.add('flex', 'items-center', 'justify-center');
                                const span = document.createElement('span');
                                span.className = 'text-[10px] font-bold text-white';
                                span.innerText = client.abbr || (client.name ? client.name.charAt(0) : 'K');
                                parent.appendChild(span);
                              }
                            }}
                          />
                        ) : (
                          <span className="text-[10px] font-bold text-white leading-none text-center">
                            {client.abbr || (client.name ? client.name.charAt(0) : 'K')}
                          </span>
                        )}
                      </div>
                      <span className="text-xs sm:text-sm font-medium text-slate-200 whitespace-nowrap">{client.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* === 07. CONTACT BANNER === */}
      <section id="contact" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 overflow-hidden scroll-mt-24 bg-[#0B1120]">
        <div className="absolute inset-0 z-0">
          {settings.contactBgType === 'video' && settings.contactVideo ? (
            getYouTubeEmbedId(settings.contactVideo) ? (
              <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none flex items-center justify-center">
                <iframe
                  src={`https://www.youtube.com/embed/${getYouTubeEmbedId(settings.contactVideo)}?autoplay=1&mute=1&loop=1&playlist=${getYouTubeEmbedId(settings.contactVideo)}&controls=0&showinfo=0&rel=0&modestbranding=1&disablekb=1&playsinline=1`}
                  title="Contact Background Video"
                  className="w-[100vw] h-[56.25vw] min-h-full min-w-[177.77vh] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              </div>
            ) : (
              <video
                src={settings.contactVideo}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            )
          ) : (
            <img
              src={getAssetUrl(settings.contactImage, '/galery/WhatsApp Image 2026-07-01 at 23.38.37.jpeg')}
              alt="Construction site"
              className="w-full h-full object-cover"
            />
          )}
          <div
            className="absolute inset-0 bg-[#0B1120] transition-opacity duration-300"
            style={{
              opacity: (settings.contactOverlayOpacity !== undefined && settings.contactOverlayOpacity !== '')
                ? Number(settings.contactOverlayOpacity) / 100
                : 0.35
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120]/85 via-transparent to-[#0B1120]/60 pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-5">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-300">
            {t('contact.badge')}
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.12] tracking-tight">
            {resolveDynamicText(settings.contactTitle, 'contact.title')}
          </h2>
          <p className="text-slate-200 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            {resolveDynamicText(settings.contactDesc, 'contact.desc')}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-4">
            <a
              href={`https://wa.me/${settings.whatsappNumber || '6281234567890'}?text=Halo%20${encodeURIComponent(settings.companyName || 'Raya Konstruksi Jaya')},%20saya%20tertarik%20untuk%20konsultasi%20proyek.`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3.5 px-6 rounded-md transition-colors text-sm cursor-pointer"
            >
              <FaWhatsapp className="text-lg" />
              <span>{t('contact.btnWa')}</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setEmailModalSubject(`Konsultasi Rencana Proyek - ${settings.companyName || 'Raya Konstruksi Jaya'}`);
                setEmailModalBody(`Halo Tim ${settings.companyName || 'Raya Konstruksi Jaya'},\n\nSaya tertarik untuk berkonsultasi mengenai rencana proyek saya.\nMohon informasi lebih lanjut mengenai tahapan, estimasi biaya, dan jadwal pengerjaan.\n\nTerima kasih.`);
                setIsEmailModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2.5 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold py-3.5 px-6 rounded-md transition-colors backdrop-blur-xs text-sm cursor-pointer"
            >
              <FiMail className="text-base" />
              <span>{t('contact.btnEmail')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* === MODALS === */}

      {/* Review Submission Modal */}
      <AnimatePresence>
        {reviewModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setReviewModalOpen(false)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            />

            <motion.div
              initial={{ scale: 0.96, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 16, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl z-10 overflow-hidden max-h-[92vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-md bg-slate-950/50 hover:bg-slate-950/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Tutup"
              >
                <FiX size={16} />
              </button>

              <div className="relative h-32 sm:h-36 w-full overflow-hidden bg-slate-900">
                <img
                  src={getAssetUrl(settings.popupImage, 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&q=80')}
                  alt="Construction"
                  className="w-full h-full object-cover opacity-75"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&q=80';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/30 to-transparent" />
                <div className="absolute bottom-3 left-6 right-6">
                  <span className="text-blue-700 font-semibold uppercase tracking-[0.18em] text-[10px]">{t('modal.subtitle')}</span>
                  <h3 className="font-display text-xl font-bold text-slate-950">{t('modal.title')}</h3>
                </div>
              </div>

              <div className="px-6 pb-6 pt-3">
                <p className="text-xs text-slate-500 mb-4">{t('modal.desc')}</p>

                {reviewSuccessMsg ? (
                  <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-xl text-center space-y-3">
                    <p className="text-sm font-semibold text-emerald-800">{reviewSuccessMsg}</p>
                    <button
                      type="button"
                      onClick={() => setReviewModalOpen(false)}
                      className="px-5 py-2 rounded-md bg-emerald-600 text-white font-semibold text-xs cursor-pointer"
                    >
                      {lang === 'EN' ? 'Close' : 'Tutup'}
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newReview.name || !newReview.review) {
                        alert(lang === 'EN' ? 'Please fill in your Name and Review' : 'Silakan isi Nama dan Ulasan Anda');
                        return;
                      }
                      setReviewSubmitting(true);
                      try {
                        const res = await fetch(`${API_BASE}/api/reviews`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify(newReview)
                        });
                        const result = await res.json();
                        if (result.success) {
                          setReviews(prev => [result.review, ...prev]);
                          setReviewSuccessMsg(lang === 'EN' ? 'Thank you. Your review has been submitted.' : 'Terima kasih. Ulasan Anda berhasil ditambahkan.');
                          setNewReview({
                            name: '',
                            company: '',
                            role: '',
                            projectType: 'Residensial',
                            rating: 5,
                            review: ''
                          });
                        } else {
                          alert(result.error || (lang === 'EN' ? 'Failed to submit review' : 'Gagal mengirim ulasan'));
                        }
                      } catch {
                        alert(lang === 'EN' ? 'An error occurred while submitting review' : 'Terjadi kesalahan saat mengirim ulasan');
                      } finally {
                        setReviewSubmitting(false);
                      }
                    }}
                    className="space-y-3.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">{t('modal.nameLabel')}</label>
                        <input
                          type="text"
                          required
                          value={newReview.name}
                          onChange={(e) => setNewReview({ ...newReview, name: e.target.value })}
                          placeholder={lang === 'EN' ? 'e.g., John Smith' : 'Contoh: Ir. Hendra'}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">{t('modal.companyLabel')}</label>
                        <input
                          type="text"
                          value={newReview.company}
                          onChange={(e) => setNewReview({ ...newReview, company: e.target.value })}
                          placeholder={lang === 'EN' ? 'e.g., Apex Corp' : 'Contoh: PT Bangun Mandiri'}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">{t('modal.roleLabel')}</label>
                        <input
                          type="text"
                          value={newReview.role}
                          onChange={(e) => setNewReview({ ...newReview, role: e.target.value })}
                          placeholder={lang === 'EN' ? 'e.g., Project Owner' : 'Contoh: Project Owner'}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">{t('modal.typeLabel')}</label>
                        <select
                          value={newReview.projectType}
                          onChange={(e) => setNewReview({ ...newReview, projectType: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-600"
                        >
                          <option value="Residensial">{lang === 'EN' ? 'Residential' : 'Residensial'}</option>
                          <option value="Komersial">{lang === 'EN' ? 'Commercial' : 'Komersial'}</option>
                          <option value="Industri">{lang === 'EN' ? 'Industrial' : 'Industri'}</option>
                          <option value="Infrastruktur">{lang === 'EN' ? 'Infrastructure' : 'Infrastruktur'}</option>
                          <option value="Renovasi">{lang === 'EN' ? 'Renovation' : 'Renovasi'}</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">{t('modal.ratingLabel')}</label>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setNewReview({ ...newReview, rating: star })}
                            className="p-1 focus:outline-none cursor-pointer"
                          >
                            <FaStar size={20} className={star <= newReview.rating ? 'text-amber-400' : 'text-slate-200'} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">{t('modal.reviewLabel')}</label>
                      <textarea
                        required
                        rows={3}
                        value={newReview.review}
                        onChange={(e) => setNewReview({ ...newReview, review: e.target.value })}
                        placeholder={lang === 'EN' ? 'Share your experience with workmanship, timeline, and coordination...' : 'Ceritakan pengalaman kerja sama, ketepatan jadwal, dan hasil pengerjaan...'}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="w-full py-3 rounded-md bg-blue-700 hover:bg-blue-600 text-white font-semibold text-sm transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                    >
                      <FiStar size={15} />
                      <span>{reviewSubmitting ? t('modal.submitting') : t('modal.submitBtn')}</span>
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Project Detail Lightbox Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 md:p-8"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 16 }}
              className="bg-white text-slate-900 border border-slate-200 max-w-4xl w-full rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 relative max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="absolute top-3.5 right-3.5 z-10 bg-slate-950/60 hover:bg-slate-950 text-white p-2 rounded-md transition-colors cursor-pointer"
                aria-label="Tutup"
              >
                <FiX size={18} />
              </button>

              <div className="h-56 md:h-auto relative bg-slate-900">
                <img
                  src={getAssetUrl(selectedProject.img)}
                  alt={selectedProject.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1541888946425-d0fbb18f15f6?w=800&q=80';
                  }}
                />
              </div>

              <div className="p-6 sm:p-8 md:p-10 flex flex-col justify-between space-y-6 overflow-y-auto max-h-[58vh] md:max-h-[85vh]">
                <div className="space-y-3">
                  <span className="text-blue-700 font-semibold uppercase tracking-[0.18em] text-[11px]">
                    {t('projects.detailsHeader')} · {formatCategoryLabel(selectedProject.category)}
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 leading-tight">
                    {translateText(selectedProject.title)}
                  </h3>
                  {selectedProject.fullDesc && (
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {translateText(selectedProject.fullDesc)}
                    </p>
                  )}
                </div>

                {(selectedProject.client || selectedProject.budget || selectedProject.location || selectedProject.duration || selectedProject.year) && (
                  <div className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-5">
                    {selectedProject.client && (
                      <div>
                        <span className="block text-[10px] font-semibold uppercase text-slate-400 tracking-wider">{t('projects.client')}</span>
                        <span className="text-sm font-semibold text-slate-900">{translateText(selectedProject.client)}</span>
                      </div>
                    )}
                    {selectedProject.budget && (
                      <div>
                        <span className="block text-[10px] font-semibold uppercase text-slate-400 tracking-wider">{t('projects.budget')}</span>
                        <span className="text-sm font-semibold text-blue-700">{selectedProject.budget}</span>
                      </div>
                    )}
                    {selectedProject.location && (
                      <div className="flex items-start gap-2 pt-1">
                        <FiMapPin className="text-blue-700 mt-0.5 flex-shrink-0" size={14} />
                        <div>
                          <span className="block text-[10px] font-semibold uppercase text-slate-400 tracking-wider">{t('projects.location')}</span>
                          <span className="text-sm font-semibold text-slate-900">{translateText(selectedProject.location)}</span>
                        </div>
                      </div>
                    )}
                    {(selectedProject.duration || selectedProject.year) && (
                      <div className="flex items-start gap-2 pt-1">
                        <FiCalendar className="text-blue-700 mt-0.5 flex-shrink-0" size={14} />
                        <div>
                          <span className="block text-[10px] font-semibold uppercase text-slate-400 tracking-wider">
                            {selectedProject.duration ? t('projects.duration') : (lang === 'EN' ? 'Year' : 'Tahun')}
                          </span>
                          <span className="text-sm font-semibold text-slate-900">
                            {selectedProject.duration ? formatDurationLabel(selectedProject.duration) : selectedProject.year}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-2">
                  <a
                    href={`https://wa.me/${settings.whatsappNumber || '6281234567890'}?text=Halo%20${encodeURIComponent(settings.companyName || 'Raya Konstruksi Jaya')},%20saya%20ingin%20bertanya%20detail%20mengenai%20proyek%20${encodeURIComponent(selectedProject.title)}.`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 w-full bg-blue-700 hover:bg-blue-600 text-white font-semibold py-3 rounded-md text-sm transition-colors"
                  >
                    <FaWhatsapp size={16} />
                    <span>{t('projects.inquire')}</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Consultation Choice Modal */}
      <AnimatePresence>
        {consultService && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
              onClick={() => setConsultService(null)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[680px] bg-white rounded-2xl shadow-2xl overflow-hidden z-10 grid grid-cols-1 md:grid-cols-2"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setConsultService(null);
                }}
                aria-label="Tutup modal"
                className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-md bg-slate-950/45 hover:bg-slate-950/75 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <FiX size={16} />
              </button>

              <div className="p-7 sm:p-8 flex flex-col justify-center space-y-5 order-2 md:order-1">
                <div className="space-y-1.5">
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-700">
                    {consultService}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-slate-950 tracking-tight">
                    {lang === 'EN' ? 'Start Consultation' : 'Mulai Konsultasi'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600">
                    {t('consult.subtitle')}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <a
                    href={(() => {
                      const company = settings.companyName || 'Raya Konstruksi Jaya';
                      const waNum = (settings.whatsappNumber || '6281234567890').replace(/\D/g, '');
                      const template = t('consult.waTemplate')
                        .replace('{company}', company)
                        .replace('{service}', consultService || '');
                      return `https://wa.me/${waNum}?text=${encodeURIComponent(template)}`;
                    })()}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setConsultService(null)}
                    className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors no-underline cursor-pointer"
                  >
                    <FaWhatsapp size={17} />
                    <span>{t('consult.viaWa')}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      const company = settings.companyName || 'Raya Konstruksi Jaya';
                      const cleanEmail = settings.emailAddress || 'contact@rayakonstruksi.com';
                      const subject = t('consult.emailSubject')
                        .replace('{service}', consultService || '')
                        .replace('{company}', company);
                      const body = t('consult.emailBody')
                        .replace(/\{company\}/g, company)
                        .replace(/\{service\}/g, consultService || '');
                      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(cleanEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                      window.open(gmailUrl, '_blank', 'noopener,noreferrer');
                      setConsultService(null);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-md bg-slate-950 hover:bg-slate-800 text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    <FiMail size={15} />
                    <span>{t('consult.viaEmail')}</span>
                  </button>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-[11px] text-slate-400">
                  <span>{lang === 'ID' ? 'Respon 1x24 jam' : 'Response within 24h'}</span>
                  <button
                    type="button"
                    onClick={() => setConsultService(null)}
                    className="font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    {lang === 'EN' ? 'Cancel' : 'Batal'}
                  </button>
                </div>
              </div>

              <div className="relative h-48 md:h-auto md:min-h-[320px] w-full overflow-hidden bg-slate-200 order-1 md:order-2">
                <img
                  src={getAssetUrl(settings.popupImage, 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80')}
                  alt="Construction"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80';
                  }}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Fullscreen Video Lightbox */}
      <AnimatePresence>
        {isVideoFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 md:p-8"
            onClick={closeFullscreen}
          >
            <div
              className="w-full max-w-6xl mx-auto flex items-center justify-between pb-3 border-b border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-blue-300 tracking-wider uppercase">
                  {lang === 'EN' ? 'Project Documentation' : 'Dokumentasi Proyek'}
                </span>
                <span className="hidden sm:inline text-white/30">|</span>
                <h3 className="hidden sm:block text-white font-semibold text-sm truncate max-w-md">
                  {settings.companyName || 'Raya Konstruksi Jaya'}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeFullscreen}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white/10 hover:bg-white/20 text-white font-medium text-xs border border-white/15 transition-colors cursor-pointer"
                >
                  <FiMinimize size={14} />
                  <span>{lang === 'EN' ? 'Minimize' : 'Perkecil'}</span>
                </button>
                <button
                  type="button"
                  onClick={closeFullscreen}
                  className="p-2 rounded-md bg-white/10 hover:bg-red-600 text-white transition-colors border border-white/15 cursor-pointer"
                  aria-label="Tutup"
                >
                  <FiX size={16} />
                </button>
              </div>
            </div>

            <div
              className="flex-1 flex items-center justify-center w-full max-w-6xl mx-auto my-auto py-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-white/10 bg-black">
                <video
                  ref={fullscreenVideoRef}
                  src={getAboutVideoSrc()}
                  autoPlay
                  controls
                  loop
                  playsInline
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            <div
              className="w-full max-w-6xl mx-auto pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-white/60"
              onClick={(e) => e.stopPropagation()}
            >
              <p>
                {lang === 'EN'
                  ? 'Press ESC or click Close to return to the page.'
                  : 'Tekan ESC atau klik Tutup untuk kembali ke halaman.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  closeFullscreen();
                  setIsVideoMini(true);
                }}
                className="text-blue-300 hover:text-white font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <FiMinimize size={13} />
                <span>{lang === 'EN' ? 'Mini Floating Player' : 'Beralih ke Pemutar Mini'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Mini Video Player */}
      <AnimatePresence>
        {isVideoMini && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.92 }}
            className="fixed bottom-24 right-5 sm:right-8 z-50 w-72 sm:w-80 rounded-xl overflow-hidden shadow-2xl border border-white/15 bg-slate-950"
          >
            <div className="flex items-center justify-between px-3 py-2 bg-slate-900 border-b border-white/10 text-white text-xs">
              <span className="font-semibold truncate">
                {lang === 'EN' ? 'Mini Player' : 'Pemutar Mini'}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsVideoMini(false);
                    openFullscreen();
                  }}
                  className="p-1.5 hover:bg-white/15 rounded text-white transition-colors cursor-pointer"
                  aria-label="Layar Penuh"
                >
                  <FiMaximize size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsVideoMini(false)}
                  className="p-1.5 hover:bg-red-600 rounded text-white transition-colors cursor-pointer"
                  aria-label="Tutup"
                >
                  <FiX size={14} />
                </button>
              </div>
            </div>

            <div className="relative aspect-video bg-black group">
              <video
                src={getAboutVideoSrc()}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              <div
                onClick={() => {
                  setIsVideoMini(false);
                  openFullscreen();
                }}
                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
              >
                <span className="bg-blue-600 text-white text-[11px] font-semibold px-3 py-1.5 rounded-md flex items-center gap-1.5">
                  <FiMaximize size={11} /> {lang === 'EN' ? 'Full Screen' : 'Perbesar'}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Email Contact Modal */}
      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        emailAddress={settings.emailAddress || 'contact@rayakonstruksi.com'}
        companyName={settings.companyName || 'Raya Konstruksi Jaya'}
        defaultSubject={emailModalSubject || `Konsultasi Proyek - ${settings.companyName || 'Raya Konstruksi Jaya'}`}
        defaultBody={emailModalBody || `Halo Tim ${settings.companyName || 'Raya Konstruksi Jaya'},\n\nSaya ingin berkonsultasi mengenai kebutuhan proyek saya.\n\nTerima kasih.`}
        popupImage={getAssetUrl(settings.popupImage, 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80')}
      />
    </div>
  );
};

export default Home;
