import { useState } from 'react';
import { useApp } from '../AppContext';
import { t } from '../i18n';

export const OnboardingModal = () => {
  const { language, preferences, updatePreferences } = useApp();
  const [step, setStep] = useState(1);
  const [dontShow, setDontShow] = useState(false);

  if (preferences.onboardingCompleted) return null;

  const done = () => {
    void updatePreferences({ onboardingCompleted: true, ...(dontShow ? { onboardingCompleted: true } : {}) });
  };

  return (
    <div className="overlay">
      <div className="onboarding glass">
        <h3>{t(language, 'onboarding.generalTitle')}</h3>
        <h4>{t(language, `onboarding.step${step}Title`)}</h4>
        <p>{t(language, `onboarding.step${step}Text`)}</p>
        <label><input type="checkbox" checked={dontShow} onChange={(event) => setDontShow(event.target.checked)} />{t(language, 'onboarding.dontShow')}</label>
        <div className="actions">
          <button onClick={() => setStep(Math.max(1, step - 1))}>{t(language, 'onboarding.back')}</button>
          <button onClick={done}>{t(language, 'onboarding.skip')}</button>
          {step < 5
            ? <button onClick={() => setStep(step + 1)}>{t(language, 'onboarding.next')}</button>
            : <button onClick={done}>{t(language, 'onboarding.start')}</button>}
        </div>
      </div>
    </div>
  );
};
