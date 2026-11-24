import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import ScrollToTop from './components/layout/ScrollToTop.jsx';
import Home from './pages/Home.jsx';
import Programs from './pages/Programs.jsx';
import ProgramDetail from './pages/ProgramDetail.jsx';
import Admissions from './pages/Admissions.jsx';
import Corporate from './pages/Corporate.jsx';
import Government from './pages/Government.jsx';
import Research from './pages/Research.jsx';
import CyberLabs from './pages/CyberLabs.jsx';
import Events from './pages/Events.jsx';
import Blog from './pages/Blog.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import Privacy from './pages/Privacy.jsx';
import Admin from './pages/Admin.jsx';
import { ModalProvider } from './hooks/useModal.jsx';
import FloatingChat from './components/layout/FloatingChat.jsx';

const GlobeDemo = lazy(() => import('./components/globe-demo'));

function AppContent() {
  const location = useLocation();
  const isAdmin = location.pathname === '/admin';
  
  return (
    <>
      {!isAdmin && <Navbar />}
      <main id="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/programs" element={<Programs />} />
          <Route path="/programs/:slug" element={<ProgramDetail />} />
          <Route path="/admissions" element={<Admissions />} />
          <Route path="/corporate" element={<Corporate />} />
          <Route path="/government" element={<Government />} />
          <Route path="/research" element={<Research />} />
          <Route path="/cyber-labs" element={<CyberLabs />} />
          <Route path="/events" element={<Events />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<Admin />} />
          <Route
            path="/globe"
            element={
              <Suspense fallback={null}>
                <GlobeDemo />
              </Suspense>
            }
          />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
      <FloatingChat />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ModalProvider>
        <AppContent />
      </ModalProvider>
    </BrowserRouter>
  );
}
