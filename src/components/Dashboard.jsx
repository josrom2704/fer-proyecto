import React from 'react';
import { Shield, Sparkles, Clock, Heart } from 'lucide-react';

export default function Dashboard({ onNavigate }) {
  return (
    <div className="app-container fade-in">
      <div className="header">
        <p style={{ opacity: 0.7 }}>Bienvenido de nuevo</p>
        <h1 className="header-title">Espejo Emocional</h1>
      </div>

      <div className="glass-card" style={{ padding: '30px', textAlign: 'center', marginBottom: '24px' }}>
        <Sparkles size={40} color="var(--highlight-color)" style={{ marginBottom: '16px' }} />
        <h3 style={{ fontSize: '20px' }}>Tu IA dice:</h3>
        <p style={{ fontSize: '16px', color: 'var(--text-primary)' }}>
          "Recuerda que hace dos meses te daba miedo exponer y ya realizaste tres presentaciones con éxito."
        </p>
      </div>

      <h3 style={{ marginTop: '20px', marginBottom: '16px' }}>Tus Herramientas</h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div className="glass-card" onClick={() => onNavigate('timeline')} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <Clock size={32} color="var(--text-secondary)" style={{ marginBottom: '12px' }} />
          <span style={{ fontWeight: 500 }}>Línea Temporal</span>
        </div>

        <div className="glass-card" onClick={() => onNavigate('courage')} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <Shield size={32} color="var(--success)" style={{ marginBottom: '12px' }} />
          <span style={{ fontWeight: 500 }}>Banco de Valentía</span>
        </div>
      </div>

      <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'center' }}>
        <button 
          className="btn-sos pulse-animation" 
          onClick={() => onNavigate('crisis')}
        >
          SOS
        </button>
      </div>
      <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '14px', opacity: 0.6 }}>Modo Crisis</p>
    </div>
  );
}
