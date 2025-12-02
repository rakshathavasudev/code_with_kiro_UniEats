import { useEffect } from 'react';
import { logger } from '../utils/logger';

interface UseScreenLoggerOptions {
  screenName: string;
  additionalData?: Record<string, any>;
  logOnMount?: boolean;
  logOnFocus?: boolean;
}

export const useScreenLogger = ({
  screenName,
  additionalData = {},
  logOnMount = true,
  logOnFocus = true,
}: UseScreenLoggerOptions) => {
  // If an AuthProvider exists, this can be replaced to include current user context
  const user: any = undefined;

  // Log on component mount
  useEffect(() => {
    if (logOnMount) {
      logger.screenView(screenName, user?.user_id, {
        userRole: user?.role,
        userName: user?.full_name,
        ...additionalData,
      });
    }
  }, [screenName, user?.user_id, user?.role, user?.full_name, logOnMount]);

  // For web, useEffect handles mount behavior and route-based logging can be
  // triggered by the router in the application; keep the focus-logging logic
  // as mount-only for now.

  // Return logging functions for use in the component
  return {
    logUserAction: (action: string, data?: Record<string, any>) => {
      logger.userAction(action, screenName, user?.user_id, {
        userRole: user?.role,
        ...data,
      });
    },
    logButtonClick: (buttonName: string, data?: Record<string, any>) => {
      logger.buttonClick(buttonName, screenName, user?.user_id, {
        userRole: user?.role,
        ...data,
      });
    },
    logError: (message: string, error?: any, data?: Record<string, any>) => {
      logger.error(message, { error, ...data }, user?.user_id, screenName);
    },
    logInfo: (message: string, data?: Record<string, any>) => {
      logger.info(message, data, user?.user_id, screenName);
    },
  };
};

export default useScreenLogger;