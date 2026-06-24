import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Trophy,
  ShieldCheck,
  Mountain,
  MessageSquareHeart,
  GraduationCap,
  Trash2,
  X,
  Sparkles,
  CalendarDays,
  Tag,
  FileText,
  Clock,
} from 'lucide-react';
import {
  getAchievements,
  addAchievement,
  deleteAchievement,
  generateEvidenceResponse,
} from '../utils/storage';

// ── Category configuration ──────────────────────────────────────────────
const CATEGORIES = [
  {
    key: 'logro',
    label: 'Logro',
    icon: Trophy,
    color: '#4ECDC4',
    bg: 'rgba(78, 205, 196, 0.15)',
  },
  {
    key: 'miedo',
    label: 'Miedo superado',
    icon: ShieldCheck,
    color: '#FF6B6B',
    bg: 'rgba(255, 107, 107, 0.15)',
  },
  {
    key: 'superacion',
    label: 'Superación',
    icon: Mountain,
    color: '#5BC0BE',
    bg: 'rgba(91, 192, 190, 0.15)',
  },
  {
    key: 'feedback',
    label: 'Comentario positivo',
    icon: MessageSquareHeart,
    color: '#E6E6FA',
    bg: 'rgba(230, 230, 250, 0.15)',
  },
  {
    key: 'reto',
    label: 'Reto académico',
    icon: GraduationCap,
    color: '#FFD93D',
    bg: 'rgba(255, 217, 61, 0.15)',
  },
];

function getCategoryMeta(key) {
  return CATEGORIES.find((c) => c.key === key) || CATEGORIES[0];
}

// ── Date helpers ────────────────────────────────────────────────────────
function todayISO() {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().split('T')[0];
}

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function relativeDate(iso) {
  try {
    const now = new Date();
    const d = new Date(iso);
    const diffMs = now - d;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Hoy';
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 7) return `Hace ${diffDays} días`;
    if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return `Hace ${weeks} semana${weeks > 1 ? 's' : ''}`;
    }
    if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `Hace ${months} mes${months > 1 ? 'es' : ''}`;
    }
    return formatDate(iso);
  } catch {
    return '';
  }
}

// ── Animation variants ──────────────────────────────────────────────────
const listItem = {
  hidden: { opacity: 0, x: -24, scale: 0.96 },
  visible: (i) => ({
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { delay: i * 0.06, type: 'spring', stiffness: 260, damping: 22 },
  }),
  exit: { opacity: 0, x: 40, scale: 0.92, transition: { duration: 0.25 } },
};

const overlayVariant = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

const modalVariant = {
  hidden: { opacity: 0, y: 60, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 28 } },
  exit: { opacity: 0, y: 40, scale: 0.95, transition: { duration: 0.2 } },
};

