import { lazy, Suspense } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import { SkeletonCards } from './components/common/ui.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';

// Lazy loading per halaman untuk performa awal yang lebih baik.
const Home = lazy(() => import('./pages/Home/Home.jsx'));
const FactCheck = lazy(() => import('./pages/FactCheck/FactCheck.jsx'));
const Result = lazy(() => import('./pages/Result/Result.jsx'));
const Education = lazy(() => import('./pages/Education/Education.jsx'));
const ArticleDetail = lazy(() => import('./pages/Education/ArticleDetail.jsx'));
const History = lazy(() => import('./pages/History/History.jsx'));
const Login = lazy(() => import('./pages/Auth/AuthPages.jsx').then((m) => ({ default: m.Login })));
const Register = lazy(() => import('./pages/Auth/AuthPages.jsx').then((m) => ({ default: m.Register })));
const Profile = lazy(() => import('./pages/Profile/Profile.jsx'));
const Bookmarks = lazy(() => import('./pages/Profile/Bookmarks.jsx'));
const Admin = lazy(() => import('./pages/Admin/Admin.jsx'));
const Quiz = lazy(() => import('./pages/Quiz/Quiz.jsx'));
const About = lazy(() => import('./pages/StaticPages.jsx').then((m) => ({ default: m.About })));
const Privacy = lazy(() => import('./pages/StaticPages.jsx').then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import('./pages/StaticPages.jsx').then((m) => ({ default: m.Terms })));
const NotFound = lazy(() => import('./pages/StaticPages.jsx').then((m) => ({ default: m.NotFound })));

function PageFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8" aria-label="Memuat halaman">
      <div className="skeleton mb-4 h-9 w-72 max-w-full" />
      <div className="skeleton mb-10 h-5 w-[28rem] max-w-full" />
      <SkeletonCards count={3} />
    </div>
  );
}

export default function App() {
  const location = useLocation();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            <Suspense fallback={<PageFallback />}>
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/cek-fakta" element={<FactCheck />} />
                <Route path="/hasil/:id" element={<Result />} />
                <Route path="/edukasi" element={<Education />} />
                <Route path="/edukasi/:id" element={<ArticleDetail />} />
                <Route path="/kuis" element={<Quiz />} />
                <Route path="/tentang" element={<About />} />
                <Route path="/privasi" element={<Privacy />} />
                <Route path="/syarat" element={<Terms />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/riwayat" element={<ProtectedRoute><History /></ProtectedRoute>} />
                <Route path="/profil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/bookmark" element={<ProtectedRoute><Bookmarks /></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute role="admin"><Admin /></ProtectedRoute>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </motion.div>
      </main>
      <Footer />
    </div>
  );
}
