/**
 * Hook to check if user is enrolled
 * Returns boolean isEnrolled from localStorage (demo) or user state
 * 
 * TODO: Replace localStorage with real API call:
 * const response = await fetch('/api/user/enrollment-status');
 * return response.json().isEnrolled;
 */

import { useState, useEffect } from 'react';

export const useAuthEnrolled = (): boolean => {
  const [isEnrolled, setIsEnrolled] = useState<boolean>(false);

  useEffect(() => {
    // Check localStorage for demo purposes
    const enrolled = localStorage.getItem('isEnrolled') === 'true';
    setIsEnrolled(enrolled);
  }, []);

  return isEnrolled;
};

