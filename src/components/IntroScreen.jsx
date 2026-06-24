import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const phrases = [
  "Hola.",
  "Esta app no te va a dar frases vacías.",
  "Te va a mostrar evidencia real de quién eres.",
  "Cada logro que registres aquí se convierte en tu escudo.",
  "Cuando la ansiedad diga que no puedes, ECHO te recordará que ya lo hiciste.",
  "Tus miedos no definen tu historia. Tu valentía sí.",
  "Cada examen superado, cada presentación completada, cada día que seguiste adelante...",
  "Todo eso cuenta. Todo eso eres tú.",
  "No eres tus peores días. Eres la suma de todos tus pasos.",
  "Hoy empieza tu registro de crecimiento.",
  "Esta es la persona que has construido.",
  "No dejes que un mal día te haga olvidar todo un año de crecimiento."
];

export default function IntroScreen({ onComplete }) {
  const [index, setIndex] = useState(0);
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    if (skipped) return;
    if (index < phrases.length - 1) {
      const timer = setTimeout(() => setIndex(index + 1), 2800);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => onComplete(), 3500);
      return () => clearTimeout(timer);
    }
  }, [index, onComplete, skipped]);

  const handleSkip = () => {
    setSkipped(true);
    onComplete();
  };

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '40px',
      textAlign: 'center',
      position: 'relative',
      background: 'radial-gradient(ellipse at center, rgba(91, 192, 190, 0.08) 0%, transparent 70%)',
    }}>
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5 }}
        style={{ marginBottom: '60px' }}
      >
        <h1 style={{
          fontSize: '48px',
          fontWeight: 700,
          letterSpacing: '12px',
          background: 'linear-gradient(135deg, var(--highlight-color), var(--text-secondary))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>ECHO</h1>
        <p style={{ fontSize: '12px', letterSpacing: '4px', opacity: 0.5, marginTop: '8px' }}>TU ESPEJO EMOCIONAL</p>
      </motion.div>

      {/* Phrase */}
      <div style={{ minHeight: '80px', display: 'flex', alignItems: 'center' }}>
        <AnimatePresence mode="wait">
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.8 }}
            style={{
              fontWeight: 300,
              fontSize: '20px',
              lineHeight: '1.5',
              color: 'var(--text-secondary)',
              maxWidth: '340px',
            }}
          >
            {phrases[index]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Progress dots */}
      <div style={{ display: 'flex', gap: '6px', marginTop: '40px' }}>
        {phrases.map((_, i) => (
          <div key={i} style={{
            width: i === index ? '20px' : '6px',
            height: '6px',
            borderRadius: '3px',
            background: i <= index ? 'var(--highlight-color)' : 'rgba(255,255,255,0.15)',
            transition: 'all 0.3s ease',
          }} />
        ))}
      </div>

      {/* Skip button */}
      <button
        onClick={handleSkip}
        style={{
          position: 'absolute',
          bottom: '40px',
          right: '24px',
          background: 'none',
          border: 'none',
          color: 'rgba(255,255,255,0.3)',
          cursor: 'pointer',
          fontSize: '14px',
        }}
      >
        Saltar →
      </button>
    </div>
  );
}
