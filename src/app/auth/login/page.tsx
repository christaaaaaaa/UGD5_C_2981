'use client';

import Link from 'next/link';
import { type ChangeEvent, type FormEvent, useMemo, useState } from 'react';
import { FaEye, FaEyeSlash, FaSyncAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import AuthFormWrapper from '../../../components/AuthFormWrapper';
import SocialAuth from '../../../components/SocialAuth';

interface LoginFormData {
  email: string;
  password: string;
  captchaInput: string;
  rememberMe: boolean;
}

interface ErrorObject {
  email?: string;
  password?: string;
  captcha?: string;
}

const VALID_EMAIL = '2981@gmail.com';
const VALID_PASSWORD = '241712981';
const INITIAL_ATTEMPTS = 3;

const generateCaptcha = () => {
  const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let index = 0; index < 6; index += 1) {
    const randomCharacter = characters[Math.floor(Math.random() * characters.length)];
    result += index % 2 === 0 ? randomCharacter.toUpperCase() : randomCharacter;
  }
  return result;
};

const LoginPage = () => {
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    captchaInput: '',
    rememberMe: false,
  });
  const [errors, setErrors] = useState<ErrorObject>({});
  const [showPassword, setShowPassword] = useState(false);
  const [attempts, setAttempts] = useState(INITIAL_ATTEMPTS);
  const [captchaCode, setCaptchaCode] = useState(generateCaptcha());

  const signInDisabled = useMemo(() => attempts === 0, [attempts]);

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptcha());
    setFormData((previousState) => ({ ...previousState, captchaInput: '' }));
    setErrors((previousState) => ({ ...previousState, captcha: undefined }));
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = event.target;
    setFormData((previousState) => ({
      ...previousState,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setErrors((previousState) => ({ ...previousState, [name]: undefined }));
  };

  const handleFailedLogin = (newErrors: ErrorObject) => {
    setErrors(newErrors);
    setAttempts((previousAttempts) => {
      const nextAttempts = Math.max(0, previousAttempts - 1);
      if (nextAttempts === 0) {
        toast.error('Login gagal, kesempatan login habis.', { position: 'top-right' });
      } else {
        toast.error(`Login gagal. Sisa kesempatan: ${nextAttempts}`, {
          position: 'top-right',
        });
      }
      return nextAttempts;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (attempts === 0) {
      toast.error('Kesempatan login habis. Silakan reset kesempatan.', {
        position: 'top-right',
      });
      return;
    }

    const newErrors: ErrorObject = {};
    if (!formData.email.trim()) {
      newErrors.email = 'Email tidak boleh kosong';
    } else if (formData.email.trim().toLowerCase() !== VALID_EMAIL) {
      newErrors.email = `Email harus sesuai NPM: ${VALID_EMAIL}`;
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password tidak boleh kosong';
    } else if (formData.password !== VALID_PASSWORD) {
      newErrors.password = `Password harus sesuai NPM: ${VALID_PASSWORD}`;
    }

    if (!formData.captchaInput.trim()) {
      newErrors.captcha = 'Captcha belum diisi';
    } else if (formData.captchaInput !== captchaCode) {
      newErrors.captcha = 'Captcha salah';
    }

    if (Object.keys(newErrors).length > 0) {
      handleFailedLogin(newErrors);
      return;
    }

    document.cookie = `auth-session=true; path=/; max-age=${formData.rememberMe ? 604800 : 3600}; samesite=lax`;
    window.localStorage.setItem('auth-session', 'true');
    toast.success('Login berhasil!');
    window.location.assign('/home');
  };

  const resetAttempts = () => {
    if (attempts !== 0) {
      return;
    }

    setAttempts(INITIAL_ATTEMPTS);
    setErrors({});
    setFormData({
      email: '',
      password: '',
      captchaInput: '',
      rememberMe: false,
    });
    refreshCaptcha();
    toast.success('Kesempatan login berhasil direset!');
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center py-4">
      <AuthFormWrapper title="Login" subtitle={`Sisa kesempatan: ${attempts}`}>
        <form onSubmit={handleSubmit} className="space-y-6 w-full">
          <div className="space-y-3">
            <label htmlFor="email" className="text-sm font-semibold text-slate-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`auth-input ${errors.email ? 'auth-input-error' : ''}`}
              placeholder="Masukan email"
            />
            {errors.email ? <p className="auth-error">{errors.email}</p> : null}
          </div>

          <div className="space-y-3">
            <label htmlFor="password" className="text-sm font-semibold text-slate-700">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`auth-input pr-12 ${errors.password ? 'auth-input-error' : ''}`}
                placeholder="Masukan password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((previousState) => !previousState)}
                className="password-toggle"
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.password ? <p className="auth-error">{errors.password}</p> : null}

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-slate-300"
                />
                Ingat Saya
              </label>
              <Link href="/auth/login" className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                Forgot Password?
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-700">Captcha:</span>
              <span className="rounded-md bg-slate-100 px-4 py-2 font-mono text-lg font-bold text-slate-900">
                {captchaCode}
              </span>
              <button
                type="button"
                onClick={refreshCaptcha}
                className="rounded-full p-2 text-blue-600 transition hover:bg-blue-50"
                aria-label="Refresh captcha"
              >
                <FaSyncAlt />
              </button>
            </div>
            <input
              type="text"
              name="captchaInput"
              value={formData.captchaInput}
              onChange={handleChange}
              className={`auth-input ${errors.captcha ? 'auth-input-error' : ''}`}
              placeholder="Masukan captcha"
            />
            {errors.captcha ? <p className="auth-error">{errors.captcha}</p> : null}
          </div>

          <div className="space-y-3">
            <button
              type="submit"
              disabled={signInDisabled}
              className={`auth-primary-button ${signInDisabled ? 'auth-primary-button-disabled' : ''}`}
            >
              Sign In
            </button>

            <button
              type="button"
              disabled={attempts !== 0}
              onClick={resetAttempts}
              className={`auth-secondary-button ${attempts === 0 ? 'auth-secondary-button-active' : 'auth-secondary-button-disabled'}`}
            >
              Reset Kesempatan
            </button>
          </div>

          <SocialAuth />

          <p className="pt-1 text-center text-sm text-slate-600">
            Tidak punya akun?{' '}
            <Link href="/auth/register" className="font-semibold text-blue-600 hover:text-blue-700">
              Daftar
            </Link>
          </p>
        </form>
      </AuthFormWrapper>
    </div>
  );
};

export default LoginPage;