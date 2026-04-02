import React, { useState } from 'react';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DashboardPage } from './pages/DashboardPage';
import { BrowseStatesPage } from './pages/BrowseStatesPage';
import { SiteDetailPage } from './pages/SiteDetailPage';
import { BookingPage } from './pages/BookingPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { ArtisansPage } from './pages/ArtisansPage';
import { ArtisanRegistrationPage, ArtisanFormData } from './pages/ArtisanRegistrationPage';
import { HeritageSite } from './data/heritageSites';
import { getToken, removeToken, bookingsAPI, artisansAPI } from './services/api';

type Page =
  | 'landing'
  | 'login'
  | 'signup'
  | 'dashboard'
  | 'browse-states'
  | 'site-detail'
  | 'booking'
  | 'my-bookings'
  | 'artisans'
  | 'artisan-registration';

export interface Artisan {
  id: number;
  name: string;
  craft: string;
  state: string;
  location: string;
  experience: string;
  phone: string;
  email: string;
  image: string;
  specialty: string;
}

export interface Booking {
  id: number;
  site: string;
  location: string;
  date: string;
  visitors: number;
  amount: number;
  status: 'booked' | 'cancelled';
  image: string;
  state: string;
  siteId: string;
}

export interface User {
  email: string;
  password: string;
  name: string;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedSiteId, setSelectedSiteId] = useState<string>('');
  const [selectedSite, setSelectedSite] = useState<HeritageSite | null>(null);
  const [registeredArtisans, setRegisteredArtisans] = useState<Artisan[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // ── On mount: restore session from JWT token ──────────────
  React.useEffect(() => {
    const token = getToken();
    const savedUser = localStorage.getItem('currentUser');

    if (token && savedUser) {
      const user = JSON.parse(savedUser);
      setUserName(user.name);
      setIsLoggedIn(true);
      setCurrentPage('dashboard');

      // Load bookings from backend
      bookingsAPI.getMyBookings().then((res: any) => {
        if (res.success && res.data) {
          const mapped = res.data.map((b: any) => ({
            id: b.id,
            site: b.site,
            location: b.location,
            date: b.date,
            visitors: b.visitors,
            amount: b.amount,
            status: b.status,
            image: b.image,
            state: b.state,
            siteId: b.siteId,
          }));
          setBookings(mapped);
        }
      }).catch(() => {});

      // Load artisans from backend
      artisansAPI.getAll().then((res: any) => {
        if (res.success && res.data) {
          setRegisteredArtisans(res.data);
        }
      }).catch(() => {});
    }
  }, []);

  const handleNavigate = (page: string, state?: string, siteId?: string, site?: HeritageSite) => {
    setCurrentPage(page as Page);
    if (state) setSelectedState(state);
    if (siteId) setSelectedSiteId(siteId);
    if (site) setSelectedSite(site);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = (name: string) => {
    setUserName(name);
    setIsLoggedIn(true);
    // Load bookings after login
    bookingsAPI.getMyBookings().then((res: any) => {
      if (res.success && res.data) {
        setBookings(res.data.map((b: any) => ({
          id: b.id,
          site: b.site,
          location: b.location,
          date: b.date,
          visitors: b.visitors,
          amount: b.amount,
          status: b.status,
          image: b.image,
          state: b.state,
          siteId: b.siteId,
        })));
      }
    }).catch(() => {});
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserName('');
    setCurrentPage('landing');
    setBookings([]);
    removeToken();
  };

  const handleArtisanRegistration = async (formData: ArtisanFormData) => {
    try {
      const res = await artisansAPI.register(formData);
      if (res.success && res.data) {
        setRegisteredArtisans(prev => [...prev, res.data]);
      }
    } catch (err) {
      console.error('Artisan registration failed:', err);
    }
  };

  const handleAddBooking = (booking: Booking) => {
    setBookings(prev => [...prev, booking]);
  };

  const handleCancelBooking = async (id: number) => {
    try {
      const res = await bookingsAPI.cancel(id);
      if (res.success) {
        setBookings(prev => prev.map(b =>
          b.id === id ? { ...b, status: 'cancelled' as const } : b
        ));
      }
    } catch (err) {
      console.error('Cancel booking failed:', err);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage onNavigate={handleNavigate} />;
      case 'login':
        return <LoginPage onNavigate={handleNavigate} onLogin={handleLogin} registeredUsers={[]} />;
      case 'signup':
        return <SignupPage onNavigate={handleNavigate} onSignup={() => {}} registeredUsers={[]} />;
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} userName={userName} onLogout={handleLogout} />;
      case 'browse-states':
        return <BrowseStatesPage onNavigate={handleNavigate} userName={userName} onLogout={handleLogout} />;
      case 'site-detail':
        return <SiteDetailPage onNavigate={handleNavigate} userName={userName} selectedState={selectedState} selectedSiteId={selectedSiteId} selectedSite={selectedSite} onLogout={handleLogout} />;
      case 'booking':
        return <BookingPage onNavigate={handleNavigate} userName={userName} selectedSite={selectedSite} onAddBooking={handleAddBooking} onLogout={handleLogout} />;
      case 'my-bookings':
        return <MyBookingsPage onNavigate={handleNavigate} userName={userName} bookings={bookings} onCancelBooking={handleCancelBooking} onLogout={handleLogout} />;
      case 'artisans':
        return <ArtisansPage onNavigate={handleNavigate} userName={userName} registeredArtisans={registeredArtisans} onLogout={handleLogout} />;
      case 'artisan-registration':
        return <ArtisanRegistrationPage onNavigate={handleNavigate} userName={userName} onRegister={handleArtisanRegistration} onLogout={handleLogout} />;
      default:
        return <LandingPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen">
      {renderPage()}
    </div>
  );
}