// ── Component ───────────────────────────────────────────────────────────
export default function Timeline() {
  const [entries, setEntries] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [evidenceMsg, setEvidenceMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  // Form state
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(todayISO());
  const [category, setCategory] = useState('logro');
  const [saving, setSaving] = useState(false);

  // ── Load entries ────────────────────────────────────────────────────
  const refresh = useCallback(() => {
    const data = getAchievements();
    // Sort by date descending (use the user-chosen date, fall back to createdAt)
    data.sort((a, b) => {
      const da = new Date(a.date || a.createdAt);
      const db = new Date(b.date || b.createdAt);
      return db - da;
    });
    setEntries(data);

    if (data.length > 0) {
      setEvidenceMsg(generateEvidenceResponse());
    } else {
      setEvidenceMsg('');
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // ── Handlers ────────────────────────────────────────────────────────
  function handleOpenModal() {
    setDescription('');
    setDate(todayISO());
    setCategory('logro');
    setShowModal(true);
  }

  function handleSave() {
    if (!description.trim()) return;
    setSaving(true);
    addAchievement({
      description: description.trim(),
      date,
      category,
    });
    setSaving(false);
    setShowModal(false);
    refresh();
  }

  function handleDelete(id) {
    deleteAchievement(id);
    setConfirmDelete(null);
    refresh();
  }

  // ── Render helpers ──────────────────────────────────────────────────
  const selectedCatMeta = getCategoryMeta(category);

  return (
    <div className="app-container fade-in">
      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="header">
        <h1 className="header-title">Línea Temporal Emocional</h1>
        <p style={{ marginTop: 4 }}>Evidencia real de tu crecimiento personal</p>
      </div>

      {/* ── Stats bar ───────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Clock size={16} color="var(--highlight-color)" />
          <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
            {entries.length === 0
              ? 'Sin experiencias registradas'
              : `${entries.length} experiencia${entries.length !== 1 ? 's' : ''} registrada${entries.length !== 1 ? 's' : ''}`}
          </span>
        </div>
      </div>

      {/* ── AI Evidence message ─────────────────────────────────── */}
      <AnimatePresence>
        {evidenceMsg && (
          <motion.div
            key="evidence"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-card"
            style={{
              borderLeft: '3px solid var(--highlight-color)',
              marginBottom: 24,
            }}
          >
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Sparkles size={20} color="var(--highlight-color)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--highlight-color)',
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                  }}
                >
                  Tu evidencia dice…
                </span>
                <p style={{ fontSize: 14, marginTop: 6, lineHeight: 1.6 }}>{evidenceMsg}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Add button ──────────────────────────────────────────── */}
      <button className="btn-primary" style={{ marginBottom: 28 }} onClick={handleOpenModal}>
        <Plus size={20} /> Añadir experiencia
      </button>

      {/* ── Timeline list ───────────────────────────────────────── */}
      {entries.length === 0 ? (
        <div
          className="glass-card"
          style={{
            textAlign: 'center',
            padding: '40px 20px',
            opacity: 0.7,
          }}
        >
          <CalendarDays size={40} color="var(--text-secondary)" style={{ marginBottom: 12 }} />
          <p style={{ fontSize: 15 }}>
            Tu línea temporal está vacía.
            <br />
            <span style={{ color: 'var(--highlight-color)' }}>
              ¡Registra tu primera experiencia!
            </span>
          </p>
        </div>
      ) : (
        <div
          style={{
            position: 'relative',
            paddingLeft: 24,
            borderLeft: '2px solid var(--glass-border)',
          }}
        >
          <AnimatePresence mode="popLayout">
            {entries.map((entry, i) => {
              const meta = getCategoryMeta(entry.category);
              const IconComp = meta.icon;
              return (
                <motion.div
                  key={entry.id}
                  custom={i}
                  variants={listItem}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                  style={{ position: 'relative', marginBottom: 20 }}
                >
                  {/* Timeline dot */}
                  <div
                    style={{
                      position: 'absolute',
                      left: -36,
                      top: 16,
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: meta.bg,
                      border: `2px solid ${meta.color}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <IconComp size={12} color={meta.color} />
                  </div>

                  {/* Card */}
                  <div className="glass-card" style={{ marginBottom: 0, marginLeft: 4 }}>
                    {/* Top row: badge + date + delete */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: 8,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            color: meta.color,
                            background: meta.bg,
                            padding: '3px 10px',
                            borderRadius: 20,
                            textTransform: 'uppercase',
                            letterSpacing: 0.5,
                          }}
                        >
                          {meta.label}
                        </span>
                        <span style={{ fontSize: 12, color: 'var(--text-secondary)', opacity: 0.7 }}>
                          {relativeDate(entry.date || entry.createdAt)}
                        </span>
                      </div>

                      {/* Delete button */}
                      {confirmDelete === entry.id ? (
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <button
                            onClick={() => handleDelete(entry.id)}
                            style={{
                              background: 'rgba(255,107,107,0.2)',
                              border: '1px solid var(--danger)',
                              borderRadius: 8,
                              color: 'var(--danger)',
                              fontSize: 11,
                              padding: '3px 10px',
                              cursor: 'pointer',
                              fontWeight: 600,
                            }}
                          >
                            Eliminar
                          </button>
                          <button
                            onClick={() => setConfirmDelete(null)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: 'var(--text-secondary)',
                              cursor: 'pointer',
                              padding: 2,
                            }}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDelete(entry.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            opacity: 0.5,
                            padding: 4,
                            borderRadius: 6,
                            transition: 'opacity 0.2s',
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.opacity = 1)}
                          onMouseLeave={(e) => (e.currentTarget.style.opacity = 0.5)}
                          title="Eliminar"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    {/* Description */}
                    <p style={{ fontSize: 14, lineHeight: 1.6, margin: 0 }}>{entry.description}</p>

                    {/* Absolute date footer */}
                    <p
                      style={{
                        fontSize: 11,
                        color: 'var(--text-secondary)',
                        opacity: 0.5,
                        marginTop: 8,
                        margin: 0,
                        marginTop: 10,
                      }}
                    >
                      {formatDate(entry.date || entry.createdAt)}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* ── Modal / Form ────────────────────────────────────────── */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            key="overlay"
            variants={overlayVariant}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setShowModal(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.6)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
            }}
          >
            <motion.div
              variants={modalVariant}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: 480,
                background: 'var(--secondary-color)',
                borderTop: '1px solid var(--glass-border)',
                borderRadius: '24px 24px 0 0',
                padding: 24,
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
            >
              {/* Modal header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 20,
                }}
              >
                <h2 style={{ fontSize: 20, margin: 0 }}>Nueva experiencia</h2>
                <button
                  onClick={() => setShowModal(false)}
                  style={{
                    background: 'var(--glass-bg)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '50%',
                    width: 36,
                    height: 36,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Description */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  marginBottom: 8,
                }}
              >
                <FileText size={14} /> Descripción
              </label>
              <textarea
                rows={4}
                placeholder="Describe lo que lograste, superaste o experimentaste…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ marginBottom: 16 }}
                autoFocus
              />

              {/* Date */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  marginBottom: 8,
                }}
              >
                <CalendarDays size={14} /> Fecha
              </label>
              <input
                type="date"
                value={date}
                max={todayISO()}
                onChange={(e) => setDate(e.target.value)}
                style={{ marginBottom: 16 }}
              />

              {/* Category selector */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  marginBottom: 10,
                }}
              >
                <Tag size={14} /> Categoría
              </label>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 10,
                  marginBottom: 24,
                }}
              >
                {CATEGORIES.map((cat) => {
                  const CatIcon = cat.icon;
                  const isSelected = category === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setCategory(cat.key)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '10px 14px',
                        borderRadius: 14,
                        border: isSelected
                          ? `2px solid ${cat.color}`
                          : '1px solid var(--glass-border)',
                        background: isSelected ? cat.bg : 'var(--glass-bg)',
                        color: isSelected ? cat.color : 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontSize: 13,
                        fontWeight: isSelected ? 600 : 400,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <CatIcon size={16} />
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              {/* Preview */}
              {description.trim() && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  style={{
                    background: selectedCatMeta.bg,
                    border: `1px solid ${selectedCatMeta.color}33`,
                    borderRadius: 12,
                    padding: 14,
                    marginBottom: 20,
                    fontSize: 13,
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: selectedCatMeta.color,
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                    }}
                  >
                    Vista previa
                  </span>
                  <p style={{ marginTop: 6, color: 'var(--text-primary)', lineHeight: 1.5 }}>
                    {description.trim()}
                  </p>
                </motion.div>
              )}

              {/* Actions */}
              <button
                className="btn-primary"
                onClick={handleSave}
                disabled={!description.trim() || saving}
                style={{
                  opacity: description.trim() ? 1 : 0.5,
                  cursor: description.trim() ? 'pointer' : 'not-allowed',
                  marginBottom: 8,
                }}
              >
                <Plus size={18} /> Guardar experiencia
              </button>
              <button
                className="btn-ghost"
                onClick={() => setShowModal(false)}
                style={{ width: '100%' }}
              >
                Cancelar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
