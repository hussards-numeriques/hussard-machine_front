import React from 'react';
import { Link } from 'react-router-dom';
import { UiIcon } from './UiIcon';

const BACK_CLASS =
  'inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-primary-light bg-white px-4 py-2 font-extrabold text-primary-dark shadow-sm transition-colors hover:border-primary hover:bg-primary/10 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-primary-light';

type BackControlProps = { label: string } & ({ to: string } | { onClick: () => void });

export const BackControl: React.FC<BackControlProps> = ({ label, ...target }) => {
  const content = (
    <>
      <UiIcon name="back" className="text-xl" />
      {label}
    </>
  );
  return 'to' in target ? (
    <Link to={target.to} className={BACK_CLASS}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={target.onClick} className={BACK_CLASS}>
      {content}
    </button>
  );
};
