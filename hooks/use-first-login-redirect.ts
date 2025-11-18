// hooks/useFirstLoginRedirect.ts
import { useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export const useFirstLoginRedirect = () => {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const redirectedRef = useRef(false);

  useEffect(() => {
    if (isLoading || !user || redirectedRef.current) return;

    if (user.mustChangePassword === true) {
      redirectedRef.current = true;
      router.replace('/profile'); // redirect once
      toast.error('Please change your password before proceeding.');
    } else if (user.logged_before === false) {
      redirectedRef.current = true;
      router.replace('/login'); // redirect once
      toast.error('Please log in again to verify your account.');
    }else{
      redirectedRef.current = true;
      router.replace('/'); // redirect once
    }  
  }, [user, isLoading, router]);
};