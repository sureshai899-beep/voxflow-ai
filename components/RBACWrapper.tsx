
import React from 'react';
import { usePermission } from '../hooks/useRBAC';

interface ProtectProps {
  children: React.ReactNode;
  permission: string;
  fallback?: React.ReactNode;
}

/**
 * A wrapper component that only renders its children if the authenticated user
 * has the specified permission.
 * 
 * Usage:
 * <Protect permission="analytics_view" fallback={<div>Access Denied</div>}>
 *   <AnalyticsChart />
 * </Protect>
 */
const Protect: React.FC<ProtectProps> = ({ children, permission, fallback = null }) => {
  const hasAccess = usePermission(permission);

  if (!hasAccess) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default Protect;
