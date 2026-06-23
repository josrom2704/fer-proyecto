import React from 'react';
import { Lock, Video, Mic, FileText } from 'lucide-react';

export default function FutureMessages() {
  return (
    <div className="app-container fade-in">
      <div className="header">
        <h1 className="header-title">Cápsula del Tiempo</h1>
        <p>Mensajes de ti, para ti.</p>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '30px' }}>
        <button className="btn-primary" style={{ flex: 1, padding: '10px' }}><Video size={18}/> Video</button>
        <button className="btn-primary" style={{ flex: 1, padding: '10px', background: 'var(--accent-color)' }}><Mic size={18}/> Audio</button>
        <button className="btn-primary" style={{ flex: 1, padding: '10px', background: 'var(--accent-color)' }}><FileText size={18}/> Texto</button>
      </div>

      <h3 style={{ marginBottom: '16px' }}>Mensajes Bloqueados</h3>

      <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', opacity: 0.8 }}>
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '12px', borderRadius: '50%' }}>
          <Lock color="var(--text-secondary)" />
        </div>
        <div>
          <h4 style={{ margin: 0 }}>Para cuando te sientas insuficiente</h4>
          <p style={{ fontSize: '12px', marginTop: '4px' }}>Se abre en Modo Crisis</p>
        </div>
      </div>

      <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', opacity: 0.8 }}>
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '12px', borderRadius: '50%' }}>
          <Lock color="var(--text-secondary)" />
        </div>
        <div>
          <h4 style={{ margin: 0 }}>Antes de los finales</h4>
          <p style={{ fontSize: '12px', marginTop: '4px' }}>Se abre el 15 de Diciembre</p>
        </div>
      </div>
    </div>
  );
}
