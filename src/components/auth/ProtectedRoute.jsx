"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

export default function ProtectedRoute({ children }) {
  const { user, loading, signOut } = useAuth();
  const { success, error } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        // No user, redirect to login
        router.push('/login');
      } else if (user.role !== 'admin') {
        // User exists but is not an admin, sign them out and redirect to login
        const hasShownError = sessionStorage.getItem('unauthorized_error_shown');
        const handleUnauthorizedUser = async () => {
          try {
            if (!hasShownError) {
              error('Access denied. Admin privileges required.');
              sessionStorage.setItem('unauthorized_error_shown', 'true');
            }
            await signOut();
            router.push('/login');
          } catch (err) {
            console.error('Error signing out unauthorized user:', err);
            // Force redirect even if signout fails
            router.push('/login');
          }
        };
        handleUnauthorizedUser();
      } else if (user.role === 'admin') {
        // User is an admin, show success message only once
        const hasShownWelcome = sessionStorage.getItem('admin_welcome_shown');
        if (!hasShownWelcome) {
          success(`Welcome back, ${user.name}! You have successfully accessed the admin panel.`);
          sessionStorage.setItem('admin_welcome_shown', 'true');
        }
        
        // Clear unauthorized error flag since user is now properly authenticated as admin
        sessionStorage.removeItem('unauthorized_error_shown');
      }
    }
  }, [user, loading, router]); // Remove signOut, success, error from dependencies

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If not authenticated, don't render anything (redirect will happen)
  if (!user) {
    return null;
  }

  // If user is not an admin, don't render anything (redirect will happen)
  if (user.role !== 'admin') {
    return null;
  }

  // If authenticated and is admin, render the protected content
  return children;
}
