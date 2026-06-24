import React from 'react';
import { UserCheck, Star, Lock, Heart, Shield, ExternalLink } from 'lucide-react';

export default function ProfessionalSupport() {
  return (
    <div className="app-container fade-in">
      <div className="header">
        <h1 className="header-title">🧑‍⚕️ Apoyo Profesional</h1>
        <p>Recursos adicionales para tu bienestar emocional.</p>
      </div>

      {/* Premium Banner */}
      <div className="glass-card" style={{
        border: '1px solid rgba(255, 215, 0, 0.3)',
        background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.08), rgba(255, 215, 0, 0.02))',
        textAlign: 'center',
        padding: '24px',
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(255, 215, 0, 0.15)',
          padding: '6px 16px',
          borderRadius: '20px',
          marginBottom: '16px',
          fontSize: '13px',
          color: '#FFD700',
          fontWeight: 600,
        }}>
          <Star size={14} /> ECHO Premium
        </div>
        <h3 style={{ marginBottom: '8px' }}>Servicio Adicional de Bienestar</h3>
        <p style={{ fontSize: '14px', marginBottom: '20px' }}>
          Este es un servicio <strong>opcional y complementario</strong>. ECHO funciona completamente sin él. 
          Si sientes que necesitas apoyo profesional adicional, aquí tienes opciones.
        </p>
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '16px',
        }}>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            💰 Suscripción mensual: <strong style={{ color: '#FFD700' }}>$4.99 USD/mes</strong>
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            💳 Pago único anual: <strong style={{ color: '#FFD700' }}>$39.99 USD/año</strong> (ahorra 33%)
          </p>
        </div>
        <button className="btn-primary" style={{
          background: 'linear-gradient(135deg, #FFD700, #FFA500)',
          color: '#1a1a2e',
          fontWeight: 700,
        }}>
          <Lock size={18} /> Desbloquear ECHO Premium
        </button>
      </div>

      {/* Disclaimer */}
      <div className="glass-card" style={{ background: 'rgba(91, 192, 190, 0.08)', border: '1px solid rgba(91, 192, 190, 0.2)', marginTop: '8px' }}>
        <p style={{ fontSize: '13px', lineHeight: '1.6' }}>
          ⚠️ <strong>Aviso importante:</strong> ECHO no sustituye atención médica ni psicológica profesional. 
          Si estás en una situación de emergencia, contacta los servicios de emergencia de tu país. 
          Este servicio es un complemento educativo y de bienestar, no un tratamiento clínico.
        </p>
      </div>

      {/* What Premium Includes */}
      <h3 style={{ marginTop: '30px', marginBottom: '16px' }}>¿Qué incluye Premium?</h3>

      <div className="glass-card" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        <div style={{ background: 'rgba(91, 192, 190, 0.15)', padding: '10px', borderRadius: '12px', flexShrink: 0 }}>
          <UserCheck size={24} color="var(--highlight-color)" />
        </div>
        <div>
          <h4 style={{ marginBottom: '4px' }}>Directorio de Profesionales</h4>
          <p style={{ fontSize: '14px' }}>Acceso a un directorio verificado de psicólogos especializados en salud mental estudiantil.</p>
        </div>
      </div>

      <div className="glass-card" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        <div style={{ background: 'rgba(78, 205, 196, 0.15)', padding: '10px', borderRadius: '12px', flexShrink: 0 }}>
          <Heart size={24} color="var(--success)" />
        </div>
        <div>
          <h4 style={{ marginBottom: '4px' }}>Guías de Bienestar</h4>
          <p style={{ fontSize: '14px' }}>Ejercicios, técnicas y recursos creados por profesionales para manejar la ansiedad académica.</p>
        </div>
      </div>

      <div className="glass-card" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        <div style={{ background: 'rgba(230, 230, 250, 0.15)', padding: '10px', borderRadius: '12px', flexShrink: 0 }}>
          <Shield size={24} color="var(--text-secondary)" />
        </div>
        <div>
          <h4 style={{ marginBottom: '4px' }}>Análisis Avanzado de IA</h4>
          <p style={{ fontSize: '14px' }}>Informes semanales detallados de tus patrones emocionales, desencadenantes identificados y recomendaciones personalizadas.</p>
        </div>
      </div>

      {/* Free Resources */}
      <h3 style={{ marginTop: '30px', marginBottom: '16px' }}>Recursos Gratuitos</h3>
      <p style={{ fontSize: '14px', marginBottom: '16px', opacity: 0.8 }}>Estos recursos siempre están disponibles para ti, sin costo.</p>

      <a href="https://www.who.int/es/campaigns/world-mental-health-day" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
        <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-primary)', fontSize: '14px' }}>🌍 OMS - Salud Mental</span>
          <ExternalLink size={16} color="var(--text-secondary)" />
        </div>
      </a>

      <a href="https://www.nimh.nih.gov/health/topics/anxiety-disorders" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
        <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-primary)', fontSize: '14px' }}>🧠 NIMH - Trastornos de Ansiedad</span>
          <ExternalLink size={16} color="var(--text-secondary)" />
        </div>
      </a>

      <a href="tel:800-290-0024" style={{ textDecoration: 'none' }}>
        <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(255, 107, 107, 0.3)' }}>
          <span style={{ color: 'var(--text-primary)', fontSize: '14px' }}>📞 Línea de crisis (México): 800-290-0024</span>
          <ExternalLink size={16} color="var(--danger)" />
        </div>
      </a>

      <div style={{ height: '30px' }} />
    </div>
  );
}
