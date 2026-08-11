import React, { useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import AboutSection from './components/AboutSection';
import Contact from './components/Contact';
import InteractiveBackground from './components/InteractiveBackground';
import './App.css';

function App() {
  // Set variabel CSS global ke Cyber Pink (#ec4899)
  useEffect(() => {
    document.documentElement.style.setProperty('--accent-primary', '#ec4899');
    document.documentElement.style.setProperty('--accent-secondary', '#f472b6');
    document.documentElement.style.setProperty('--accent-glow', 'rgba(236, 72, 153, 0.35)');
  }, []);

  return (
    <div style={{ 
      position: 'relative',
      minHeight: '100vh', 
      color: '#ffffff',
      overflowX: 'hidden'
    }}>
      {/* 1. Latar Belakang Partikel & Spotlight Kursor Interaktif */}
      <InteractiveBackground />

      {/* 2. Navigation Bar */}
      <Navbar />

      {/* 3. Hero Section */}
      <main style={{ position: 'relative', zIndex: 1 }}>
        <Hero />

        {/* 4. Section Tentang Saya & Modal Carousel Karya */}
        <AboutSection />

        {/* 5. Section Kontak & Social Links */}
        <div style={{ width: '100%', margin: '0 auto', padding: '0 4% 60px 4%', boxSizing: 'border-box' }}>
          <Contact />
        </div>
      </main>
    </div>
  );
}

export default App;