import React, { useState, useEffect } from 'react';
import { Phone, Heart, Wind, ArrowLeft, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import { getMessages, generateEvidenceResponse } from '../utils/storage';

export default function CrisisMode({ onExit }) {
  const [breathPhase, setBreathPhase] = useState('Inhala');
  const [timer, setTimer] = useState(4);
  const [showGrounding, setShowGrounding] = useState(false);
  const [groundingStep, setGroundingStep] = useState(0);
  const [showMessage, setShowMessage] = useState(false);
  const [evidence, setEvidence] = useState('');

  const groundingSteps = [
    { num: 5, sense: 'VER', prompt: '¿Qué 5 cosas puedes ver ahora mismo?' },
    { num: 4, sense: 'TOCAR', prompt: '¿Qué 4 cosas puedes tocar?' },
    { num: 3, sense: 'ESCUCHAR', prompt: '¿Qué 3 cosas puedes escuchar?' },
    { num: 2, sense: 'OLER', prompt: '¿Qué 2 cosas puedes oler?' },
    { num: 1, sense: 'SABOREAR', prompt: '¿Qué 1 cosa puedes saborear?' },
  ];

  useEffect(() => {
    setEvidence(generateEvidenceResponse());
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          setBreathPhase(p => {
            if (p === 'Inhala') return 'Sostén';
            if (p === 'Sostén') return 'Exhala';
            return 'Inhala';
          });
          return 4;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const userMessages = getMessages();

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'linear-gradient(180deg, rgba(11, 19, 43, 0.99), rgba(11, 19, 43, 1))',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      overflowY: 'auto',
      maxWidth: '480px',
      margin: '0 auto',
    }} className="fade-in">
      <div style={{ padding: '24px', paddingBottom: '40px' }}>
        <button className="btn-ghost" onClick={onExit} style={{ marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeft size={18} /> Salir del Modo Crisis
        </button>

        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h2 style={{ color: 'var(--highlight-color)', marginBottom: '8px', fontSize: '22px' }}>Estoy contigo. Respira.</h2>
          <p style={{ fontSize: '14px' }}>Sigue el círculo y respira conmigo.</p>
        </div>

        {/* Breathing Circle */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px', marginBottom: '30px' }}>
          <motion.div
            animate={{
              scale: breathPhase === 'Inhala' ? 1.6 : breathPhase === 'Sostén' ? 1.6 : 1,
              opacity: breathPhase === 'Sostén' ? 0.7 : 1,
            }}
            transition={{ duration: 4, ease: "easeInOut" }}
            style={{
              width: '110px',
              height: '110px',
              borderRadius: '50%',
              background: breathPhase === 'Exhala'
                ? 'rgba(91, 192, 190, 0.1)'
                : 'rgba(91, 192, 190, 0.2)',
              border: '2px solid var(--highlight-color)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              color: 'var(--highlight-color)',
              fontWeight: 600,
              gap: '4px',
            }}
          >
            <span style={{ fontSize: '18px' }}>{breathPhase}</span>
            <span style={{ fontSize: '28px', fontWeight: 700 }}>{timer}</span>
          </motion.div>
        </div>

        {/* Grounding 5-4-3-2-1 */}
        <div className="glass-card" style={{ marginBottom: '16px' }}>
          <button
            onClick={() => { setShowGrounding(!showGrounding); setGroundingStep(0); }}
            style={{
              background: 'none', border: 'none', color: 'var(--text-primary)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px',
              width: '100%', padding: 0, fontSize: '16px', fontWeight: 600,
            }}
          >
            <Wind size={20} color="var(--highlight-color)" />
            Técnica 5-4-3-2-1
          </button>

          {showGrounding && (
            <div className="fade-in" style={{ marginTop: '16px' }}>
              <div style={{
                background: 'rgba(91, 192, 190, 0.1)',
                borderRadius: '12px',
                padding: '20px',
                textAlign: 'center',
                marginBottom: '16px',
              }}>
                <p style={{ fontSize: '48px', fontWeight: 700, color: 'var(--highlight-color)' }}>
                  {groundingSteps[groundingStep].num}
                </p>
                <p style={{ fontSize: '14px', fontWeight: 600, letterSpacing: '2px', marginBottom: '8px', color: 'var(--highlight-color)' }}>
                  {groundingSteps[groundingStep].sense}
                </p>
                <p style={{ fontSize: '16px' }}>{groundingSteps[groundingStep].prompt}</p>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                {groundingStep > 0 && (
                  <button className="btn-ghost" onClick={() => setGroundingStep(groundingStep - 1)} style={{ flex: 1 }}>
                    ← Anterior
                  </button>
                )}
                {groundingStep < groundingSteps.length - 1 && (
                  <button className="btn-primary" onClick={() => setGroundingStep(groundingStep + 1)} style={{ flex: 1 }}>
                    Siguiente →
                  </button>
                )}
                {groundingStep === groundingSteps.length - 1 && (
                  <button className="btn-primary" onClick={() => setShowGrounding(false)} style={{ flex: 1, background: 'var(--success)' }}>
                    ✓ Completado
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Evidence Message */}
        {evidence && (
          <div className="glass-card" style={{ border: '1px solid rgba(91, 192, 190, 0.2)', marginBottom: '16px' }}>
            <h4 style={{ color: 'var(--highlight-color)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              <Heart size={16} /> Tu evidencia real:
            </h4>
            <p style={{ fontSize: '14px', color: '#fff', lineHeight: '1.6' }}>{evidence}</p>
          </div>
        )}

        {/* User's own messages */}
        {userMessages.length > 0 && (
          <button className="btn-primary" style={{ marginBottom: '16px', background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
            <Play size={18} /> Reproducir Mensaje de Mi Yo del Futuro
          </button>
        )}

        {/* Emergency Contact */}
        <a href="tel:800-290-0024" style={{ textDecoration: 'none', display: 'block' }}>
          <button className="btn-primary" style={{ background: 'var(--danger)', width: '100%' }}>
            <Phone size={18} /> Línea de crisis: 800-290-0024
          </button>
        </a>
      </div>
    </div>
  );
}
