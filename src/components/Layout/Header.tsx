import React from 'react';
import './Header.css';

export const Header: React.FC = () => {
  return (
    <header className="app-header">
      <div className="header-content">
        <h1 className="header-title">Selvkostkalkulator – Avløp</h1>
        <p className="header-subtitle">Beregningsverktøy for norske kommuner</p>
      </div>
    </header>
  );
};
