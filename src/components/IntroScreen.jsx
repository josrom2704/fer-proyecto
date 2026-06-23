import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const phrases = [
  "Hola.",
  "Esta es la persona que has construido.",
  "Eres más fuerte de lo que crees.",
  "Tu esfuerzo tiene sentido.",
  "No dejes que un mal día te haga olvidar todo un año de crecimiento."
];

export default function IntroScreen({ onComplete }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < phrases.length - 1) {
      const timer = setTimeout(() => setIndex(index + 1), 3000);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => onComplete(), 4000);
      return () => clearTimeout(timer);
    }
  }, [index, onComplete]);

  return (
    <div style={{
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column', 
      justifyContent: 'center', 
      alignItems: 'center',
      padding: '40px',
      textAlign: 'center'
    }}>
      <AnimatePresence mode="wait">
        <motion.h2
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 1 }}
          style={{ fontWeight: 300, fontSize: '24px', lineHeight: '1.4' }}
        >
          {phrases[index]}
        </motion.h2>
      </AnimatePresence>
    </div>
  );
}
