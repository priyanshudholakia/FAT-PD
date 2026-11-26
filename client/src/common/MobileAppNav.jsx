/**
 * ============================================================================
 * PATH: client/src/common/MobileAppNav.jsx
 * DESCRIPTION: Native mobile bottom dock navigation bar (MakeMyTrip / Agoda style).
 *              Visible only on mobile devices (< 768px). Provides thumb-friendly
 *              access to Flights, Hotels, My Trips, Support, and User Account.
 * ============================================================================
 */

import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Plane,
  Building2,
  Ticket,
  Headphones,
  User,
  LogOut,
  ChevronRight,
  X,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function MobileAppNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, openAuthModal } = useAuth();
  const [showProfileSheet, setShowProfileSheet] = useState(false);

  const pathname = location.pathname;
  const isHome = pathname === "/";
  const isFlights = pathname.startsWith("/flights");
  const isHotels = pathname.startsWith("/hotels");
  const isTrips = pathname.startsWith("/my-bookings") || pathname.startsWith("/dashboard");
  const isSupport = pathname.startsWith("/support") || pathname.startsWith("/help");

  const handleHomeClick = (e) => {
    if (isHome) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleAccountClick = () => {
    if (user) {
      setShowProfileSheet(true);
    } else {
      openAuthModal("login");
    }
  };

  return (
    <>
      {/* ── Fixed Mobile Bottom App Dock ── */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-[100] bg-white/95 backdrop-blur-lg border-t border-gray-200/90 shadow-[0_-4px_25px_rgba(0,0,0,0.08)] pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 h-14 max-w-md mx-auto items-center px-1">
          {/* 1. Flights / Explore */}
          <Link
            to="/"
            onClick={handleHomeClick}
            className={`flex flex-col items-center justify-center py-1 transition-all group ${
              isHome || isFlights ? "text-[#FF2D1A]" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <div className="relative">
              <Plane
                className={`w-5 h-5 transition-transform duration-200 group-active:scale-90 ${
                  isHome || isFlights ? "stroke-[2.4] text-[#FF2D1A]" : "stroke-[1.8]"
                }`}
              />
              {(isHome || isFlights) && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#FF2D1A] rounded-full" />
              )}
            </div>
            <span
              className={`text-[10px] mt-1 font-satoshi tracking-tight leading-none ${
                isHome || isFlights ? "font-bold text-[#FF2D1A]" : "font-medium text-gray-600"
              }`}
            >
              Flights
            </span>
          </Link>

          {/* 2. Hotels */}
          <Link
            to="/hotels"
            className={`flex flex-col items-center justify-center py-1 transition-all group ${
              isHotels ? "text-[#FF2D1A]" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <div className="relative">
              <Building2
                className={`w-5 h-5 transition-transform duration-200 group-active:scale-90 ${
                  isHotels ? "stroke-[2.4] text-[#FF2D1A]" : "stroke-[1.8]"
                }`}
              />
              {isHotels && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#FF2D1A] rounded-full" />
              )}
            </div>
            <span
              className={`text-[10px] mt-1 font-satoshi tracking-tight leading-none ${
                isHotels ? "font-bold text-[#FF2D1A]" : "font-medium text-gray-600"
              }`}
            >
              Hotels
            </span>
          </Link>

          {/* 3. My Trips */}
          <Link
            to="/my-bookings"
            className={`flex flex-col items-center justify-center py-1 transition-all group ${
              isTrips ? "text-[#FF2D1A]" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <div className="relative">
              <Ticket
                className={`w-5 h-5 transition-transform duration-200 group-active:scale-90 ${
                  isTrips ? "stroke-[2.4] text-[#FF2D1A]" : "stroke-[1.8]"
                }`}
              />
              {isTrips && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#FF2D1A] rounded-full" />
              )}
            </div>
            <span
              className={`text-[10px] mt-1 font-satoshi tracking-tight leading-none ${
                isTrips ? "font-bold text-[#FF2D1A]" : "font-medium text-gray-600"
              }`}
            >
              My Trips
            </span>
          </Link>

          {/* 4. Support */}
          <Link
            to="/support"
            className={`flex flex-col items-center justify-center py-1 transition-all group ${
              isSupport ? "text-[#FF2D1A]" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <div className="relative">
              <Headphones
                className={`w-5 h-5 transition-transform duration-200 group-active:scale-90 ${
                  isSupport ? "stroke-[2.4] text-[#FF2D1A]" : "stroke-[1.8]"
                }`}
              />
              {isSupport && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#FF2D1A] rounded-full" />
              )}
            </div>
            <span
              className={`text-[10px] mt-1 font-satoshi tracking-tight leading-none ${
                isSupport ? "font-bold text-[#FF2D1A]" : "font-medium text-gray-600"
              }`}
            >
              Support
            </span>
          </Link>

          {/* 5. Account / Login */}
          <button
            type="button"
            onClick={handleAccountClick}
            className="flex flex-col items-center justify-center py-1 transition-all group cursor-pointer bg-transparent border-none text-gray-500 hover:text-gray-800"
          >
            <div className="relative">
              {user ? (
                <div className="w-5 h-5 rounded-full bg-[#FF2D1A] text-white flex items-center justify-center text-[10px] font-bold shadow-xs">
                  {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
              ) : (
                <User className="w-5 h-5 stroke-[1.8] group-active:scale-90 transition-transform duration-200" />
              )}
            </div>
            <span className="text-[10px] mt-1 font-satoshi font-medium text-gray-600 tracking-tight leading-none truncate max-w-[55px]">
              {user ? (user.name ? user.name.split(" ")[0] : "Profile") : "Login"}
            </span>
          </button>
        </div>
      </nav>

      {/* ── Native Mobile User Profile Bottom Sheet Drawer ── */}
      {showProfileSheet && user && (
        <div className="md:hidden fixed inset-0 z-[200] bg-black/60 backdrop-blur-xs flex items-end justify-center animate-fadeIn">
          {/* Backdrop click to dismiss */}
          <div className="fixed inset-0 z-0" onClick={() => setShowProfileSheet(false)} />

          <div className="relative z-10 w-full bg-white rounded-t-3xl p-6 shadow-2xl border-t border-gray-100 max-h-[85vh] overflow-y-auto animate-slideUp font-satoshi">
            {/* Sheet Handle */}
            <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-4" />

            {/* Header info */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#FF2D1A] to-[#ff6b5b] text-white flex items-center justify-center text-lg font-bold shadow-md shadow-red-500/20">
                  {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-base leading-tight">
                    {user.name || "Traveller"}
                  </h4>
                  <p className="text-xs text-gray-500 font-medium truncate max-w-[200px]">
                    {user.email || user.mobile}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileSheet(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-800 border-none cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Account Quick Links */}
            <div className="py-3 space-y-1">
              <button
                type="button"
                onClick={() => {
                  setShowProfileSheet(false);
                  navigate("/my-bookings");
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors text-left border-none bg-transparent cursor-pointer"
              >
                <div className="flex items-center gap-3 text-gray-800 text-sm font-semibold">
                  <Ticket className="w-4 h-4 text-[#FF2D1A]" />
                  <span>My Bookings & Tickets</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowProfileSheet(false);
                  navigate("/support");
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors text-left border-none bg-transparent cursor-pointer"
              >
                <div className="flex items-center gap-3 text-gray-800 text-sm font-semibold">
                  <Headphones className="w-4 h-4 text-[#FF2D1A]" />
                  <span>24/7 Support & Help</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            {/* Logout button */}
            <div className="pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  setShowProfileSheet(false);
                  logout();
                }}
                className="w-full py-3 px-4 rounded-xl border border-red-200 bg-red-50/50 hover:bg-red-50 text-red-600 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
