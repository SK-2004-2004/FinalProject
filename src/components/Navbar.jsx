import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { RadioReceiver } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="navbar glass-panel">
      <Link to="/" className="nav-brand">
        <RadioReceiver size={28} color="#60a5fa" />
        <span>SirenAlert</span>
      </Link>
      <div className="nav-links">
        <NavLink 
          to="/" 
          className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
        >
          Home
        </NavLink>
        <NavLink 
          to="/system" 
          className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
        >
          System
        </NavLink>
        <NavLink 
          to="/hospitals" 
          className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
        >
          Hospitals
        </NavLink>
        <NavLink 
          to="/admin" 
          className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          style={{ color: 'var(--accent-emerald)' }}
        >
          Logs
        </NavLink>
      </div>
    </nav>
  );
};

export default Navbar;
