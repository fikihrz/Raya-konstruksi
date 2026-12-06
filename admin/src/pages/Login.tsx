import React, { useState, useEffect } from 'react';
import { FiCheck, FiArrowLeft, FiAlertCircle, FiEye, FiEyeOff } from 'react-icons/fi';
import { useNavigate, useSearchParams } from 'react-router-dom';

const API = window.location.hostname === 'localhost' ? 'http://localhost:3000' : 'https://backend-three-beta-90.vercel.app';

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [view, setView] = useState<'login' | 'forgot' | 'verify_pin' | 'success'>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [resetEmail, setResetEmail] = useState('');
  const [pin, setPin] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [error, setError] = useState('');
  const [sessionMsg, setSessionMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const reason = searchParams.get('reason');
    if (reason === 'session_invalidated') {
      setSessionMsg('Sesi Anda diakhiri karena akun ini masuk dari perangkat lain.');
    } else if (reason === 'session_expired') {
      setSessionMsg('Sesi Anda telah berakhir. Silakan masuk kembali.');
    }
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Email atau password salah');
        setLoading(false);
        return;
      }

      localStorage.setItem('admin_token', data.token);
      localStorage.setItem('admin_user', JSON.stringify(data.user));
      navigate('/');
    } catch {
      setError('Gagal menghubungi server autentikasi');
    }
    setLoading(false);
  };

  const handleRequestPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) return;
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail })
      });
      const data = await res.json();
      if (data.success) {
        setView('verify_pin');
      } else {
        setError(data.error || 'Gagal mengirim kode pemulihan');
      }
    } catch {
      setError('Gagal menghubungi server');
    }
    setLoading(false);
  };

  const handleResetPasswordWithPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resetEmail,
          pin,
          newPassword
        })
      });
      const data = await res.json();

      if (data.success) {
        setSuccessMsg('Password berhasil diperbarui. Silakan login kembali.');
        setView('success');
      } else {
        setError(data.error || 'Kode PIN salah atau gagal mereset');
      }
    } catch {
      setError('Gagal memproses reset password');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen w-full bg-[#0B1120] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[920px] rounded-[24px] overflow-hidden shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)] bg-[#0B1736] border border-white/10 grid grid-cols-1 md:grid-cols-12 md:min-h-[550px]">
        {/* LEFT PANEL: Full-Bleed Architectural Photo + Smooth S-Wave Divider */}
        <div className="relative md:col-span-7 min-h-[200px] md:min-h-full bg-slate-900 overflow-hidden flex flex-col justify-between p-6 sm:p-8 md:pr-24">
          <img
            src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85"
            alt="Arsitektur Modern PT Raya Konstruksi Jaya"
            className="absolute inset-0 w-full h-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/galery/WhatsApp Image 2026-07-01 at 23.39.20.jpeg';
            }}
          />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-white/85 via-white/40 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent pointer-events-none" />

          {/* Top-Left Brand Lockup (Pure Blue Transparent Logo, No White Box) */}
          <div className="relative z-10 flex items-center gap-3">
            <img
              src="/Profil.png"
              alt="Logo PT Raya Konstruksi Jaya"
              className="h-10 sm:h-11 w-auto object-contain flex-shrink-0"
            />
            <div>
              <p className="text-xs sm:text-sm font-extrabold tracking-wide uppercase leading-tight text-[#0A1A6E]">
                PT Raya Konstruksi Jaya
              </p>
              <p className="text-[11px] font-medium text-slate-700 mt-0.5">
                Admin Panel
              </p>
            </div>
          </div>

          {/* Bottom-Left Copyright (Desktop) */}
          <div className="hidden md:block relative z-10 text-[11px] text-white/75 leading-relaxed">
            <p>&copy; {new Date().getFullYear()} PT Raya Konstruksi Jaya</p>
            <p className="text-white/55">Internal CMS</p>
          </div>

          {/* Smooth Organic S-Wave (Desktop) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 600"
            preserveAspectRatio="none"
            className="hidden md:block absolute top-0 -right-[1px] h-full w-24 lg:w-28 pointer-events-none z-20"
          >
            <path
              d="M 10,0 C 26,155 110,245 92,375 C 80,465 62,535 52,600 L 120,600 L 120,0 Z"
              fill="#0B1736"
            />
          </svg>

          {/* Subtle Wave (Mobile) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 28"
            preserveAspectRatio="none"
            className="md:hidden absolute -bottom-[1px] left-0 w-full h-6 pointer-events-none z-20"
          >
            <path
              d="M 0,10 C 120,32 270,-4 400,16 L 400,28 L 0,28 Z"
              fill="#0B1736"
            />
          </svg>
        </div>

        {/* RIGHT PANEL: Clean Minimal Admin Login Form */}
        <div className="md:col-span-5 bg-[#0B1736] text-white flex flex-col justify-between px-7 sm:px-9 md:pl-4 md:pr-10 py-8 sm:py-10">
          <div className="my-auto w-full max-w-[300px] mx-auto">
            <div className="mb-6">
              <h1 className="text-2xl sm:text-[28px] font-bold text-white tracking-tight">
                {view === 'login' && 'Login'}
                {view === 'forgot' && 'Lupa Password'}
                {view === 'verify_pin' && 'Reset Password'}
                {view === 'success' && 'Berhasil'}
              </h1>
              <p className="text-xs text-slate-300/75 mt-1">
                {view === 'login' && 'Masuk ke panel admin website'}
                {view === 'forgot' && 'Masukkan email admin untuk kirim kode PIN.'}
                {view === 'verify_pin' && 'Masukkan kode 6 digit dan password baru.'}
                {view === 'success' && 'Password akun admin sudah diperbarui.'}
              </p>
            </div>

            {sessionMsg && (
              <div className="mb-4 px-3 py-2.5 bg-amber-500/15 border border-amber-400/30 rounded-xl text-amber-200 text-xs leading-relaxed">
                {sessionMsg}
              </div>
            )}

            {error && (
              <div className="mb-4 px-3 py-2.5 bg-rose-500/15 border border-rose-400/30 rounded-xl flex items-center gap-2 text-rose-200 text-xs">
                <FiAlertCircle className="flex-shrink-0" size={14} />
                <span>{error}</span>
              </div>
            )}

            {view === 'login' && (
              <form className="space-y-4" onSubmit={handleLogin}>
                <div>
                  <label className="block text-xs text-slate-200 mb-1.5">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#070F26] border border-white/10 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400/60 focus:outline-none transition-colors"
                    placeholder="Masukkan email admin"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-200 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#070F26] border border-white/10 focus:border-blue-500 rounded-xl px-3.5 pr-10 py-2.5 text-sm text-white placeholder-slate-400/60 focus:outline-none transition-colors"
                      placeholder="Masukkan password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                      aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                    >
                      {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                    </button>
                  </div>

                  <div className="flex justify-end mt-1.5">
                    <button
                      type="button"
                      onClick={() => { setView('forgot'); setError(''); }}
                      className="text-[11px] text-blue-400 hover:text-blue-300 underline underline-offset-2 transition-colors cursor-pointer"
                    >
                      Lupa password?
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-5 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    {loading ? 'Memverifikasi...' : 'Masuk Admin'}
                  </button>
                </div>

                <div className="pt-3 text-center space-y-1.5">
                  <p className="text-[11px] text-slate-300/65">
                    Akses terbatas untuk administrator terdaftar.
                  </p>
                  <a
                    href="https://www.rayakonstruksijaya.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-[11px] text-blue-400 hover:text-blue-300 underline underline-offset-2 transition-colors"
                  >
                    Kembali ke Website
                  </a>
                </div>
              </form>
            )}

            {view === 'forgot' && (
              <div className="space-y-4">
                <form onSubmit={handleRequestPin} className="space-y-4">
                  <div>
                    <label className="block text-xs text-slate-200 mb-1.5">Email Admin</label>
                    <input
                      type="email"
                      required
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full bg-[#070F26] border border-white/10 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400/60 focus:outline-none transition-colors"
                      placeholder="Masukkan email terdaftar"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-5 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    {loading ? 'Mengirim...' : 'Kirim Kode PIN'}
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => { setView('login'); setError(''); }}
                  className="w-full flex items-center justify-center gap-1.5 text-slate-300 hover:text-white text-xs py-1 transition-colors cursor-pointer"
                >
                  <FiArrowLeft size={13} /> Kembali ke Login
                </button>
              </div>
            )}

            {view === 'verify_pin' && (
              <div className="space-y-4">
                <form onSubmit={handleResetPasswordWithPin} className="space-y-4">
                  <div>
                    <label className="block text-xs text-slate-200 mb-1.5">Kode PIN 6-Digit</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      className="w-full bg-[#070F26] border border-white/10 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white font-mono tracking-[0.28em] text-center text-base placeholder-slate-400/50 focus:outline-none transition-colors"
                      placeholder="000000"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-200 mb-1.5">Password Baru</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-[#070F26] border border-white/10 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400/60 focus:outline-none transition-colors"
                      placeholder="Minimal 6 karakter"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-5 rounded-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => { setView('forgot'); setError(''); }}
                  className="w-full flex items-center justify-center gap-1.5 text-slate-300 hover:text-white text-xs py-1 transition-colors cursor-pointer"
                >
                  <FiArrowLeft size={13} /> Kirim Ulang / Ganti Email
                </button>
              </div>
            )}

            {view === 'success' && (
              <div className="text-center py-2 space-y-4">
                <div className="w-11 h-11 bg-emerald-500/20 text-emerald-300 rounded-full flex items-center justify-center mx-auto text-lg">
                  <FiCheck />
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">{successMsg}</p>
                <button
                  type="button"
                  onClick={() => { setView('login'); setError(''); }}
                  className="w-full py-2.5 px-5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  Masuk Sekarang
                </button>
              </div>
            )}
          </div>

          <div className="pt-6 text-center md:text-right text-[10px] text-slate-300/55">
            Kendala login? Hubungi Superadmin
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
