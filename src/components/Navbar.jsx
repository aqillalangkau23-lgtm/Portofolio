import React from 'react';
import { FaFileDownload } from 'react-icons/fa';

export default function Navbar() {
  const scrollToSection = (e, id) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      width: '100%',
      backgroundColor: 'rgba(10, 11, 16, 0.85)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      boxSizing: 'border-box'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxSizing: 'border-box'
      }}>
        
        {/* LOGO ASYL DENGAN AKSEN CYBER PINK */}
        <a href="#" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div>
            <span style={{ fontSize: '1.25rem', fontWeight: '900', color: '#ffffff', letterSpacing: '-0.5px'}}>
              Hai! Welcome to my  portofolio <span style={{ color: '#ec4899' }}></span>
            </span>
            <span style={{ 
              display: 'block', 
              fontSize: '0.65rem', 
              color: '#64748b', 
              fontWeight: '600', 
              letterSpacing: '1px',
              marginTop: '-2px'
            }}>
              PORTFOLIO 2026
            </span>
          </div>
        </a>

        {/* MENU NAVIGASI KANAN */}
        <div className="navbar-links" style={{ display: 'flex', gap: '18px', alignItems: 'center' }}>
          <a 
            href="#tentang-saya" 
            onClick={(e) => scrollToSection(e, 'tentang-saya')}
            style={{ color: '#cbd5e1', textDecoration: 'none', fontSize: '0.88rem', fontWeight: '500', transition: 'all 0.2s' }}
          >
            Pengalaman
          </a>

          <a 
            href="#tentang-saya" 
            onClick={(e) => scrollToSection(e, 'tentang-saya')}
            style={{ color: '#cbd5e1', textDecoration: 'none', fontSize: '0.88rem', fontWeight: '500', transition: 'all 0.2s' }}
          >
            Organisasi
          </a>

          {/* TOMBOL UNDUH CV (PDF) */}
          <a 
            href="/CV-Aqilla-Sofia.pdf" 
            download="CV-Aqilla-Sofia.pdf"
            style={{ 
              color: '#ec4899', 
              textDecoration: 'none', 
              fontSize: '0.85rem', 
              fontWeight: '700', 
              background: 'rgba(236, 72, 153, 0.1)',
              border: '1px solid rgba(236, 72, 153, 0.4)', 
              padding: '8px 16px', 
              borderRadius: '12px',
              transition: 'all 0.3s ease',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(236, 72, 153, 0.2)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(236, 72, 153, 0.1)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <FaFileDownload size={13} /> Unduh CV
          </a>
        </div>

      </div>
    </header>
  );
}