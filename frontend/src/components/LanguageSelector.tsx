import { useApp } from '../AppContext';

export const LanguageSelector = () => {
  const { language, setLanguage } = useApp();
  return (
    <select value={language} onChange={(event) => setLanguage(event.target.value as typeof language)} className="pill">
      <option value="pt-BR">PT-BR</option>
      <option value="en">EN</option>
      <option value="es">ES</option>
      <option value="zh-CN">简体中文</option>
    </select>
  );
};
