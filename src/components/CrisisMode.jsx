import React, { useState, useEffect } from 'react';
import { Phone, Heart, Wind } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CrisisMode({ onExit }) {
  const [breathPhase, setBreathPhase] = useState('Inhala');

  useEffect(() => {
    const cycle = setInterval(() => {
      setBreathPhase(prev => {
        if (prev === 'Inhala') return 'Sostén';
        if (prev === 'Sostén') return 'Exhala';
        return 'Inhala';
      });
    }, 4000); // 4 seconds per phase roughly
    return () => clearInterval(cycle);
  }, []);

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(11, 19, 43, 0.98)',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      padding: '40px 24px',
      overflowY: 'auto'
    }} className="fade-in">
      
      <button className="btn-ghost" onClick={onExit} style={{ alignSelf: 'flex-start', marginBottom: '40px' }}>
        Terminar Crisis
      </button>

      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h2 style={{ color: 'var(--danger)', marginBottom: '8px' }}>Tranquilo, estoy contigo</h2>
        <p>Sigue el círculo y respira conmigo.</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px', marginBottom: '40px' }}>
        <motion.div
          animate={{
            scale: breathPhase === 'Inhala' ? 1.5 : breathPhase === 'Sostén' ? 1.5 : 1,
            opacity: breathPhase === 'Sostén' ? 0.8 : 1
          }}
          transition={{ duration: 4, ease: "easeInOut" }}
          style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: 'rgba(91, 192, 190, 0.2)',
            border: '2px solid var(--highlight-color)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'var(--highlight-color)',
            fontWeight: 'bold'
          }}
        >
          {breathPhase}
        </motion.div>
      </div>

      <div className="glass-card" style={{ marginBottom: '20px' }}>
        <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Wind size={18} /> Técnica 5-4-3-2-1
        </h4>
        <ul style={{ paddingLeft: '20px', fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.8' }}>
          <li>Piensa en 5 cosas que puedes ver.</li>
          <li>4 cosas que puedes tocar.</li>
          <li>3 cosas que puedes escuchar.</li>
          <li>2 cosas que puedes oler.</li>
          <li>1 cosa que puedes saborear.</li>
        </ul>
      </div>

      <button className="btn-primary" style={{ marginBottom: '16px', background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
        <Heart size={18} /> Reproducir Mensaje de Mi Yo del Futuro
      </button>

      <button className="btn-primary" style={{ background: 'var(--danger)' }}>
        <Phone size={18} /> Contactar a alguien de confianza
      </button>

    </div>
  );
}
