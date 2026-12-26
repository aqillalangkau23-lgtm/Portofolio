import React, { useState, useEffect, useRef } from 'react';

const pianoMelody = [
  261.63, 392.00, 329.63, 523.25, 392.00, 329.63, 293.66, 440.00,
  349.23, 523.25, 440.00, 349.23, 329.63, 493.88, 392.00, 523.25
];

function playPianoNote(context, frequency) {
  const startTime = context.currentTime;
  const noteGain = context.createGain();
  noteGain.gain.setValueAtTime(0.0001, startTime);
  noteGain.gain.exponentialRampToValueAtTime(0.13, startTime + 0.018);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.25);
  noteGain.connect(context.destination);

  [[1, 1], [2, 0.32], [3, 0.12]].forEach(([harmonic, volume]) => {
    const oscillator = context.createOscillator();
    const partialGain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency * harmonic, startTime);
    partialGain.gain.setValueAtTime(volume, startTime);
    oscillator.connect(partialGain);
    partialGain.connect(noteGain);
    oscillator.start(startTime);
    oscillator.stop(startTime + 1.3);
  });
}

export default function Hero() {
  const roles = ["Frontend Developer", "UI/UX Designer", "Creative Media Head"];
  const [currentRole, setCurrentRole] = useState(0);

  // State Fitur Interaktif Lanyard Physics & Hologram
  const [isFlipped, setIsFlipped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [velocity, setVelocity] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [copiedToast, setCopiedToast] = useState(false);

  const startPos = useRef({ x: 0, y: 0 });
  const lastPos = useRef({ x: 0, y: 0 });
  const animFrameRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef(null);
  const audioTimerRef = useRef(null);
  const noteIndexRef = useRef(0);
  const audioPlayingRef = useRef(false);
  const audioRequestRef = useRef(0);

  // Role Switcher Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentRole((prev) => (prev + 1) % roles.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // Web Audio Click Sound (Haptic Audio Feedback)
  const playClickSound = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch (e) {
      // Ignore if browser restricts audio
    }
  };

  const toggleAudio = () => {
    if (audioPlayingRef.current) {
      audioPlayingRef.current = false;
      audioRequestRef.current += 1;
      if (audioTimerRef.current !== null) {
        window.clearInterval(audioTimerRef.current);
        audioTimerRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.suspend();
      }
      setIsPlaying(false);
    } else {
      audioPlayingRef.current = true;
      const requestId = ++audioRequestRef.current;
      try {
        if (!audioCtxRef.current) {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          audioCtxRef.current = new AudioContext();
        }

        const context = audioCtxRef.current;
        context.resume().then(() => {
          if (!audioPlayingRef.current || requestId !== audioRequestRef.current) return;

          const playNextNote = () => {
            playPianoNote(context, pianoMelody[noteIndexRef.current]);
            noteIndexRef.current = (noteIndexRef.current + 1) % pianoMelody.length;
          };

          playNextNote();
          audioTimerRef.current = window.setInterval(playNextNote, 520);
          setIsPlaying(true);
        }).catch((err) => {
          if (requestId === audioRequestRef.current) {
            audioPlayingRef.current = false;
            setIsPlaying(false);
            console.error('Piano audio error:', err);
          }
        });
      } catch (err) {
        audioPlayingRef.current = false;
        setIsPlaying(false);
        console.error('Piano audio error:', err);
      }
    }
  };

  useEffect(() => {
    return () => {
      audioPlayingRef.current = false;
      audioRequestRef.current += 1;
      if (audioTimerRef.current !== null) {
        window.clearInterval(audioTimerRef.current);
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  // ----------------------------------------------------
  // REALISTIC PENDULUM SPRING PHYSICS ANIMATION LOOP
  // ----------------------------------------------------
  useEffect(() => {
    if (isDragging) return;

    let currentX = dragOffset.x;
    let currentY = dragOffset.y;
    let vx = velocity.x;
    let vy = velocity.y;

    const springK = 0.08;
    const damp = 0.82;

    const updatePhysics = () => {
      const ax = -springK * currentX;
      const ay = -springK * currentY;

      vx = (vx + ax) * damp;
      vy = (vy + ay) * damp;

      currentX += vx;
      currentY += vy;

      setDragOffset({ x: currentX, y: currentY });
      setVelocity({ x: vx, y: vy });

      if (Math.abs(currentX) > 0.1 || Math.abs(currentY) > 0.1 || Math.abs(vx) > 0.1 || Math.abs(vy) > 0.1) {
        animFrameRef.current = requestAnimationFrame(updatePhysics);
      } else {
        setDragOffset({ x: 0, y: 0 });
        setVelocity({ x: 0, y: 0 });
      }
    };

    animFrameRef.current = requestAnimationFrame(updatePhysics);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isDragging]);

  // Handler Mouse / Touch Drag Lanyard
  const handleMouseDown = (e) => {
    setIsDragging(true);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    startPos.current = { x: clientX - dragOffset.x, y: clientY - dragOffset.y };
    lastPos.current = { x: clientX, y: clientY };
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const newX = clientX - startPos.current.x;
      const newY = clientY - startPos.current.y;

      const vx = clientX - lastPos.current.x;
      const vy = clientY - lastPos.current.y;
      lastPos.current = { x: clientX, y: clientY };

      setDragOffset({
        x: Math.max(-150, Math.min(150, newX)),
        y: Math.max(-20, Math.min(180, newY))
      });
      setVelocity({ x: vx, y: vy });
    };

    const handleMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
        playClickSound();
      }
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleMouseMove, { passive: true });
      window.addEventListener('touchend', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleMouseMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging]);

  // 3D Card Holographic Mouse Tracking
  const handleCardMouseMove = (e) => {
    if (isDragging) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rx = -((y - centerY) / centerY) * 18;
    const ry = ((x - centerX) / centerX) * 18;

    setTilt({ rx, ry });
    setGlare({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 0.35
    });
  };

  const handleCardMouseLeave = () => {
    if (!isDragging) {
      setTilt({ rx: 0, ry: 0 });
      setGlare({ x: 50, y: 50, opacity: 0 });
    }
  };

  const copyIdNumber = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText("2026-INFORMATIKA");
    playClickSound();
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2000);
  };

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const pendulumAngle = dragOffset.x * 0.18 + velocity.x * 0.4;

  return (
    // ✅ Uses .hero-section CSS class — responsive via @media in App.css
    <section className="hero-section">

      {/* 🌌 SOFT AMBIENT GLOW BACKGROUND */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '-2%',
        width: '500px',
        height: '500px',
        background: 'radial-gradient(circle, var(--accent-glow, rgba(59, 130, 246, 0.12)) 0%, transparent 70%)',
        zIndex: 0,
        pointerEvents: 'none',
        filter: 'blur(100px)'
      }} />

      <div style={{
        position: 'absolute',
        bottom: '0%',
        right: '2%',
        width: '400px',
        height: '400px',
        background: 'radial-gradient(circle, rgba(168, 85, 247, 0.08) 0%, transparent 70%)',
        zIndex: 0,
        pointerEvents: 'none',
        filter: 'blur(100px)'
      }} />

      {/* ======================================================
          📦 SISI KIRI: TEKS INFORMASI
          Uses .hero-text-col for responsive order/alignment
          ====================================================== */}
      <div className="hero-text-col">

        {/* Badge Status */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(34, 197, 94, 0.1)',
          border: '1px solid rgba(34, 197, 94, 0.25)',
          padding: '6px 16px',
          borderRadius: '20px',
          fontSize: '0.8rem',
          fontWeight: '600',
          color: '#4ade80',
          marginBottom: '20px'
        }}>
          <span style={{ width: '8px', height: '8px', backgroundColor: '#22c55e', borderRadius: '50%', boxShadow: '0 0 8px #22c55e' }} />
          Terbuka untuk Kolaborasi & Proyek
        </div>

        <p style={{ color: 'var(--accent-secondary, #60a5fa)', fontWeight: '700', letterSpacing: '1.5px', textTransform: 'uppercase', fontSize: '0.85rem', margin: '0 0 8px 0' }}>
          — S1 INFORMATIKA
        </p>

        {/* ✅ NAMA — uses .hero-title for responsive font-size */}
        <h1 className="hero-title">
          Aqilla Sofia<br />Yaqutah Langkau
        </h1>

        <h3 style={{ fontSize: '1.15rem', color: '#cbd5e1', fontWeight: '500', marginBottom: '16px' }}>
          Saya seorang <span style={{ color: 'var(--accent-secondary, #60a5fa)', fontWeight: '700', borderBottom: '2px dashed var(--accent-primary, #3b82f6)' }}>{roles[currentRole]}</span>
        </h3>

        <p style={{ fontSize: '0.93rem', color: '#94a3b8', marginBottom: '28px', lineHeight: '1.7', maxWidth: '560px' }}>
          Halo! Saya Aqilla, mahasiswi Teknik Informatika Universitas Esa Unggul. Memiliki ketertarikan mendalam pada pengembangan antarmuka web, perancangan desain visual, <i>video editing</i>, dan pembuatan konten media yang interaktif.
        </p>

        {/* Tombol Action */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '30px', flexWrap: 'wrap', alignItems: 'center' }}>
          <a
            href="#tentang-saya"
            onClick={(e) => scrollToSection(e, 'tentang-saya')}
            style={{
              textDecoration: 'none',
              background: 'linear-gradient(135deg, var(--accent-primary, #3b82f6) 0%, #2563eb 100%)',
              color: '#ffffff',
              padding: '11px 24px',
              borderRadius: '12px',
              fontWeight: '700',
              fontSize: '0.88rem',
              boxShadow: '0 10px 20px var(--accent-glow, rgba(59, 130, 246, 0.3))',
              transition: 'all 0.3s ease',
              display: 'inline-flex',
              alignItems: 'center'
            }}
          >
            Lihat Portofolio ↓
          </a>

          {/* 📄 TOMBOL UNDUH CV (PDF) */}
          <a 
  href="/AqilaSofiayl-CV.pdf" 
  download="AqilaSofiayl-CV.pdf"
  target="_blank"
  rel="noopener noreferrer"
  style={{
    textDecoration: 'none',
    background: 'rgba(236, 72, 153, 0.12)',
    color: '#ffffff',
    border: '1px solid rgba(236, 72, 153, 0.5)',
    padding: '8px 16px',
    borderRadius: '12px',
    fontWeight: '700',
    fontSize: '0.85rem',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    boxShadow: '0 0 15px rgba(236, 72, 153, 0.15)',
    transition: 'all 0.3s ease'
  }}
