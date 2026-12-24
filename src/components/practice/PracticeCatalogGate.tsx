import React from 'react';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { isSubscriptionRequiredError, usePracticeCatalog } from '../../hooks/usePractice';
import type { PracticeCatalog } from '../../services/practice';
import { Button } from '../Button';
import { LoadingScreen } from '../LoadingScreen';
import { SubscriberOnly } from '../subscription/SubscriberOnly';

interface PracticeCatalogGateProps {
  title: string;
  errorMessage: string;
  children: (catalog: PracticeCatalog) => React.ReactNode;
}

const CatalogLoader: React.FC<PracticeCatalogGateProps> = ({ title, errorMessage, children }) => {
  const { t } = useTranslation();
  const catalog = usePracticeCatalog();

  if (isSubscriptionRequiredError(catalog.error)) return <Navigate to="/subscription" replace />;
  if (catalog.data) return <>{children(catalog.data)}</>;
  if (!catalog.isError) return <LoadingScreen />;
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border-2 border-slate-100 p-8 text-center space-y-4">
        <h1 className="text-3xl font-black text-primary-dark">{title}</h1>
        <p className="text-slate-600">{errorMessage}</p>
        <Button onClick={() => void catalog.refetch()}>{t('practice.retry')}</Button>
      </div>
    </div>
  );
};

export const PracticeCatalogGate: React.FC<PracticeCatalogGateProps> = (props) => (
  <SubscriberOnly>
    <CatalogLoader {...props} />
  </SubscriberOnly>
);
