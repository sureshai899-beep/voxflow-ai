
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';

/**
 * Hook to check if the current logged-in user has a specific permission.
 * @param permissionId The ID of the permission to check (e.g., 'analytics_view')
 * @returns boolean
 */
export const usePermission = (permissionId: string): boolean => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { matrix } = useSelector((state: RootState) => state.roles);

  if (!user) return false;

  // If the user is an Admin, they generally have access to everything, 
  // but we still respect the matrix if specific restrictions are needed.
  // For this implementation, we rely strictly on the matrix.
  
  // Check if the permission exists in the matrix
  const permissionRow = matrix[permissionId];
  if (!permissionRow) {
    console.warn(`Permission '${permissionId}' not found in matrix.`);
    return false;
  }

  // Return the boolean value for the user's role
  return permissionRow[user.role] || false;
};

/**
 * Hook to check if the current user has a specific role.
 * @param allowedRoles Array of roles allowed
 * @returns boolean
 */
export const useRole = (allowedRoles: string[]): boolean => {
  const { user } = useSelector((state: RootState) => state.auth);
  if (!user) return false;
  return allowedRoles.includes(user.role);
};
