import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/useAuth';
import { useSubscriptionStatus } from '../../hooks/useSubscription';
import { LoadingScreen } from '../LoadingScreen';

export const SubscriberOnly: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const status = useSubscriptionStatus();

  if (isLoading || status.isLoading) return <LoadingScreen />;
  if (!isAuthenticated || status.data?.active !== true) {
    return <Navigate to="/subscription" replace />;
  }
  return <>{children}</>;
};
