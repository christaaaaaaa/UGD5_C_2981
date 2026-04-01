'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { FaEye, FaEyeSlash, FaSyncAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import AuthFormWrapper from '../../../components/AuthFormWrapper';
import SocialAuth from '../../../components/SocialAuth';

type RegisterFormData = {
  username: string;
  email: string;
  nomorTelp: string;
  password: string;
  confirmPassword: string;
  captcha: string;
};

const generateCaptcha = () => {
  const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let index = 0; index < 6; index += 1) {
    const randomCharacter = characters[Math.floor(Math.random() * characters.length)];
    result += index % 2 === 0 ? randomCharacter.toUpperCase() : randomCharacter;
  }
  return result;
};

const calculatePasswordStrength = (password: string) => {
  return Math.min(
    (password.length > 7 ? 25 : 0) +
      (/[A-Z]/.test(password) ? 25 : 0) +
      (/[0-9]/.test(password) ? 25 : 0) +
      (/[^A-Za-z0-9]/.test(password) ? 25 : 0),
    100,
  );
};

const RegisterPage = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [captchaCode, setCaptchaCode] = useState(generateCaptcha());
  const [passwordStrength, setPasswordStrength] = useState(0);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<RegisterFormData>({
    defaultValues: {
      username: '',
      email: '',
      nomorTelp: '',
      password: '',
      confirmPassword: '',
      captcha: '',
    },
  });

  const passwordValue = useWatch({
    control,
    name: 'password',
    defaultValue: '',
  });
  useEffect(() => {
    setPasswordStrength(calculatePasswordStrength(passwordValue));
  }, [passwordValue]);

  const strengthBarColor = useMemo(() => {
    if (passwordStrength >= 75) {
      return 'bg-emerald-500';
    }
    if (passwordStrength >= 50) {
      return 'bg-amber-400';
    }
    if (passwordStrength > 0) {
      return 'bg-red-400';
    }
    return 'bg-slate-200';
  }, [passwordStrength]);

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptcha());
    setValue('captcha', '');
    clearErrors('captcha');
  };

  const onSubmit = (data: RegisterFormData) => {
    if (data.captcha !== captchaCode) {
      setError('captcha', {
        type: 'manual',
        message: 'Captcha harus sesuai dengan captcha yang ditampilkan',
      });
      toast.error('Register gagal, captcha tidak sesuai.');
      return;
    }

    toast.success('Register berhasil!');
    router.push('/auth/login');
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center py-4">
      <AuthFormWrapper title="Register">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 w-full">
          <div className="space-y-2">
            <label htmlFor="username" className="text-base font-semibold text-slate-700">
              Username <span className="text-xs font-normal text-slate-500">(3 - 8 karakter)</span>
            </label>
            <input
              id="username"
              {...register('username', {
                required: 'Username tidak boleh kosong',
                minLength: { value: 3, message: 'Username minimal 3 karakter' },
                maxLength: { value: 8, message: 'Username maksimal 8 karakter' },
              })}
              className={`auth-input ${errors.username ? 'auth-input-error' : ''}`}
              placeholder="Masukkan username"
            />
            {errors.username ? <p className="auth-error">{errors.username.message}</p> : null}
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-base font-semibold text-slate-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              {...register('email', {
                required: 'Email tidak boleh kosong',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.(com|net|co)$/i,
                  message: 'Email harus memiliki format yang valid (.com/.net/.co)',
                },
              })}
              className={`auth-input ${errors.email ? 'auth-input-error' : ''}`}
              placeholder="Masukkan email"
            />
            {errors.email ? <p className="auth-error">{errors.email.message}</p> : null}
          </div>

          <div className="space-y-2">
            <label htmlFor="nomorTelp" className="text-base font-semibold text-slate-700">
              Nomor Telepon
            </label>
            <input
              id="nomorTelp"
              type="tel"
              {...register('nomorTelp', {
                required: 'Nomor telepon tidak boleh kosong',
                minLength: { value: 10, message: 'Nomor telepon minimal 10 karakter' },
                pattern: { value: /^[0-9]+$/, message: 'Nomor telepon hanya boleh berisi angka' },
              })}
              onInput={(event) => {
                event.currentTarget.value = event.currentTarget.value.replace(/[^0-9]/g, '');
              }}
              className={`auth-input ${errors.nomorTelp ? 'auth-input-error' : ''}`}
              placeholder="Masukkan nomor telepon"
            />
            {errors.nomorTelp ? <p className="auth-error">{errors.nomorTelp.message}</p> : null}
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-base font-semibold text-slate-700">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                {...register('password', {
                  required: 'Password tidak boleh kosong',
                  minLength: { value: 8, message: 'Password minimal 8 karakter' },
                })}
                className={`auth-input pr-12 ${errors.password ? 'auth-input-error' : ''}`}
                placeholder="Masukkan password"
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
            <div className="h-2 overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-300 ${strengthBarColor}`}
                style={{ width: `${passwordStrength}%` }}
              ></div>
            </div>
            <p className="text-sm text-slate-500">Strength: {passwordStrength}%</p>
            {errors.password ? <p className="auth-error">{errors.password.message}</p> : null}
          </div>

          <div className="space-y-2">
            <label htmlFor="confirmPassword" className="text-base font-semibold text-slate-700">
              Konfirmasi Password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                {...register('confirmPassword', {
                  required: 'Konfirmasi password tidak boleh kosong',
                  validate: (value) =>
                    value === passwordValue || 'Konfirmasi password harus sama dengan password',
                })}
                className={`auth-input pr-12 ${errors.confirmPassword ? 'auth-input-error' : ''}`}
                placeholder="Masukkan konfirmasi password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((previousState) => !previousState)}
                className="password-toggle"
                aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi password' : 'Tampilkan konfirmasi password'}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.confirmPassword ? <p className="auth-error">{errors.confirmPassword.message}</p> : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-base font-semibold text-slate-700">Captcha:</span>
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
              {...register('captcha', { required: 'Captcha tidak boleh kosong' })}
              className={`auth-input ${errors.captcha ? 'auth-input-error' : ''}`}
              placeholder="Masukkan captcha"
            />
            {errors.captcha ? <p className="auth-error">{errors.captcha.message}</p> : null}
          </div>

          <button type="submit" className="auth-primary-button">
            Register
          </button>

          <SocialAuth />

          <p className="text-center text-sm text-slate-600">
            Sudah punya akun?{' '}
            <Link href="/auth/login" className="font-semibold text-blue-600 hover:text-blue-700">
              Login
            </Link>
          </p>
        </form>
      </AuthFormWrapper>
    </div>
  );
};

export default RegisterPage;
