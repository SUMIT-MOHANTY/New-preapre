/**
 * Base API client configuration for PulseBoard frontend
 * Handles HTTP requests to the FastAPI backend with proper error handling
 */

// Base URL for API requests - configurable via environment variable
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public response?: Response
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Generic fetch wrapper with error handling
 */
async function fetchWithError<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const fullUrl = `${API_BASE_URL}${url}`;
  
  try {
    const response = await fetch(fullUrl, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    // Handle HTTP errors
    if (!response.ok) {
      if (response.status === 404) {
        throw new ApiError('Resource not found', response.status, response);
      }
      if (response.status === 422) {
        const errorData = await response.json().catch(() => null);
        throw new ApiError(
          errorData?.detail || 'Validation error',
          response.status,
          response
        );
      }
      if (response.status >= 500) {
        throw new ApiError('Server error', response.status, response);
      }
      throw new ApiError(
        `HTTP error! status: ${response.status}`,
        response.status,
        response
      );
    }

    // Handle empty responses (e.g., DELETE returns 204)
    if (response.status === 204) {
      return undefined as T;
    }

    // Parse JSON response
    const data = await response.json();
    return data;
  } catch (error) {
    // Re-throw ApiError instances
    if (error instanceof ApiError) {
      throw error;
    }
    
    // Handle network errors
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new ApiError(
        'Network error: Unable to connect to server. Is it running?',
        undefined
      );
    }
    
    // Wrap other errors
    throw new ApiError(
      error instanceof Error ? error.message : 'Unknown error occurred'
    );
  }
}

/**
 * API client object with HTTP methods
 */
export const apiClient = {
  /**
   * Perform a GET request
   */
  get<T>(url: string, params?: Record<string, string>): Promise<T> {
    const queryString = params && Object.keys(params).length > 0
      ? `?${new URLSearchParams(params).toString()}`
      : '';
    
    return fetchWithError<T>(`${url}${queryString}`, {
      method: 'GET',
    });
  },

  /**
   * Perform a POST request
   */
  post<T>(url: string, body: unknown): Promise<T> {
    return fetchWithError<T>(url, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  /**
   * Perform a PATCH request
   */
  patch<T>(url: string, body: unknown): Promise<T> {
    return fetchWithError<T>(url, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },

  /**
   * Perform a DELETE request
   */
  delete<T>(url: string): Promise<T> {
    return fetchWithError<T>(url, {
      method: 'DELETE',
    });
  },
};

/**
 * Check backend health status
 */
export async function checkHealth(): Promise<{ status: string; service: string }> {
  return apiClient.get<{ status: string; service: string }>('/api/health');
}

export default apiClient;
