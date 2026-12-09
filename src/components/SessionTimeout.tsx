import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const SessionTimeout = () => {
  const { logout } = useAuth();
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    const checkSession = () => {
      const loginTime = localStorage.getItem('loginTime');
      if (!loginTime) return;

      const loginTimestamp = parseInt(loginTime);
      const currentTime = Date.now();
      const fortyFiveMinutes = 45 * 60 * 1000; // 45 minutes
      const fiveMinutes = 5 * 60 * 1000; // 5 minutes warning

      const timeElapsed = currentTime - loginTimestamp;
      const timeRemaining = fortyFiveMinutes - timeElapsed;

      if (timeRemaining <= fiveMinutes && timeRemaining > 0 && !showWarning) {
        setShowWarning(true);
        toast.warning(`Session will expire in ${Math.ceil(timeRemaining / 60000)} minutes. Please save your work.`, {
          duration: 10000,
          action: {
            label: 'Extend Session',
            onClick: () => {
              // Extend session by updating login time
              localStorage.setItem('loginTime', Date.now().toString());
              setShowWarning(false);
              toast.success('Session extended!');
            },
          },
        });
      } else if (timeRemaining <= 0) {
        logout();
        toast.error('Session expired. Please log in again.');
      }
    };

    // Check every minute
    const interval = setInterval(checkSession, 60000);
    
    // Initial check
    checkSession();

    return () => clearInterval(interval);
  }, [logout, showWarning]);

  return null; // This component doesn't render anything
};

export default SessionTimeout; 