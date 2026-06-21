import { QueryClient } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh for 30 seconds; no refetch within this window.
      staleTime: 30 * 1000,
      // Retry failed requests up to 2 times before surfacing an error.
      retry: 2,
      // Do not refetch when the browser tab regains focus — live scores
      // are handled via Firestore real-time listeners instead.
      refetchOnWindowFocus: false,
    },
    mutations: {
      // Surface mutation errors to the console in development.
      onError: (error: unknown) => {
        if (import.meta.env.DEV) {
          console.error('[QueryClient] Mutation error:', error);
        }
      },
    },
  },
});

export default queryClient;
