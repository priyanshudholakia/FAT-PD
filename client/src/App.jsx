import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AuthModal from "./pages/auth/AuthModal";
import MobileAppNav from "./common/MobileAppNav";
import HomePage from "./pages/home/HomePage";
import FlightsResultPage from "./pages/flights/result/ResultPage";
import FlightBookingPage from "./pages/flights/booking/BookingPage";
import PaymentPage from "./common/PaymentPage";
import FlightBookingSuccessPage from "./pages/flights/booking/FlightBookingSuccessPage";
import BookingFailurePage from "./common/BookingFailurePage";
import MyBookingsPage from "./pages/bookings/MyBookingsPage";
import SupportPage from "./pages/support/SupportPage";
import HotelsPage from "./pages/hotels/HotelsPage";
import ComingSoonPage from "./pages/coming-soon/ComingSoonPage";

// Opens the auth modal on top of the current view without navigating to a separate page
function AuthModalTrigger({ mode }) {
  const { openAuthModal } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    openAuthModal(mode);
    navigate("/", { replace: true });
  }, [mode, openAuthModal, navigate]);

  return <HomePage />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Global Blur Backdrop Popup Modal */}
        <AuthModal />

        <div className="pb-16 md:pb-0 min-h-screen flex flex-col">
          <Routes>
            {/* HomePage */}
            <Route path="/" element={<HomePage />} />
            
            {/* Active Flights module routes */}
            <Route path="/flights" element={<FlightsResultPage />} />
            <Route path="/flights/book" element={<FlightBookingPage />} />
            <Route path="/payment" element={<PaymentPage />} />
            <Route path="/flights/booking-success" element={<FlightBookingSuccessPage />} />
            <Route path="/booking-failure" element={<BookingFailurePage />} />

            {/* Modal Popups without separate page */}
            <Route path="/login" element={<AuthModalTrigger mode="login" />} />
            <Route path="/signup" element={<AuthModalTrigger mode="signup" />} />
            <Route path="/register" element={<AuthModalTrigger mode="signup" />} />

            {/* Dedicated Coming Soon Route */}
            <Route path="/coming-soon" element={<ComingSoonPage />} />

            {/* User Bookings & Support Routes */}
            <Route path="/dashboard" element={<MyBookingsPage />} />
            <Route path="/my-bookings" element={<MyBookingsPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/help" element={<SupportPage />} />
            <Route path="/about" element={<Navigate to="/coming-soon?feature=About%20Us" replace />} />
            <Route path="/about-us" element={<Navigate to="/coming-soon?feature=About%20Us" replace />} />

            {/* Hotels module routes */}
            <Route path="/hotels" element={<HotelsPage />} />
            <Route path="/hotels/*" element={<HotelsPage />} />
            
            <Route path="/packages" element={<Navigate to="/coming-soon?feature=Holidays%20%26%20Packages" replace />} />
            <Route path="/packages/*" element={<Navigate to="/coming-soon?feature=Holidays%20%26%20Packages" replace />} />
            <Route path="/holidays" element={<Navigate to="/coming-soon?feature=Holidays" replace />} />
            <Route path="/holidays/*" element={<Navigate to="/coming-soon?feature=Holidays" replace />} />
            
            <Route path="/visa" element={<Navigate to="/coming-soon?feature=Visa%20Services" replace />} />
            
            {/* Catch-all route for any other unhandled paths */}
            <Route path="*" element={<Navigate to="/coming-soon?feature=Page" replace />} />
          </Routes>
        </div>

        {/* Global Mobile Bottom App Dock */}
        <MobileAppNav />
      </BrowserRouter>
    </AuthProvider>
  );
}
