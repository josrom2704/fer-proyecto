import React, { useState } from 'react';
import { Shield, Search, Award } from 'lucide-react';

export default function CourageBank() {
  const [query, setQuery] = useState('');
  
  return (
    <div className="app-container fade-in">
      <div className="header">
        <h1 className="header-title">Banco de Valentía</h1>
        <p>Tu reserva de valor para momentos difíciles.</p>
      </div>

      <div style={{ position: 'relative', marginBottom: '24px' }}>
        <Search size={20} style={{ position: 'absolute', left: '16px', top: '16px', color: 'rgba(255,255,255,0.4)' }} />
        <input 
          type="text" 
          placeholder="Ej: Tengo miedo de hablar en público..." 
          style={{ paddingLeft: '48px' }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {query.length > 0 && (
        <div className="glass-card" style={{ border: '1px solid var(--success)', background: 'rgba(78, 205, 196, 0.1)' }}>
          <h4 style={{ color: 'var(--success)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={18} /> La IA de ECHO dice:
          </h4>
          <p style={{ color: '#fff' }}>"Ya enfrentaste 17 situaciones parecidas a esta anteriormente. Has demostrado valentía muchas veces. ¡Tú puedes!"</p>
        </div>
      )}

      <h3 style={{ marginTop: '24px', marginBottom: '16px' }}>Experiencias de Valentía</h3>

      <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <Shield color="var(--success)" />
          <h4 style={{ margin: 0 }}>Preguntar una duda en clase</h4>
        </div>
        <p style={{ fontSize: '14px' }}>Me temblaba la voz, pero el profesor me respondió bien y entendí el tema.</p>
      </div>

      <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <Shield color="var(--success)" />
          <h4 style={{ margin: 0 }}>Ir a la fiesta sin conocer a nadie</h4>
        </div>
        <p style={{ fontSize: '14px' }}>Terminé hablando con 3 personas nuevas. Fue divertido.</p>
      </div>
    </div>
  );
}
