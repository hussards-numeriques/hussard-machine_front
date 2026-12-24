import React from 'react';
import { useTranslation } from 'react-i18next';
import { isLevel, resolveLevelLabel, type Level } from '../../lib/grades';

export const LevelSelect: React.FC<{
  levels: readonly Level[];
  value: Level;
  onChange: (level: Level) => void;
}> = ({ levels, value, onChange }) => {
  const { t } = useTranslation();
  return (
    <select
      aria-label={t('practice.level')}
      className="w-full p-3 rounded-xl border-2 border-slate-300 outline-none font-bold text-slate-700 bg-white focus:border-primary"
      value={value}
      onChange={(event) => {
        const next = event.target.value;
        if (isLevel(next)) onChange(next);
      }}
    >
      {levels.map((level) => (
        <option key={level} value={level}>
          {resolveLevelLabel(level, t, 'long')}
        </option>
      ))}
    </select>
  );
};
