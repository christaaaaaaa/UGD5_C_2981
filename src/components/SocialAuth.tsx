'use client';

import { FaCheck, FaFacebook, FaGithub, FaGoogle } from 'react-icons/fa';
import { toast } from 'react-toastify';

const SocialAuth = () => {
  const handleSocialLogin = (provider: string) => {
    toast.info(`${provider} login berhasil!`, {
      position: 'top-right',
      icon: <FaCheck className="text-emerald-400" />,
    });
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-white px-3 text-slate-500">Atau masuk dengan</span>
        </div>
      </div>

      <div className="flex justify-center gap-5">
        <button
          type="button"
          onClick={() => handleSocialLogin('Google')}
          className="rounded-full bg-slate-100 p-3 transition hover:bg-slate-200"
        >
          <FaGoogle className="text-xl text-red-600" />
        </button>

        <button
          type="button"
          onClick={() => handleSocialLogin('GitHub')}
          className="rounded-full bg-slate-100 p-3 transition hover:bg-slate-200"
        >
          <FaGithub className="text-xl text-slate-800" />
        </button>

        <button
          type="button"
          onClick={() => handleSocialLogin('Facebook')}
          className="rounded-full bg-slate-100 p-3 transition hover:bg-slate-200"
        >
          <FaFacebook className="text-xl text-blue-600" />
        </button>
      </div>
    </div>
  );
};

export default SocialAuth;