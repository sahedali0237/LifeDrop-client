import axios from 'axios';

export function getFriendlyErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Unable to connect to the server. Please check your internet connection and try again.';
    }

    const backendMessage = error.response.data?.message;
    if (typeof backendMessage === 'string' && backendMessage.trim().length > 0) {
      return backendMessage.trim();
    }

    const statusMessages: Record<number, string> = {
      400: 'Invalid input. Please check your details and try again.',
      401: 'Your session has expired. Please sign in again to continue.',
      403: 'You don\'t have permission to do this.',
      404: 'The item you\'re looking for could not be found.',
      409: 'This action conflicts with the current state. Please refresh and try again.',
      413: 'The file is too large. Please choose a smaller file and try again.',
      422: 'Invalid input. Please check your details and try again.',
      429: 'Too many requests at once. Please wait a moment and try again.',
      500: 'The server is having trouble. Please try again later.',
      502: 'The server is temporarily unreachable. Please try again later.',
      503: 'The server is temporarily unavailable. Please try again later.',
    };

    return statusMessages[error.response.status] ?? 'Something went wrong. Please try again.';
  }

  if (error instanceof Error) {
    return error.message || 'Something went wrong.';
  }

  return 'Something went wrong.';
}

export function isNetworkError(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response;
}
