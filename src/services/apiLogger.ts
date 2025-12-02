import { logger } from '../utils/logger';

export interface ApiRequestConfig {
  url: string;
  method: string;
  headers?: Record<string, string>;
  data?: any;
  userId?: string;
}

export interface ApiResponse {
  status: number;
  data?: any;
  headers?: Record<string, string>;
  error?: any;
}

class ApiLogger {
  logRequest(config: ApiRequestConfig): void {
    const { url, method, data, userId } = config;
    
    // Remove sensitive data from logs
    const sanitizedData = this.sanitizeData(data);
    
    logger.apiRequest(url, method, sanitizedData, userId);
  }

  logResponse(config: ApiRequestConfig, response: ApiResponse): void {
    const { url, method, userId } = config;
    const { status, data, error } = response;
    
    if (error) {
      logger.apiError(url, method, error, userId);
    } else {
      // Remove sensitive data from response logs
      const sanitizedData = this.sanitizeData(data);
      logger.apiResponse(url, method, status, sanitizedData, userId);
    }
  }

  logError(config: ApiRequestConfig, error: any): void {
    const { url, method, userId } = config;
    logger.apiError(url, method, error, userId);
  }

  private sanitizeData(data: any): any {
    if (!data) return data;
    
    const sensitiveFields = [
      'password',
      'token',
      'access_token',
      'refresh_token',
      'authorization',
      'cookie',
      'session',
      'secret',
      'key',
      'cvv',
      'card_number',
      'ssn',
      'social_security'
    ];

    if (typeof data === 'object') {
      const sanitized = { ...data };
      
      for (const field of sensitiveFields) {
        if (field in sanitized) {
          sanitized[field] = '[REDACTED]';
        }
      }
      
      // Recursively sanitize nested objects
      for (const key in sanitized) {
        if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
          sanitized[key] = this.sanitizeData(sanitized[key]);
        }
      }
      
      return sanitized;
    }
    
    return data;
  }

  // Wrapper for fetch to automatically log requests and responses
  async loggedFetch(url: string, options: RequestInit = {}, userId?: string): Promise<Response> {
    const method = options.method || 'GET';
    const config: ApiRequestConfig = {
      url,
      method,
      headers: options.headers as Record<string, string>,
      data: options.body,
      userId
    };

    this.logRequest(config);

    try {
      const response = await fetch(url, options);
      
      // Clone response to read body without consuming it
      const responseClone = response.clone();
      let responseData;
      
      try {
        responseData = await responseClone.json();
      } catch {
        // Response is not JSON, that's okay
        responseData = null;
      }

      this.logResponse(config, {
        status: response.status,
        data: responseData,
        headers: Object.fromEntries(response.headers.entries())
      });

      return response;
    } catch (error) {
      this.logError(config, error);
      throw error;
    }
  }

  // Wrapper for Supabase client to log database operations
  logSupabaseOperation(
    table: string, 
    operation: string, 
    filters?: any, 
    data?: any, 
    userId?: string
  ): void {
    const endpoint = `supabase/${table}`;
    const logData = {
      operation,
      filters: this.sanitizeData(filters),
      data: this.sanitizeData(data)
    };

    logger.apiRequest(endpoint, operation.toUpperCase(), logData, userId);
  }

  logSupabaseResult(
    table: string, 
    operation: string, 
    result: any, 
    error?: any, 
    userId?: string
  ): void {
    const endpoint = `supabase/${table}`;
    
    if (error) {
      logger.apiError(endpoint, operation.toUpperCase(), error, userId);
    } else {
      const sanitizedResult = this.sanitizeData(result);
      logger.apiResponse(endpoint, operation.toUpperCase(), 200, sanitizedResult, userId);
    }
  }
}

export const apiLogger = new ApiLogger();
export default apiLogger;