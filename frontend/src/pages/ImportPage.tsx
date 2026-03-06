import { ChangeEvent, useState } from 'react';
import { api } from '../api';
import { useApp } from '../AppContext';
import { t } from '../i18n';

export const ImportPage = () => {
  const { language } = useApp();
  const [rawText, setRawText] = useState('');
  const [result, setResult] = useState<string>('');

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawText(text);
  };

  const submit = async () => {
    const source = rawText.includes('\n') ? 'paste' : 'file';
    const response = await api.importHands(source, rawText);
    setResult(`Session ${response.sessionId} | ${response.handCount} hands | ${response.platform}`);
  };

  return (
    <section>
      <h2>{t(language, 'import.title')}</h2>
      <div className="card glass">
        <input type="file" accept=".txt" onChange={onFile} />
        <textarea rows={12} placeholder={t(language, 'import.paste')} value={rawText} onChange={(e) => setRawText(e.target.value)} />
        <button onClick={submit}>{t(language, 'import.submit')}</button>
        {result && <small>{result}</small>}
      </div>
    </section>
  );
};
