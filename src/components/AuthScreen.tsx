import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AlyoLogo } from './WelcomeFlow';
import { loginUser, registerUser } from '../data/authStorage';

type AuthMode = 'choose' | 'register' | 'login';

interface AuthScreenProps {
  onAuthSuccess: () => void;
}

function scrollMainToTop() {
  const el = document.getElementById('app-content-box');
  if (el) el.scrollTop = 0;
  window.scrollTo(0, 0);
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>('choose');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    scrollMainToTop();
  }, [mode]);

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setError('');
    setBusy(false);
  };

  const goChoose = () => {
    resetForm();
    setMode('choose');
  };

  const submit = (kind: 'register' | 'login') => {
    setError('');
    setBusy(true);
    const result = kind === 'register' ? registerUser(email, password) : loginUser(email, password);
    setBusy(false);
    if (result.ok === false) {
      setError(result.error);
      return;
    }
    onAuthSuccess();
  };

  if (mode === 'choose') {
    return (
      <div className="flex flex-col flex-1 w-full px-5 pb-8 animate-fade-in" id="auth-gate">
        <div className="flex-1 flex flex-col justify-center items-center text-center pt-6">
          <AlyoLogo className="text-4xl mb-6" />
          <h1 className="text-[26px] leading-[32px] font-extrabold tracking-tight text-white max-w-[18ch]">
            Tu espacio en Alyo
          </h1>
          <p className="mt-3 text-sm text-zinc-400 font-medium leading-relaxed max-w-[30ch]">
            Creá una cuenta o ingresá para seguir tu plan.
          </p>
          <p className="mt-4 text-[11px] text-zinc-500 font-medium leading-relaxed max-w-[32ch]">
            Por ahora tus datos viven en este celular. No uses una contraseña real — es modo demo.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => {
              resetForm();
              setMode('register');
            }}
            className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary-hover text-brand-text-onaccent text-xs font-extrabold rounded-full transition-all cursor-pointer active:scale-[0.98]"
          >
            Crear cuenta
          </button>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setMode('login');
            }}
            className="w-full py-3.5 bg-transparent border border-brand-surface-light hover:border-brand-primary/40 text-white text-xs font-extrabold rounded-full transition-all cursor-pointer active:scale-[0.98]"
          >
            Ingresar
          </button>
        </div>
      </div>
    );
  }

  const isRegister = mode === 'register';

  return (
    <div className="flex flex-col flex-1 w-full px-5 pb-8 animate-fade-in" id="auth-form">
      <div className="pt-4 pb-2">
        <button
          type="button"
          onClick={goChoose}
          className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-all rounded-full border border-zinc-800 cursor-pointer"
          title="Volver"
        >
          <ArrowLeft size={16} />
        </button>
      </div>

      <div className="flex-1 flex flex-col justify-center max-w-full">
        <AlyoLogo className="text-3xl mb-5" />
        <h1 className="text-xl font-extrabold text-white tracking-tight">
          {isRegister ? 'Crear cuenta' : 'Ingresar'}
        </h1>
        <p className="mt-2 text-xs text-zinc-400 font-medium leading-relaxed">
          {isRegister
            ? 'Modo demo: no uses una contraseña real.'
            : 'Usá el email con el que creaste tu cuenta.'}
        </p>

        <form
          className="mt-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit(isRegister ? 'register' : 'login');
          }}
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest">Email</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-brand-surface border border-brand-surface-light text-sm text-white font-medium outline-none focus:border-brand-primary/50 placeholder:text-zinc-600"
              placeholder="tu@email.com"
              required
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest">
              Contraseña
            </span>
            <input
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-brand-surface border border-brand-surface-light text-sm text-white font-medium outline-none focus:border-brand-primary/50 placeholder:text-zinc-600"
              placeholder={isRegister ? 'Mínimo 4 caracteres' : 'Tu contraseña demo'}
              required
              minLength={4}
            />
          </label>

          {error ? (
            <p className="text-xs font-medium text-red-400/90" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3.5 mt-1 bg-brand-primary hover:bg-brand-primary-hover disabled:opacity-60 text-brand-text-onaccent text-xs font-extrabold rounded-full transition-all cursor-pointer active:scale-[0.98]"
          >
            {isRegister ? 'Crear e ingresar' : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  );
}
