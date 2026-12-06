import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiMail } from 'react-icons/fi';
import { useLanguage } from '../context/LanguageContext';

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  emailAddress: string;
  companyName?: string;
  defaultSubject?: string;
  defaultBody?: string;
  popupImage?: string;
}

export const EmailModal: React.FC<EmailModalProps> = ({
  isOpen,
  onClose,
  emailAddress,
  companyName = 'Raya Konstruksi Jaya',
  defaultSubject = 'Konsultasi Rencana Proyek',
  defaultBody = 'Halo Tim Raya Konstruksi Jaya,\n\nSaya ingin berkonsultasi mengenai rencana proyek saya.\nMohon informasi lebih lanjut mengenai tahapan, estimasi biaya, dan jadwal pengerjaan.\n\nTerima kasih.',
  popupImage
}) => {
  const { lang } = useLanguage();
  const cleanEmail = emailAddress || 'contact@rayakonstruksi.com';

  const handleSendEmail = () => {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(cleanEmail)}&su=${encodeURIComponent(defaultSubject)}&body=${encodeURIComponent(defaultBody)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    onClose();
  };

  if (!isOpen) return null;

  const defaultImg = 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80';
  const imgSrc = popupImage || defaultImg;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-[660px] bg-white rounded-2xl shadow-2xl z-10 overflow-hidden grid grid-cols-1 md:grid-cols-2"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-md bg-slate-950/45 hover:bg-slate-950/75 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label={lang === 'EN' ? 'Close' : 'Tutup'}
          >
            <FiX size={16} />
          </button>

          <div className="flex flex-col items-start justify-center text-left px-7 sm:px-8 py-9 order-2 md:order-1 space-y-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-700">
              {companyName}
            </span>
            <h3 className="font-display text-2xl font-bold text-slate-950 tracking-tight">
              {lang === 'EN' ? 'Send an Inquiry' : 'Kirim Email Penawaran'}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {lang === 'EN'
                ? 'Discuss project drawings, scope, and schedule directly with our estimator team.'
                : 'Diskusikan kebutuhan gambar kerja, estimasi biaya, dan jadwal proyek langsung bersama tim kami.'}
            </p>
            <p className="text-xs font-mono text-slate-500 break-all">{cleanEmail}</p>

            <button
              type="button"
              onClick={handleSendEmail}
              className="mt-2 inline-flex items-center gap-2 px-6 py-3 rounded-md bg-blue-700 hover:bg-blue-600 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <FiMail size={15} />
              <span>{lang === 'EN' ? 'Open Gmail Compose' : 'Buka Gmail'}</span>
            </button>
          </div>

          <div className="relative h-48 md:h-auto md:min-h-[310px] w-full overflow-hidden bg-slate-200 order-1 md:order-2">
            <img
              src={imgSrc}
              alt={companyName}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = defaultImg;
              }}
            />
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
