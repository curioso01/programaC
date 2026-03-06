import { FormEvent, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import { t } from '../i18n';
import { LanguageSelector } from '../components/LanguageSelector';

export const AuthPage = () => {
  const { token, login, language } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>('');

  if (token) return <Navigate to="/" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await login(email, password, mode);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="auth-bg">
      <form className="auth glass" onSubmit={submit}>
        <div className="auth-header"><h1>BadBit Solver</h1><LanguageSelector /></div>
        <p>{t(language, 'auth.title')}</p>
        <div className="tabs">
          <button type="button" onClick={() => setMode('login')}>{t(language, 'auth.login')}</button>
          <button type="button" onClick={() => setMode('register')}>{t(language, 'auth.register')}</button>
        </div>
        <input placeholder={t(language, 'auth.email')} value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder={t(language, 'auth.password')} type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <small>{error}</small>}
        <button type="submit">{t(language, 'auth.submit')}</button>
      </form>
    </div>
  );
};
