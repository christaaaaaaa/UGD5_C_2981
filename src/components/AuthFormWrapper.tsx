import type { ReactNode } from 'react';

interface AuthFormWrapperProps {
  title: string;
  children: ReactNode;
  subtitle?: string;
}

const AuthFormWrapper = ({ title, subtitle, children }: AuthFormWrapperProps) => {
  return (
    <div className="w-full max-w-md rounded-2xl bg-white p-10 shadow-2xl shadow-blue-900/20">
      <h2 className="text-center text-3xl font-bold text-slate-900">{title}</h2>
      {subtitle ? (
        <p className="mt-3 text-center text-sm text-slate-500">{subtitle}</p>
      ) : null}
      <div className="mt-6">{children}</div>
    </div>
  );
};

export default AuthFormWrapper;