import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './index.css';
import Business from './pages/Business';
import Explore from './pages/Explore';
import Login from './pages/Login';
import PickTime from './pages/PickTime';
import Review from './pages/Review';

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={new QueryClient()}>
    <BrowserRouter>
      <main className="mx-auto min-h-screen max-w-md bg-[#faf9f6] p-6 text-gray-900">
        <Routes>
          <Route path="/" element={<Explore />} />
          <Route path="/login" element={<Login />} />
          <Route path="/business/:id" element={<Business />} />
          <Route path="/business/:id/time/:serviceId" element={<PickTime />} />
          <Route path="/business/:id/time/:serviceId/review" element={<Review />} />
        </Routes>
      </main>
    </BrowserRouter>
  </QueryClientProvider>,
);
