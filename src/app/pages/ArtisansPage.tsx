import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { RippleButton } from '../components/RippleButton';
import { ArrowLeft, MapPin, Phone, Mail, Award, Filter } from 'lucide-react';
import { Artisan } from '../App';
import { artisansAPI } from '../services/api';

interface ArtisansPageProps {
  onNavigate: (page: string, state?: string, siteId?: string) => void;
  userName: string;
  registeredArtisans: Artisan[];
  onLogout: () => void;
}

export function ArtisansPage({ onNavigate, userName, onLogout }: ArtisansPageProps) {
  const [artisans, setArtisans] = useState<Artisan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState('');
  const [selectedCraft, setSelectedCraft] = useState('');

  const STATES = [
    'All States', 'Uttar Pradesh', 'Karnataka', 'Delhi', 'Rajasthan',
    'Maharashtra', 'Kerala', 'Tamil Nadu', 'Gujarat',
  ];

  const CRAFTS = [
    'All Crafts', 'Traditional Pottery', 'Handloom Weaving', 'Metal Craftsmanship',
    'Miniature Painting', 'Wood Carving', 'Textile Embroidery',
  ];

  // Load artisans from backend
  useEffect(() => {
    const fetchArtisans = async () => {
      setLoading(true);
      try {
        const state = selectedState && selectedState !== 'All States' ? selectedState : undefined;
        const craft = selectedCraft && selectedCraft !== 'All Crafts' ? selectedCraft : undefined;
        const res = await artisansAPI.getAll(state, craft);
        if (res.success && res.data) {
          setArtisans(res.data);
        }
      } catch (err) {
        console.error('Failed to load artisans:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchArtisans();
  }, [selectedState, selectedCraft]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF8DC] via-white to-[#FFF8DC]">
      <Navbar onNavigate={onNavigate} currentPage="artisans" isLoggedIn userName={userName} onLogout={onLogout} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => onNavigate('dashboard')} className="p-2 rounded-full hover:bg-white/80 transition-colors">
            <ArrowLeft className="w-6 h-6 text-[#FF9933]" />
          </button>
          <div>
            <h1 className="text-gray-800">Traditional Artisans</h1>
            <p className="text-gray-600 mt-1">Connect with India's master craftspeople</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Filter className="w-5 h-5 text-[#FF9933]" />
            <h3 className="text-gray-800">Filter Artisans</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-2">Filter by State</label>
              <select value={selectedState} onChange={(e) => setSelectedState(e.target.value)}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF9933]">
                {STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-2">Filter by Craft</label>
              <select value={selectedCraft} onChange={(e) => setSelectedCraft(e.target.value)}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF9933]">
                {CRAFTS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Register Button */}
        <div className="flex justify-end mb-6">
          <RippleButton onClick={() => onNavigate('artisan-registration')} variant="primary">
            + Register as Artisan
          </RippleButton>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-4">🎨</div>
            <p className="text-gray-600">Loading artisans...</p>
          </div>
        ) : artisans.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">🎨</div>
            <h3 className="mb-2 text-gray-800">No Artisans Found</h3>
            <p className="text-gray-600">Try changing your filters or be the first to register!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {artisans.map((artisan) => (
              <div key={artisan.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className="relative h-48">
                  <img src={artisan.image} alt={artisan.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <h3 className="mb-1">{artisan.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-white/90">
                      <Award className="w-4 h-4" />
                      {artisan.craft}
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-gray-600 text-sm">
                      <MapPin className="w-4 h-4 text-[#FF9933]" />
                      {artisan.location}, {artisan.state}
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 text-sm">
                      <Award className="w-4 h-4 text-[#FF9933]" />
                      {artisan.experience} experience
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 text-sm">
                      <Phone className="w-4 h-4 text-[#FF9933]" />
                      {artisan.phone}
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 text-sm">
                      <Mail className="w-4 h-4 text-[#FF9933]" />
                      {artisan.email}
                    </div>
                  </div>

                  <div className="p-3 bg-[#FFF8DC] rounded-xl mb-4">
                    <p className="text-sm text-gray-700 line-clamp-2">{artisan.specialty}</p>
                  </div>

                  <RippleButton variant="outline" className="w-full" onClick={() => {}}>
                    Contact Artisan
                  </RippleButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
