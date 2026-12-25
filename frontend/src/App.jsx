import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ActiveTicketBanner } from './components/customer/ActiveTicketBanner';
import { KuefyPreloader } from './components/ui/kuefy-preloader';
import { SmoothScroll } from './components/common/SmoothScroll';
import { AppRoutes } from './routes/AppRoutes';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'kuefy-google-client-id-placeholder';

export const App = () => {
  return (
    <MotionConfig reducedMotion="user">
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <BrowserRouter>
          <ThemeProvider>
            <AuthProvider>
              <SocketProvider>
                <SmoothScroll />
                <KuefyPreloader />
                <div className="flex flex-col min-h-screen bg-[#F8F9FA] text-[#09090B] dark:bg-[#09090B] dark:text-[#FAFAFA] transition-colors duration-200">
                  <Navbar />
                  <ActiveTicketBanner />
                  <div className="flex-1">
                    <AppRoutes />
                  </div>
                  <Footer />
                </div>
              </SocketProvider>
            </AuthProvider>
          </ThemeProvider>
        </BrowserRouter>
      </GoogleOAuthProvider>
    </MotionConfig>
  );
};

export default App;
