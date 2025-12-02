import { AnalyticsEvent, AnalyticsEventName } from '../types';

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

export interface LogEntry {
  level: LogLevel;
  message: string;
  data?: any;
  timestamp: string;
  userId?: string;
  screen?: string;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV !== 'production';
  private logs: LogEntry[] = [];
  private maxLogs = 1000;

  private formatMessage(level: LogLevel, message: string, data?: any): string {
    const timestamp = new Date().toISOString();
    const dataStr = data ? ` | Data: ${JSON.stringify(data)}` : '';
    return `[${timestamp}] [${level}] ${message}${dataStr}`;
  }

  private addLog(level: LogLevel, message: string, data?: any, userId?: string, screen?: string) {
    const logEntry: LogEntry = {
      level,
      message,
      data,
      timestamp: new Date().toISOString(),
      userId,
      screen,
    };

    this.logs.push(logEntry);

    // Keep only the last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Console log in development
    if (this.isDevelopment) {
      const formattedMessage = this.formatMessage(level, message, data);
      switch (level) {
        case LogLevel.DEBUG:
          console.log(formattedMessage);
          break;
        case LogLevel.INFO:
          console.info(formattedMessage);
          break;
        case LogLevel.WARN:
          console.warn(formattedMessage);
          break;
        case LogLevel.ERROR:
          console.error(formattedMessage);
          break;
      }
    }
  }

  debug(message: string, data?: any, userId?: string, screen?: string) {
    this.addLog(LogLevel.DEBUG, message, data, userId, screen);
  }

  info(message: string, data?: any, userId?: string, screen?: string) {
    this.addLog(LogLevel.INFO, message, data, userId, screen);
  }

  warn(message: string, data?: any, userId?: string, screen?: string) {
    this.addLog(LogLevel.WARN, message, data, userId, screen);
  }

  error(message: string, data?: any, userId?: string, screen?: string) {
    this.addLog(LogLevel.ERROR, message, data, userId, screen);
  }

  // API specific logging
  apiRequest(endpoint: string, method: string, data?: any, userId?: string) {
    this.info(`API Request: ${method} ${endpoint}`, { method, endpoint, data }, userId);
  }

  apiResponse(endpoint: string, method: string, status: number, data?: any, userId?: string) {
    const level = status >= 400 ? LogLevel.ERROR : LogLevel.INFO;
    this.addLog(level, `API Response: ${method} ${endpoint} - ${status}`, { method, endpoint, status, data }, userId);
  }

  apiError(endpoint: string, method: string, error: any, userId?: string) {
    this.error(`API Error: ${method} ${endpoint}`, { method, endpoint, error: error.message || error }, userId);
  }

  // User interaction logging
  buttonClick(buttonName: string, screen: string, userId?: string, additionalData?: any) {
    this.info(`Button Click: ${buttonName}`, { buttonName, screen, ...additionalData }, userId, screen);
  }

  screenView(screenName: string, userId?: string, additionalData?: any) {
    this.info(`Screen View: ${screenName}`, { screenName, ...additionalData }, userId, screenName);
  }

  userAction(action: string, screen: string, userId?: string, additionalData?: any) {
    this.info(`User Action: ${action}`, { action, screen, ...additionalData }, userId, screen);
  }

  // Authentication logging
  authEvent(event: string, userId?: string, additionalData?: any) {
    this.info(`Auth Event: ${event}`, { event, userId, ...additionalData }, userId);
  }

  // Cart logging
  cartAction(action: string, userId?: string, additionalData?: any) {
    this.info(`Cart Action: ${action}`, { action, ...additionalData }, userId);
  }

  // Order logging
  orderEvent(event: string, orderId?: string, userId?: string, additionalData?: any) {
    this.info(`Order Event: ${event}`, { event, orderId, ...additionalData }, userId);
  }

  // Analytics event logging
  analyticsEvent(eventName: AnalyticsEventName, properties?: Record<string, any>, userId?: string) {
    const event: AnalyticsEvent = {
      name: eventName,
      properties,
      timestamp: new Date().toISOString(),
      userId,
    };
    this.info(`Analytics Event: ${eventName}`, event, userId);
  }

  // Get logs for debugging
  getLogs(level?: LogLevel): LogEntry[] {
    if (level) {
      return this.logs.filter(log => log.level === level);
    }
    return [...this.logs];
  }

  // Clear logs
  clearLogs() {
    this.logs = [];
    this.info('Logs cleared');
  }

  // Export logs for debugging
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }
}

export const logger = new Logger();
export default logger;