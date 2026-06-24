import React, { useState, useEffect } from 'react';
import { Shield, Sparkles, Clock, Heart, TrendingUp, Award } from 'lucide-react';
import { getOverallStats, generateEvidenceResponse } from '../utils/storage';

export default function Dashboard({ onNavigate }) {
  const [stats, setStats] = useState(null);
  const [aiMessage, setAiMessage] = useState('');

  useEffect(() => {
    const s = getOverallStats();
    setStats(s);
    setAiMessage(generateEvidenceResponse());
  }, []);

  const hasData = stats && (stats.totalAchievements > 0 || stats.totalCourage > 0);

  return (
    <div className="app-container fade-in">
      <div className="header">
        <p style={{ opacity: 0.7, fontSize: '14px' }}>Bienvenido de nuevo 👋</p>
        <h1 className="header-title">Espejo Emocional</h1>
      </div>

      {/* AI Evidence Card */}
      <div className="glass-card" style={{
        padding: '24px',
        textAlign: 'center',
        marginBottom: '24px',
        border: '1px solid rgba(91, 192, 190, 0.2)',
        background: 'linear-gradient(135deg, rgba(91, 192, 190, 0.08), rgba(91, 192, 190, 0.02))',
      }}>
        <Sparkles size={36} color="var(--highlight-color)" style={{ marginBottom: '14px' }} />
        <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Tu IA basada en evidencia dice:</h3>
        <p style={{ fontSize: '15px', color: 'var(--text-primary)', lineHeight: '1.6' }}>
          "{aiMessage}"
        </p>
      </div>

      {/* Stats Row */}
      {hasData && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '24px' }}>
          <div className="glass-card" style={{ textAlign: 'center', padding: '16px 8px' }}>
            <Award size={22} color="var(--highlight-color)" />
            <p style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 0' }}>{stats.totalAchievements}</p>
            <p style={{ fontSize: '11px', opacity: 0.6 }}>Logros</p>
          </div>
          <div className="glass-card" style={{ textAlign: 'center', padding: '16px 8px' }}>
            <Shield size={22} color="var(--success)" />
            <p style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 0' }}>{stats.totalCourage}</p>
            <p style={{ fontSize: '11px', opacity: 0.6 }}>Valentías</p>
          </div>
          <div className="glass-card" style={{ textAlign: 'center', padding: '16px 8px' }}>
            <TrendingUp size={22} color="var(--text-secondary)" />
            <p style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 0' }}>{stats.totalDiary}</p>
            <p style={{ fontSize: '11px', opacity: 0.6 }}>Entradas</p>
          </div>
        </div>
      )}

      {/* Tools Grid */}
      <h3 style={{ marginTop: '10px', marginBottom: '16px' }}>Tus Herramientas</h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        <div className="glass-card" onClick={() => onNavigate('timeline')} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '8px', padding: '20px' }}>
          <Clock size={30} color="var(--text-secondary)" />
          <span style={{ fontWeight: 500, fontSize: '14px' }}>Línea Temporal</span>
        </div>

        <div className="glass-card" onClick={() => onNavigate('courage')} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '8px', padding: '20px' }}>
          <Shield size={30} color="var(--success)" />
          <span style={{ fontWeight: 500, fontSize: '14px' }}>Banco de Valentía</span>
        </div>

        <div className="glass-card" onClick={() => onNavigate('music')} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '8px', padding: '20px' }}>
          <span style={{ fontSize: '28px' }}>🎧</span>
          <span style={{ fontWeight: 500, fontSize: '14px' }}>Música de Calma</span>
        </div>

        <div className="glass-card" onClick={() => onNavigate('support')} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '8px', padding: '20px' }}>
          <Heart size={30} color="#FFD700" />
          <span style={{ fontWeight: 500, fontSize: '14px' }}>Apoyo Pro ⭐</span>
        </div>
      </div>

      {/* SOS Button */}
      <div style={{ marginTop: '36px', display: 'flex', justifyContent: 'center' }}>
        <button
          className="btn-sos pulse-animation"
          onClick={() => onNavigate('crisis')}
        >
          SOS
        </button>
      </div>
      <p style={{ textAlign: 'center', marginTop: '14px', fontSize: '13px', opacity: 0.5 }}>Modo Crisis — Estoy aquí para ti</p>
    </div>
  );
}
