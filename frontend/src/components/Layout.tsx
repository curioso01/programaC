import { Link, Outlet } from 'react-router-dom';
import { useApp } from '../AppContext';
import { LanguageSelector } from './LanguageSelector';
import { t } from '../i18n';

export const Layout = () => {
  const { language, logout } = useApp();
  return (
    <div className="shell">
      <aside className="sidebar glass">
        <h1>BadBit Solver</h1>
        <p>{t(language, 'brand.subtitle')}</p>
        <nav>
          <Link to="/">{t(language, 'nav.dashboard')}</Link>
          <Link to="/import">{t(language, 'nav.import')}</Link>
          <Link to="/hands">{t(language, 'nav.hands')}</Link>
          <Link to="/settings">{t(language, 'nav.settings')}</Link>
        </nav>
      </aside>
      <main>
        <header className="topbar glass">
          <LanguageSelector />
          <button className="pill" onClick={logout}>{t(language, 'nav.logout')}</button>
        </header>
        <Outlet />
      </main>
    </div>
  );
};
