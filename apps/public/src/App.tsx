import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { publicRoutes } from './routes';
import { PanelShellPage } from '@healthcard/ui';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10_000,
      retry: 1,
    },
  },
});

const router = createBrowserRouter([
  publicRoutes,
  { path: '/admin/*', element: <PanelShellPage panel="admin" publicUrl="" /> },
  { path: '/patient/*', element: <PanelShellPage panel="patient" publicUrl="" /> },
  { path: '/hospital/*', element: <PanelShellPage panel="hospital" publicUrl="" /> },
  { path: '/doctor/*', element: <PanelShellPage panel="doctor" publicUrl="" /> },
  { path: '/lab/*', element: <PanelShellPage panel="lab" publicUrl="" /> },
  { path: '/pharmacy/*', element: <PanelShellPage panel="pharmacy" publicUrl="" /> },
  { path: '/insurance/*', element: <PanelShellPage panel="insurance" publicUrl="" /> },
]);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
