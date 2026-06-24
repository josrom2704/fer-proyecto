import React, { useState, useEffect } from 'react';
import { Shield, Search, Award, Plus, Trash2, X, Tag, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getCourageEntries, addCourageEntry, deleteCourageEntry, searchCourage } from '../utils/storage';

export default function CourageBank() {
  const [entries, setEntries] = useState([]);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  // Form state
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [beforeFeeling, setBeforeFeeling] = useState('');
  const [afterFeeling, setAfterFeeling] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  // Load entries on mount
  useEffect(() => {
    setEntries(getCourageEntries());
  }, []);

  // Live search
  useEffect(() => {
    if (query.trim().length > 0) {
      const results = searchCourage(query);
      setSearchResults(results);
    } else {
      setSearchResults(null);
    }
  }, [query]);

  function handleSave() {
    if (!description.trim()) return;

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    addCourageEntry({
      description: description.trim(),
      category: category.trim() || 'General',
      beforeFeeling: beforeFeeling.trim(),
      afterFeeling: afterFeeling.trim(),
      tags,
    });

    // Reset form
    setDescription('');
    setCategory('');
    setBeforeFeeling('');
    setAfterFeeling('');
    setTagsInput('');
    setShowForm(false);

    // Refresh list
    setEntries(getCourageEntries());

    // Refresh search if active
    if (query.trim().length > 0) {
      setSearchResults(searchCourage(query));
    }
  }

  function handleDelete(id) {
    deleteCourageEntry(id);
    setEntries(getCourageEntries());
    if (query.trim().length > 0) {
      setSearchResults(searchCourage(query));
    }
  }

  function formatDate(isoString) {
    return new Date(isoString).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  const displayEntries = searchResults ? searchResults.entries : entries;

  return (
    <div className="app-container fade-in">
      {/* Header */}
      <div className="header">
        <h1 className="header-title">Banco de Valentía</h1>
        <p>Tu reserva de valor para momentos difíciles.</p>
      </div>

      {/* Total count badge */}
      <div
        className="glass-card"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          background: 'rgba(91, 192, 190, 0.08)',
          border: '1px solid rgba(91, 192, 190, 0.25)',
        }}
      >
        <Shield size={28} color="var(--success)" />
        <div>
          <h3 style={{ margin: 0, fontSize: '22px', color: 'var(--success)' }}>
            {entries.length}
          </h3>
          <p style={{ margin: 0, fontSize: '14px' }}>
            {entries.length === 1
              ? 'Tu prueba de valentía'
              : `Tus pruebas de valentía: ${entries.length}`}
          </p>
        </div>
      </div>

      {/* Search bar */}
      <div style={{ position: 'relative', marginBottom: '8px' }}>
        <Search
          size={20}
          style={{
            position: 'absolute',
            left: '16px',
            top: '16px',
            color: 'rgba(255,255,255,0.4)',
          }}
        />
        <input
          type="text"
          placeholder="Ej: Tengo miedo de hablar en público..."
          style={{ paddingLeft: '48px' }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Search results message */}
      <AnimatePresence>
        {searchResults && query.trim().length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="glass-card"
            style={{
              border: '1px solid var(--success)',
              background: 'rgba(78, 205, 196, 0.1)',
            }}
          >
            <h4
              style={{
                color: 'var(--success)',
                marginBottom: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Award size={18} /> Evidencia encontrada
            </h4>
            <p style={{ color: '#fff' }}>
              {searchResults.count > 0
                ? `Has enfrentado ${searchResults.count} situación${searchResults.count > 1 ? 'es' : ''} similar${searchResults.count > 1 ? 'es' : ''} anteriormente. ¡Has demostrado valentía muchas veces!`
                : 'No se encontraron experiencias similares. ¡Registra tu primera experiencia con esta situación!'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add button */}
      <button
        className="btn-primary"
        style={{ marginBottom: '24px' }}
        onClick={() => setShowForm(true)}
      >
        <Plus size={20} /> Registrar acto de valentía
      </button>

      {/* New entry form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            style={{ overflow: 'hidden' }}
          >
            <div
              className="glass-panel"
              style={{ marginBottom: '24px' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                }}
              >
                <h3 style={{ margin: 0 }}>Nuevo acto de valentía</h3>
                <button
                  onClick={() => setShowForm(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    padding: '4px',
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              <label
                style={{
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  marginBottom: '4px',
                  display: 'block',
                }}
              >
                ¿Qué enfrentaste? *
              </label>
              <textarea
                placeholder="Describe la situación que enfrentaste con valentía..."
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <label
                style={{
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  marginBottom: '4px',
                  display: 'block',
                }}
              >
                Categoría
              </label>
              <input
                type="text"
                placeholder="Ej: Social, Académico, Personal..."
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />

              <label
                style={{
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  marginBottom: '4px',
                  display: 'block',
                }}
              >
                ¿Cómo te sentías antes?
              </label>
              <textarea
                placeholder="Ej: Tenía mucho miedo, sentía que no podría hacerlo..."
                rows={2}
                value={beforeFeeling}
                onChange={(e) => setBeforeFeeling(e.target.value)}
              />

              <label
                style={{
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  marginBottom: '4px',
                  display: 'block',
                }}
              >
                ¿Cómo te sentiste después?
              </label>
              <textarea
                placeholder="Ej: Me sentí orgulloso/a, aliviado/a, más seguro/a..."
                rows={2}
                value={afterFeeling}
                onChange={(e) => setAfterFeeling(e.target.value)}
              />

              <label
                style={{
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  marginBottom: '4px',
                  display: 'block',
                }}
              >
                Etiquetas (separadas por comas)
              </label>
              <input
                type="text"
                placeholder="Ej: hablar en público, universidad, superación"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button className="btn-primary" onClick={handleSave}>
                  <Shield size={18} /> Guardar
                </button>
                <button className="btn-ghost" onClick={() => setShowForm(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Section title */}
      <h3 style={{ marginBottom: '16px' }}>
        {searchResults && query.trim().length > 0
          ? `Resultados (${searchResults.count})`
          : 'Experiencias de Valentía'}
      </h3>

      {/* Entry list */}
      {displayEntries.length === 0 && (
        <div
          className="glass-card"
          style={{ textAlign: 'center', padding: '32px 16px' }}
        >
          <Shield
            size={40}
            color="rgba(255,255,255,0.2)"
            style={{ marginBottom: '12px' }}
          />
          <p style={{ color: 'rgba(255,255,255,0.4)' }}>
            {query.trim().length > 0
              ? 'No se encontraron experiencias con esa búsqueda.'
              : 'Aún no has registrado actos de valentía. ¡Empieza hoy!'}
          </p>
        </div>
      )}

      <AnimatePresence>
        {displayEntries.map((entry) => {
          const isExpanded = expandedId === entry.id;
          return (
            <motion.div
              key={entry.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3 }}
              className="glass-card"
              style={{ cursor: 'pointer' }}
              onClick={() => setExpandedId(isExpanded ? null : entry.id)}
            >
              {/* Header row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    flex: 1,
                  }}
                >
                  <Shield
                    size={22}
                    color="var(--success)"
                    style={{ marginTop: '2px', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: 0, fontSize: '15px', lineHeight: '1.4' }}>
                      {entry.description}
                    </h4>
                    <p
                      style={{
                        margin: '4px 0 0',
                        fontSize: '12px',
                        color: 'rgba(255,255,255,0.4)',
                      }}
                    >
                      {formatDate(entry.createdAt)}
                      {entry.category && entry.category !== 'General' && (
                        <span> · {entry.category}</span>
                      )}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(entry.id);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'rgba(255,255,255,0.3)',
                      cursor: 'pointer',
                      padding: '4px',
                      borderRadius: '8px',
                      transition: 'color 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--danger)')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}
                    title="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                  {isExpanded ? (
                    <ChevronUp size={16} color="rgba(255,255,255,0.4)" />
                  ) : (
                    <ChevronDown size={16} color="rgba(255,255,255,0.4)" />
                  )}
                </div>
              </div>

              {/* Expanded details */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div
                      style={{
                        marginTop: '12px',
                        paddingTop: '12px',
                        borderTop: '1px solid rgba(255,255,255,0.08)',
                      }}
                    >
                      {entry.beforeFeeling && (
                        <div style={{ marginBottom: '10px' }}>
                          <p
                            style={{
                              fontSize: '12px',
                              color: 'var(--danger)',
                              fontWeight: 600,
                              marginBottom: '2px',
                            }}
                          >
                            Antes:
                          </p>
                          <p style={{ fontSize: '14px', margin: 0 }}>
                            {entry.beforeFeeling}
                          </p>
                        </div>
                      )}
                      {entry.afterFeeling && (
                        <div style={{ marginBottom: '10px' }}>
                          <p
                            style={{
                              fontSize: '12px',
                              color: 'var(--success)',
                              fontWeight: 600,
                              marginBottom: '2px',
                            }}
                          >
                            Después:
                          </p>
                          <p style={{ fontSize: '14px', margin: 0 }}>
                            {entry.afterFeeling}
                          </p>
                        </div>
                      )}
                      {entry.tags && entry.tags.length > 0 && (
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '6px',
                            marginTop: '8px',
                          }}
                        >
                          <Tag
                            size={14}
                            color="rgba(255,255,255,0.3)"
                            style={{ marginTop: '2px' }}
                          />
                          {entry.tags.map((tag, i) => (
                            <span
                              key={i}
                              style={{
                                background: 'rgba(91, 192, 190, 0.15)',
                                border: '1px solid rgba(91, 192, 190, 0.3)',
                                borderRadius: '20px',
                                padding: '2px 10px',
                                fontSize: '12px',
                                color: 'var(--success)',
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
