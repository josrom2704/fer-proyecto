import React, { useState, useEffect } from 'react';
import { BookOpen, Sparkles, Trash2, ChevronDown, ChevronUp, BarChart3, CalendarDays, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  getDiaryEntries,
  addDiaryEntry,
  deleteDiaryEntry,
  getDiaryStats,
  generateEvidenceResponse,
} from '../utils/storage';

const MOOD_OPTIONS = [
  { value: 1, emoji: '😢', label: 'Muy mal' },
  { value: 2, emoji: '😟', label: 'Mal' },
  { value: 3, emoji: '😐', label: 'Normal' },
  { value: 4, emoji: '🙂', label: 'Bien' },
  { value: 5, emoji: '😄', label: 'Muy bien' },
];

const MOOD_COLORS = {
  1: '#FF6B6B',
  2: '#FFA36C',
  3: '#FFD93D',
  4: '#6BCB77',
  5: '#4ECDC4',
};

function getMoodEmoji(value) {
  const found = MOOD_OPTIONS.find(m => m.value === value);
  return found ? found.emoji : '😐';
}

function formatDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatTime(isoString) {
  const d = new Date(isoString);
  return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

export default function Diary() {
  const [text, setText] = useState('');
  const [selectedMood, setSelectedMood] = useState(null);
  const [entries, setEntries] = useState([]);
  const [stats, setStats] = useState({ totalEntries: 0, thisWeekEntries: 0, avgMood: null, moods: [] });
  const [evidenceResponse, setEvidenceResponse] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // Load data on mount
  useEffect(() => {
    refreshData();
  }, []);

  function refreshData() {
    setEntries(getDiaryEntries());
    setStats(getDiaryStats());
  }

  function handleSave() {
    if (!text.trim() || selectedMood === null) return;

    addDiaryEntry({ text: text.trim(), mood: selectedMood });

    // Generate evidence-based response
    const response = generateEvidenceResponse(selectedMood);
    setEvidenceResponse(response);

    // Reset form
    setText('');
    setSelectedMood(null);
    setShowSuccess(true);
    refreshData();

    // Hide success indicator after a moment
    setTimeout(() => setShowSuccess(false), 3000);
  }

  function handleDelete(id) {
    deleteDiaryEntry(id);
    if (expandedId === id) setExpandedId(null);
    refreshData();
  }

  function toggleExpand(id) {
    setExpandedId(prev => (prev === id ? null : id));
  }

  // Get last 7 moods for chart (reverse so oldest is first / left)
  const chartMoods = stats.moods.slice(0, 7).reverse();
  const recentEntries = entries.slice(0, 10);

  return (
    <div className="app-container">
      {/* Header */}
      <motion.div
        className="header"
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="header-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <BookOpen size={28} /> Diario Inteligente
        </h1>
        <p>Escribe cómo te sientes, sin filtros. ECHO responderá con tu propia evidencia.</p>
      </motion.div>

      {/* Mood Selector */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <label style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '10px', display: 'block' }}>
          ¿Cómo te sientes hoy?
        </label>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', justifyContent: 'center' }}>
          {MOOD_OPTIONS.map((mood) => (
            <motion.button
              key={mood.value}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setSelectedMood(mood.value)}
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '16px',
                border: selectedMood === mood.value
                  ? `2px solid ${MOOD_COLORS[mood.value]}`
                  : '1px solid var(--glass-border)',
                background: selectedMood === mood.value
                  ? `${MOOD_COLORS[mood.value]}22`
                  : 'var(--glass-bg)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '2px',
                transition: 'all 0.2s ease',
                boxShadow: selectedMood === mood.value
                  ? `0 0 15px ${MOOD_COLORS[mood.value]}44`
                  : 'none',
              }}
            >
              <span style={{ fontSize: '24px' }}>{mood.emoji}</span>
              <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{mood.label}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Text Entry */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <textarea
          rows="5"
          placeholder="Hoy me siento..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ marginBottom: '12px' }}
        />
      </motion.div>

      {/* Save Button */}
      <motion.button
        className="btn-primary"
        onClick={handleSave}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        style={{
          opacity: !text.trim() || selectedMood === null ? 0.5 : 1,
          cursor: !text.trim() || selectedMood === null ? 'not-allowed' : 'pointer',
          marginBottom: '8px',
        }}
        disabled={!text.trim() || selectedMood === null}
      >
        <BookOpen size={18} />
        Guardar Entrada
      </motion.button>

      {/* Validation hint */}
      {(!selectedMood || !text.trim()) && (
        <p style={{ fontSize: '12px', textAlign: 'center', opacity: 0.5, marginTop: '4px' }}>
          {!selectedMood && !text.trim()
            ? 'Selecciona tu estado de ánimo y escribe algo'
            : !selectedMood
            ? 'Selecciona tu estado de ánimo arriba'
            : 'Escribe cómo te sientes'}
        </p>
      )}

      {/* Success indicator */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            style={{
              textAlign: 'center',
              color: 'var(--success)',
              fontSize: '14px',
              fontWeight: 600,
              marginTop: '8px',
            }}
          >
            ✓ Entrada guardada
          </motion.div>
        )}
      </AnimatePresence>

      {/* Evidence Response */}
      <AnimatePresence>
        {evidenceResponse && (
          <motion.div
            className="glass-card"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.5, type: 'spring', stiffness: 120 }}
            style={{
              marginTop: '20px',
              border: '1px solid var(--highlight-color)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Subtle glow behind */}
            <div style={{
              position: 'absolute',
              top: '-20px',
              right: '-20px',
              width: '100px',
              height: '100px',
              background: 'var(--highlight-color)',
              borderRadius: '50%',
              filter: 'blur(50px)',
              opacity: 0.15,
              pointerEvents: 'none',
            }} />
            <h4 style={{
              color: 'var(--highlight-color)',
              marginBottom: '10px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '15px',
              fontWeight: 600,
            }}>
              <Sparkles size={18} /> Análisis de Evidencia ECHO
            </h4>
            <p style={{ color: '#fff', fontSize: '14px', lineHeight: 1.7 }}>
              {evidenceResponse}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Weekly Wellness Section */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        style={{ marginTop: '36px' }}
      >
        <h3 style={{
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '18px',
        }}>
          <BarChart3 size={20} /> Tu Bienestar Esta Semana
        </h3>

        <div className="glass-card" style={{ padding: '20px' }}>
          {/* Stats Row */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-around',
            marginBottom: '20px',
            textAlign: 'center',
          }}>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--highlight-color)' }}>
                {stats.thisWeekEntries}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Entradas esta semana
              </div>
            </div>
            <div style={{ width: '1px', background: 'var(--glass-border)' }} />
            <div>
              <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--highlight-color)' }}>
                {stats.avgMood ? `${stats.avgMood}` : '—'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Ánimo promedio
              </div>
            </div>
            <div style={{ width: '1px', background: 'var(--glass-border)' }} />
            <div>
              <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--highlight-color)' }}>
                {stats.avgMood ? getMoodEmoji(Math.round(parseFloat(stats.avgMood))) : '—'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Sensación general
              </div>
            </div>
          </div>

          {/* Mood Bar Chart */}
          {chartMoods.length > 0 ? (
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                Últimas {chartMoods.length} entradas:
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '6px',
                height: '120px',
                padding: '0 4px',
              }}>
                {chartMoods.map((mood, i) => {
                  const heightPercent = (mood / 5) * 100;
                  return (
                    <motion.div
                      key={i}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: `${heightPercent}%`, opacity: 1 }}
                      transition={{ duration: 0.5, delay: i * 0.08, type: 'spring', stiffness: 100 }}
                      style={{
                        flex: 1,
                        background: `linear-gradient(to top, ${MOOD_COLORS[mood]}88, ${MOOD_COLORS[mood]})`,
                        borderRadius: '8px 8px 4px 4px',
                        position: 'relative',
                        minHeight: '8px',
                        cursor: 'default',
                      }}
                      title={`${getMoodEmoji(mood)} ${MOOD_OPTIONS.find(m => m.value === mood)?.label || ''}`}
                    >
                      {/* Emoji on top */}
                      <span style={{
                        position: 'absolute',
                        top: '-24px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontSize: '14px',
                      }}>
                        {getMoodEmoji(mood)}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
              {/* Scale labels */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: '8px',
                fontSize: '10px',
                color: 'var(--text-secondary)',
                opacity: 0.6,
              }}>
                <span>Más antigua</span>
                <span>Más reciente</span>
              </div>
            </div>
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '20px',
              color: 'var(--text-secondary)',
              opacity: 0.6,
              fontSize: '14px',
            }}>
              <CalendarDays size={28} style={{ marginBottom: '8px', opacity: 0.5 }} />
              <p>Aún no hay entradas esta semana. ¡Escribe tu primera!</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Recent Entries */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        style={{ marginTop: '28px' }}
      >
        <h3 style={{
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '18px',
        }}>
          <Brain size={20} /> Entradas Recientes
        </h3>

        {recentEntries.length === 0 ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: '30px' }}>
            <BookOpen size={32} style={{ opacity: 0.4, marginBottom: '10px' }} />
            <p style={{ fontSize: '14px', opacity: 0.6 }}>
              Tu diario está vacío. Empieza a escribir cómo te sientes.
            </p>
          </div>
        ) : (
          <AnimatePresence>
            {recentEntries.map((entry, index) => {
              const isExpanded = expandedId === entry.id;
              const previewText = entry.text.length > 80
                ? entry.text.substring(0, 80) + '...'
                : entry.text;

              return (
                <motion.div
                  key={entry.id}
                  className="glass-card"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.04 }}
                  layout
                  style={{ cursor: 'pointer' }}
                  onClick={() => toggleExpand(entry.id)}
                >
                  {/* Entry Header Row */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: isExpanded ? '12px' : '0',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                      {/* Mood emoji */}
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '12px',
                        background: entry.mood ? `${MOOD_COLORS[entry.mood]}22` : 'var(--glass-bg)',
                        border: `1px solid ${entry.mood ? MOOD_COLORS[entry.mood] + '44' : 'var(--glass-border)'}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        flexShrink: 0,
                      }}>
                        {getMoodEmoji(entry.mood)}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: '12px',
                          color: 'var(--text-secondary)',
                          opacity: 0.7,
                          marginBottom: '2px',
                        }}>
                          {formatDate(entry.createdAt)} · {formatTime(entry.createdAt)}
                        </div>
                        {!isExpanded && (
                          <div style={{
                            fontSize: '14px',
                            color: 'var(--text-primary)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}>
                            {previewText}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                      {isExpanded ? (
                        <ChevronUp size={18} style={{ color: 'var(--text-secondary)' }} />
                      ) : (
                        <ChevronDown size={18} style={{ color: 'var(--text-secondary)' }} />
                      )}
                    </div>
                  </div>

                  {/* Expanded Content */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div style={{
                          padding: '12px',
                          background: 'rgba(0,0,0,0.15)',
                          borderRadius: '10px',
                          marginBottom: '10px',
                        }}>
                          <p style={{
                            fontSize: '14px',
                            lineHeight: 1.7,
                            color: 'var(--text-primary)',
                            whiteSpace: 'pre-wrap',
                          }}>
                            {entry.text}
                          </p>
                        </div>

                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}>
                          <span style={{
                            fontSize: '12px',
                            color: MOOD_COLORS[entry.mood] || 'var(--text-secondary)',
                            fontWeight: 500,
                          }}>
                            {getMoodEmoji(entry.mood)} {MOOD_OPTIONS.find(m => m.value === entry.mood)?.label || 'Sin ánimo'}
                          </span>

                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(entry.id);
                            }}
                            style={{
                              background: 'rgba(255, 107, 107, 0.15)',
                              border: '1px solid rgba(255, 107, 107, 0.3)',
                              borderRadius: '8px',
                              padding: '6px 12px',
                              color: 'var(--danger)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontSize: '12px',
                              fontWeight: 500,
                            }}
                          >
                            <Trash2 size={14} />
                            Eliminar
                          </motion.button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}

        {entries.length > 10 && (
          <p style={{
            textAlign: 'center',
            fontSize: '13px',
            color: 'var(--text-secondary)',
            opacity: 0.6,
            marginTop: '8px',
          }}>
            Mostrando las últimas 10 de {entries.length} entradas
          </p>
        )}
      </motion.div>
    </div>
  );
}
