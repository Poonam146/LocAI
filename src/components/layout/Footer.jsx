import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Heart, Globe, Share2, Mail } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="w-full bg-slate-950 border-t border-slate-800 text-slate-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md">
                <MapPin className="w-4 h-4" />
              </div>
              <span className="text-lg font-black text-white tracking-tight">
                Loc<span className="text-indigo-400">AI</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your AI Local Guide helping you discover nearby restaurants, cafés, tourist spots, and personalized recommendations.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Navigation</h4>
            <ul className="space-y-1.5 text-xs">
              <li><Link to="/" className="hover:text-indigo-400 transition-colors">Home</Link></li>
              <li><Link to="/explore" className="hover:text-indigo-400 transition-colors">Explore Places</Link></li>
              <li><Link to="/map" className="hover:text-indigo-400 transition-colors">Interactive Map</Link></li>
              <li><Link to="/places" className="hover:text-indigo-400 transition-colors">Places Directory</Link></li>
              <li><Link to="/trip-planner" className="hover:text-indigo-400 transition-colors">Trip Planner</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Categories</h4>
            <ul className="space-y-1.5 text-xs">
              <li><Link to="/explore" className="hover:text-indigo-400 transition-colors">Restaurants & Cafés</Link></li>
              <li><Link to="/explore" className="hover:text-indigo-400 transition-colors">Parks & Nature</Link></li>
              <li><Link to="/explore" className="hover:text-indigo-400 transition-colors">Historic Tourist Attractions</Link></li>
              <li><Link to="/explore" className="hover:text-indigo-400 transition-colors">Hotels & Staycations</Link></li>
              <li><Link to="/explore" className="hover:text-indigo-400 transition-colors">Shopping & Malls</Link></li>
            </ul>
          </div>

          {/* Social / Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Connect</h4>
            <div className="flex items-center gap-2">
              <a href="#" aria-label="Website" className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors">
                <Globe className="w-4 h-4" />
              </a>
              <a href="#" aria-label="Share" className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors">
                <Share2 className="w-4 h-4" />
              </a>
              <a href="#" aria-label="Email" className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors">
                <Mail className="w-4 h-4" />
              </a>
            </div>
            <p className="text-[11px] text-slate-400">
              LocAI Minor College Project Prototype. Built with React & Vite.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© 2026 LocAI — Your AI Local Guide. All rights reserved.</p>
          <div className="flex items-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>for local discovery</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
