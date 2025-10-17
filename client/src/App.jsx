import React from 'react';
import { NavLink, Route, Routes, Navigate } from 'react-router-dom';
import HotelDashboard from './components/HotelDashboard.jsx';
import NGODashboard from './components/NGODashboard.jsx';

export default function App() {
  return (
    <>
      <header>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontWeight: 800 }}>FoodShare</span>
          <span className="small">Donate leftover food to nearby NGOs</span>
        </div>
        <nav>
          <NavLink to="/hotel" className={({ isActive }) => (isActive ? 'active' : '')}>Hotel</NavLink>
          <NavLink to="/ngo" className={({ isActive }) => (isActive ? 'active' : '')}>NGO</NavLink>
        </nav>
      </header>
      <div className="container">
        <Routes>
          <Route path="/hotel" element={<HotelDashboard />} />
          <Route path="/ngo" element={<NGODashboard />} />
          <Route path="*" element={<Navigate to="/hotel" replace />} />
        </Routes>
      </div>
    </>
  );
}