>
  📄 Unduh CV
</a>

          <a
            href="https://wa.me/6285813462446"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              textDecoration: 'none',
              background: 'rgba(24, 25, 38, 0.8)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              padding: '11px 24px',
              borderRadius: '12px',
              fontWeight: '700',
              fontSize: '0.88rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.3s ease'
            }}
          >
            💬 Hubungi Saya
          </a>
        </div>

        {/* ✅ BENTO GRID — uses .hero-bento-grid for responsive columns */}
        <div className="hero-bento-grid">
          <div className="glass-card" style={{ padding: '14px 12px' }}>
            <h4 style={{ color: '#ffffff', fontSize: '1.25rem', fontWeight: '800', margin: '0 0 4px 0' }}>2+</h4>
            <p style={{ color: '#64748b', fontSize: '0.7rem', margin: 0, fontWeight: '500' }}>Pengalaman Industri</p>
          </div>

          <div className="glass-card" style={{ padding: '14px 12px' }}>
            <h4 style={{ color: '#ffffff', fontSize: '1.25rem', fontWeight: '800', margin: '0 0 4px 0' }}>BEM</h4>
            <p style={{ color: '#64748b', fontSize: '0.7rem', margin: 0, fontWeight: '500' }}>Divisi Media & Komtek</p>
          </div>

          <div className="glass-card" style={{ padding: '14px 12px' }}>
            <h4 style={{ color: 'var(--accent-secondary, #60a5fa)', fontSize: '1.25rem', fontWeight: '800', margin: '0 0 4px 0' }}>React</h4>
            <p style={{ color: '#64748b', fontSize: '0.7rem', margin: 0, fontWeight: '500' }}>Core Specialization</p>
          </div>
        </div>

        {/* ✅ VIBE MUSIC WIDGET — uses .hero-music-widget for responsive width */}
        <div className="hero-music-widget">
          <button
            id="music-toggle-btn"
            onClick={toggleAudio}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'var(--accent-primary, #3b82f6)',
              border: 'none',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 12px var(--accent-glow, rgba(59, 130, 246, 0.4))',
              fontSize: '0.85rem',
              flexShrink: 0
            }}
          >
            {isPlaying ? '⏸' : '▶'}
          </button>

          <div style={{ flex: 1, overflow: 'hidden' }}>
            <p style={{ margin: 0, fontSize: '0.82rem', fontWeight: 'bold', color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Original Piano Melody 🎹
            </p>
            <p style={{ margin: 0, fontSize: '0.73rem', color: '#94a3b8' }}>
              {isPlaying ? 'Piano melody playing' : 'Press play for piano'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '3px', alignItems: 'center', height: '18px', flexShrink: 0 }}>
            {[14, 22, 10, 18, 24, 12].map((height, i) => (
              <span
                key={i}
                style={{
                  width: '3px',
                  height: isPlaying ? `${height}px` : '4px',
                  backgroundColor: 'var(--accent-secondary, #3b82f6)',
                  borderRadius: '3px',
                  transition: 'height 0.3s ease'
                }}
              />
            ))}
          </div>
        </div>

      </div>
      {/* END LEFT COLUMN */}

      {/* ======================================================
          🪪 SISI KANAN: LANYARD PHYSICS & HOLOGRAPHIC BADGE
          Uses .hero-lanyard-col for responsive order/margin
          ====================================================== */}
      <div className="hero-lanyard-col">

        {/* PETUNJUK TEKS */}
        <div style={{
          position: 'absolute',
          top: '-40px',
          color: 'rgba(148, 163, 184, 0.65)',
          fontSize: '0.65rem',
          fontWeight: '700',
          letterSpacing: '2px',
          pointerEvents: 'none',
          animation: 'floatAnim 3s infinite ease-in-out'
        }}>
          ↓ GRAB & SWING ↓
        </div>

        {/* ✅ SAFETY BREAKAWAY BUCKLE (Gesper plastik atas) */}
        <div style={{
          position: 'absolute',
          top: '-20px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '28px',
          height: '16px',
          backgroundColor: '#0f172a',
          borderRadius: '4px',
          border: '1px solid #334155',
          boxShadow: '0 4px 6px rgba(0,0,0,0.5), inset 0 1px 2px rgba(255,255,255,0.1)',
          zIndex: 5,
        }}>
          <div style={{ width: '10px', height: '2px', background: '#334155', margin: '4px auto 2px' }} />
          <div style={{ width: '10px', height: '2px', background: '#334155', margin: '0 auto' }} />
        </div>

        {/* ✅ DYNAMIC FLEXING SVG LANYARD STRAP RIBBON */}
        <svg className="hero-lanyard-svg" style={{ zIndex: 1 }}>
          <defs>
            <linearGradient id="strapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
            
            {/* Filter Tekstur Kain Realistis */}
            <filter id="fabricTexture" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" result="noise" />
              <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.25 0" in="noise" result="coloredNoise" />
              <feComposite operator="in" in="coloredNoise" in2="SourceGraphic" result="composite" />
              <feBlend mode="multiply" in="composite" in2="SourceGraphic" />
            </filter>
          </defs>
          
          {/* Left Ribbon Strand Edge */}
          <path
            d={`M 136 0 Q ${136 + dragOffset.x * 0.5} ${70 + dragOffset.y * 0.5}, ${145 + dragOffset.x} ${125 + dragOffset.y}`}
            fill="none"
            stroke="#0f172a"
            strokeWidth="18"
            strokeLinecap="round"
          />
          {/* Left Ribbon Surface with Texture */}
          <path
            d={`M 136 0 Q ${136 + dragOffset.x * 0.5} ${70 + dragOffset.y * 0.5}, ${145 + dragOffset.x} ${125 + dragOffset.y}`}
            fill="none"
            stroke="url(#strapGrad)"
            strokeWidth="16"
            strokeLinecap="round"
            filter="url(#fabricTexture)"
          />

          {/* Right Ribbon Strand Edge */}
          <path
            d={`M 164 0 Q ${164 + dragOffset.x * 0.5} ${70 + dragOffset.y * 0.5}, ${155 + dragOffset.x} ${125 + dragOffset.y}`}
            fill="none"
            stroke="#0f172a"
            strokeWidth="18"
            strokeLinecap="round"
          />
          {/* Right Ribbon Surface with Texture */}
          <path
            d={`M 164 0 Q ${164 + dragOffset.x * 0.5} ${70 + dragOffset.y * 0.5}, ${155 + dragOffset.x} ${125 + dragOffset.y}`}
            fill="none"
            stroke="url(#strapGrad)"
            strokeWidth="16"
            strokeLinecap="round"
            filter="url(#fabricTexture)"
          />
        </svg>

        {/* KAIT METAL PENDULUM CLIP (Realistic SVG Carabiner / Lobster Claw) */}
        <div style={{
          position: 'absolute',
          top: '115px',
          left: 'calc(50% - 12px)',
          width: '24px',
          height: '40px',
          zIndex: 4,
          transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${pendulumAngle}deg)`,
          transition: isDragging ? 'none' : 'transform 0.05s ease-out',
          transformOrigin: 'top center',
          pointerEvents: 'none'
        }}>
          <svg width="24" height="40" viewBox="0 0 24 40">
            <defs>
              <linearGradient id="metalSilver" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="30%" stopColor="#cbd5e1" />
                <stop offset="70%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
            </defs>
            {/* D-Ring Loop attaching to Lanyard */}
            <path d="M 6 4 L 18 4 C 20 4 21 8 18 10 L 6 10 C 3 8 4 4 6 4 Z" fill="none" stroke="#94a3b8" strokeWidth="2.5" />
            {/* Swivel Joint Pivot */}
            <rect x="9" y="10" width="6" height="5" rx="1" fill="#475569" stroke="#1e293b" strokeWidth="1" />
            {/* Lobster Clasp Body */}
            <path d="M 8 15 L 16 15 C 19 15 22 20 20 28 C 18 35 14 38 12 39 C 10 38 6 35 4 28 C 2 20 5 15 8 15 Z" fill="url(#metalSilver)" stroke="#0f172a" strokeWidth="1.5" />
            {/* Clasp opening line */}
            <line x1="12" y1="15" x2="12" y2="28" stroke="#0f172a" strokeWidth="1" opacity="0.5" />
            {/* Hook touching the card */}
            <circle cx="12" cy="37" r="2" fill="#0f172a" />
          </svg>
        </div>

        {/* ✅ WADAH ID CARD CASE TRANSPARAN (Acrylic/Glassmorphism) */}
        <div
          className="hero-id-card-wrapper"
          onMouseDown={handleMouseDown}
          onTouchStart={handleMouseDown}
          onMouseMove={handleCardMouseMove}
          onMouseLeave={handleCardMouseLeave}
          onClick={() => {
            if (Math.abs(dragOffset.x) < 6 && Math.abs(dragOffset.y) < 6) {
              setIsFlipped(!isFlipped);
              playClickSound();
            }
          }}
          style={{
            cursor: isDragging ? 'grabbing' : 'grab',
            transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${pendulumAngle}deg) perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry + (isFlipped ? 180 : 0)}deg)`,
            transition: isDragging ? 'none' : 'transform 0.1s ease-out',
            transformStyle: 'preserve-3d',
            zIndex: 3,
            touchAction: 'none',
            position: 'relative',
          }}
        >
          {/* =====================================
              FRONT FACE (Glass Casing + PVC Card) 
              ===================================== */}
          <div style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            borderTop: '1px solid rgba(255, 255, 255, 0.5)',
            borderLeft: '1px solid rgba(255, 255, 255, 0.4)',
            boxShadow: isDragging
              ? '0 30px 60px rgba(0,0,0,0.6), 0 0 40px var(--accent-glow, rgba(59, 130, 246, 0.3))'
              : '0 25px 50px rgba(0, 0, 0, 0.7), 0 0 20px rgba(255,255,255,0.05)',
            transition: 'box-shadow 0.3s ease',
            padding: '10px',
            paddingTop: '28px',
          }}>
            {/* HOLOGRAPHIC FOIL GLARE OVERLAY */}
            <div style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.4) 0%, rgba(96,165,250,0.15) 30%, transparent 65%)`,
              opacity: glare.opacity,
              pointerEvents: 'none',
              zIndex: 10,
              transition: 'opacity 0.3s',
              borderRadius: '15px'
            }} />

            {/* LUBANG LANYARD (Slot Punch Hole) */}
            <div style={{
              position: 'absolute',
              top: '10px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '45px',
              height: '8px',
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              borderRadius: '10px',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.8), 0 1px 1px rgba(255,255,255,0.2)',
              zIndex: 11
            }} />

            {/* SISI DEPAN CARD (PVC Style) */}
            <div style={{
              position: 'absolute',
              top: '34px',
              bottom: '10px',
              left: '10px',
              right: '10px',
              background: 'linear-gradient(180deg, #1e1e2f 0%, #151623 100%)',
              borderRadius: '10px',
              padding: '16px 12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              boxSizing: 'border-box',
              boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
              overflow: 'hidden'
            }}>
              {/* Hierarki Teks Header */}
              <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '0 2px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--accent-secondary, #60a5fa)', letterSpacing: '0.5px' }}>UNIVERSITAS ESA UNGGUL</span>
                <span style={{ fontSize: '0.7rem', fontWeight: '700', color: '#94a3b8' }}>2026</span>
              </div>

              {/* Foto Profil Realistis */}
              <div style={{ 
                width: '135px', 
                height: '155px', 
                borderRadius: '20px', 
                overflow: 'hidden', 
                border: '2px solid rgba(59, 130, 246, 0.8)', 
                boxShadow: '0 0 12px rgba(59, 130, 246, 0.6), inset 0 0 10px rgba(0,0,0,0.5)',
                marginBottom: '14px', 
                backgroundColor: '#13141f' 
              }}>
                <img
                  src="/foto-aqila.jpg"
                  alt="Aqilla Sofia"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/135x155/1e1e2f/ffffff?text=Foto+Aqilla'; }}
                />
              </div>

              <h4 style={{ color: '#fff', fontSize: '1.1rem', margin: '0 0 4px 0', fontWeight: '800', letterSpacing: '0.5px' }}>Aqilla Sofia Y. L.</h4>

              <p
                onClick={copyIdNumber}
                title="Klik untuk salin ID"
                style={{ color: 'var(--accent-secondary, #60a5fa)', fontSize: '0.8rem', fontWeight: '700', margin: '0 0 10px 0', cursor: 'pointer' }}
              >
                {copiedToast ? '✓ ID Copied!' : 'ID: 2026-INFORMATIKA'}
              </p>

              <div style={{ background: 'rgba(59, 130, 246, 0.15)', padding: '6px 14px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '700', color: '#e2e8f0', border: '1px solid rgba(59, 130, 246, 0.4)' }}>
                UI/UX & FRONTEND DEV
              </div>

              {/* Elemen Keamanan (Barcoding / Magnetic Stripe) */}
              <div style={{ 
                position: 'absolute', 
                bottom: '12px', 
                left: '5%',
                width: '90%', 
                height: '18px', 
                background: 'repeating-linear-gradient(90deg, #fff, #fff 3px, transparent 3px, transparent 6px, #fff 6px, #fff 7px, transparent 7px, transparent 9px)', 
                opacity: 0.85,
                boxShadow: '0 0 8px rgba(255,255,255,0.4)',
                borderRadius: '2px'
              }} />
            </div>
          </div>

          {/* =====================================
              BACK FACE (Glass Casing + WhatsApp QR)
              ===================================== */}
          <div style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            borderTop: '1px solid rgba(255, 255, 255, 0.5)',
            borderRight: '1px solid rgba(255, 255, 255, 0.4)', // Flipped highlight
            boxShadow: isDragging
              ? '0 30px 60px rgba(0,0,0,0.6), 0 0 40px var(--accent-glow, rgba(59, 130, 246, 0.3))'
              : '0 25px 50px rgba(0, 0, 0, 0.7), 0 0 20px rgba(255,255,255,0.05)',
            transition: 'box-shadow 0.3s ease',
            padding: '10px',
            paddingTop: '28px',
          }}>
            {/* LUBANG LANYARD (Slot Punch Hole) - BACK */}
            <div style={{
              position: 'absolute',
              top: '10px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '45px',
              height: '8px',
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              borderRadius: '10px',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.8), 0 1px 1px rgba(255,255,255,0.2)',
              zIndex: 11
            }} />

            {/* SISI BELAKANG CARD (Scan WhatsApp) */}
            <div style={{
              position: 'absolute',
              top: '34px',
              bottom: '10px',
              left: '10px',
              right: '10px',
              background: 'linear-gradient(180deg, #151623 0%, #0f1016 100%)',
              borderRadius: '10px',
              padding: '16px 14px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              boxSizing: 'border-box',
              boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
            }}>
              <div style={{ fontSize: '2.2rem', marginBottom: '8px', textShadow: '0 0 10px rgba(255,255,255,0.2)' }}>🎓</div>
              <h4 style={{ color: '#fff', fontSize: '1.05rem', marginBottom: '6px', fontWeight: '800' }}>Fakultas Ilmu Komputer</h4>
              <p style={{ color: '#94a3b8', fontSize: '0.8rem', lineHeight: '1.5', marginBottom: '16px', fontStyle: 'italic' }}>
                "Membangun antarmuka web yang estetis, fungsional, dan memberikan solusi visual terbaik."
              </p>

              {/* QR Code (Barcode Kotak) Area for WhatsApp */}
              <div style={{ background: '#ffffff', padding: '12px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(255,255,255,0.1)', marginBottom: '10px' }}>
                <img
                  src="/whatsapp-qr.png"
                  alt="Barcode Kotak WhatsApp"
                  style={{ width: '110px', height: '110px', display: 'block', objectFit: 'contain' }}
                  onError={(e) => { 
                    // Fallback ke API jika foto barcode belum ada di folder public
                    e.target.src = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://wa.me/6285813462446'; 
                  }}
                />
              </div>
              
              <p style={{ color: '#22c55e', fontSize: '0.8rem', fontWeight: '800', margin: '0', letterSpacing: '1px' }}>SCAN TO WHATSAPP</p>
            </div>
          </div>
        </div>
        {/* END ID CARD */}

      </div>
      {/* END RIGHT COLUMN */}

    </section>
  );
}