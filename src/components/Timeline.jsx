import React from 'react';
import { Plus, CheckCircle, TrendingUp, MessageCircle } from 'lucide-react';

export default function Timeline() {
  const events = [
    { id: 1, type: 'achievement', title: 'Nota de 8 en Matemáticas', date: 'Hace 2 días', desc: 'Pensabas que no aprobarías, pero lo lograste.', icon: <CheckCircle color="#4ECDC4" /> },
    { id: 2, type: 'fear_overcome', title: 'Exposición frente a la clase', date: 'Hace 1 mes', desc: 'Te temblaban las manos pero hablaste con claridad.', icon: <TrendingUp color="#5BC0BE" /> },
    { id: 3, type: 'positive_feedback', title: 'Comentario del Profesor', date: 'Hace 3 meses', desc: '"Gran ensayo, tienes mucho potencial."', icon: <MessageCircle color="#E6E6FA" /> }
  ];

  return (
    <div className="app-container fade-in">
      <div className="header">
        <h1 className="header-title">Tu Línea Temporal</h1>
        <p>Evidencia real de tu progreso</p>
      </div>

      <button className="btn-primary" style={{ marginBottom: '30px' }}>
        <Plus size={20} /> Registrar nuevo logro
      </button>

      <div style={{ position: 'relative', paddingLeft: '20px', borderLeft: '2px solid var(--glass-border)' }}>
        {events.map((ev, i) => (
          <div key={ev.id} style={{ position: 'relative', marginBottom: '30px' }}>
            <div style={{ 
              position: 'absolute', 
              left: '-32px', 
              background: 'var(--primary-color)', 
              borderRadius: '50%', 
              padding: '2px' 
            }}>
              {ev.icon}
            </div>
            <div className="glass-card" style={{ marginLeft: '10px', marginBottom: 0 }}>
              <span style={{ fontSize: '12px', color: 'var(--highlight-color)' }}>{ev.date}</span>
              <h4 style={{ margin: '4px 0' }}>{ev.title}</h4>
              <p style={{ fontSize: '14px' }}>{ev.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
