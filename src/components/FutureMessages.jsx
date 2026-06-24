import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, Video, Mic, FileText, Trash2, Circle, Square, Play, X, Calendar, Heart, Flag, Send, AlertCircle } from 'lucide-react';
import { getMessages, addMessage, deleteMessage } from '../utils/storage';

// Helper: convert a Blob to a base64 data URL
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Helper: pick a suitable mimeType for MediaRecorder
function getSupportedMimeType(kind) {
  if (kind === 'audio') {
    const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4', ''];
    for (const t of types) { if (t === '' || MediaRecorder.isTypeSupported(t)) return t; }
  }
  if (kind === 'video') {
    const types = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4', ''];
    for (const t of types) { if (t === '' || MediaRecorder.isTypeSupported(t)) return t; }
  }
  return '';
}

export default function FutureMessages() {
  // --- State ---
  const [messages, setMessages] = useState([]);
  const [activeTab, setActiveTab] = useState('text'); // 'text' | 'audio' | 'video'
  const [unlockedId, setUnlockedId] = useState(null);

  // Creation form
  const [textContent, setTextContent] = useState('');
  const [title, setTitle] = useState('');
  const [conditionType, setConditionType] = useState('fecha');
  const [conditionValue, setConditionValue] = useState('');

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordedUrl, setRecordedUrl] = useState(null); // object URL for preview
  const [mediaError, setMediaError] = useState(null);
  const [showPreview, setShowPreview] = useState(false); // camera preview active

  // Refs
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const previewVideoRef = useRef(null);

  // Load messages on mount
  useEffect(() => {
    setMessages(getMessages());
  }, []);

  // Cleanup stream on unmount or tab change
  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setShowPreview(false);
  }, []);

  useEffect(() => {
    return () => stopStream();
  }, [stopStream]);

  // When switching tabs, stop any running stream/recording
  const switchTab = (tab) => {
    if (isRecording) stopRecording();
    stopStream();
    setRecordedBlob(null);
    setRecordedUrl(null);
    setMediaError(null);
    setActiveTab(tab);
  };

  // ---- RECORDING LOGIC ----

  const startRecording = async () => {
    setMediaError(null);
    setRecordedBlob(null);
    setRecordedUrl(null);

    const constraints = activeTab === 'video'
      ? { video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: true }
      : { audio: true };

    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      // Show camera preview for video
      if (activeTab === 'video') {
        setShowPreview(true);
        // We need a small delay so the ref is attached
        setTimeout(() => {
          if (previewVideoRef.current) {
            previewVideoRef.current.srcObject = stream;
            previewVideoRef.current.play().catch(() => {});
          }
        }, 50);
      }

      const mimeType = getSupportedMimeType(activeTab === 'video' ? 'video' : 'audio');
      const options = mimeType ? { mimeType } : {};
      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: chunksRef.current[0]?.type || (activeTab === 'video' ? 'video/webm' : 'audio/webm') });
        setRecordedBlob(blob);
        setRecordedUrl(URL.createObjectURL(blob));
        // Stop camera stream after recording stops
        stopStream();
      };

      recorder.start(100); // collect data every 100ms
      setIsRecording(true);
    } catch (err) {
      console.error('Media error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setMediaError('Permiso denegado. Por favor permite el acceso al micrófono' + (activeTab === 'video' ? ' y cámara' : '') + ' en tu navegador.');
      } else if (err.name === 'NotFoundError') {
        setMediaError('No se encontró ' + (activeTab === 'video' ? 'cámara o micrófono' : 'micrófono') + '. Verifica que estén conectados.');
      } else {
        setMediaError('Error al acceder al dispositivo: ' + err.message);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  // ---- SAVE MESSAGE ----

  const handleSave = async () => {
    if (!title.trim()) return;
    if (!conditionValue.trim()) return;

    let content = '';

    if (activeTab === 'text') {
      if (!textContent.trim()) return;
      content = textContent.trim();
    } else {
      if (!recordedBlob) return;
      // Convert blob to base64 for localStorage
      content = await blobToBase64(recordedBlob);
    }

    const newMsg = addMessage({
      type: activeTab,
      content,
      conditionType,
      conditionValue: conditionValue.trim(),
      title: title.trim(),
    });

    setMessages(getMessages());

    // Reset form
    setTextContent('');
    setTitle('');
    setConditionType('fecha');
    setConditionValue('');
    setRecordedBlob(null);
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedUrl(null);
    setMediaError(null);
  };

  const handleDelete = (id) => {
    deleteMessage(id);
    setMessages(getMessages());
    if (unlockedId === id) setUnlockedId(null);
  };

  const toggleUnlock = (id) => {
    setUnlockedId(prev => prev === id ? null : id);
  };

  // ---- Condition display helpers ----
  const conditionLabel = (msg) => {
    if (msg.conditionType === 'fecha') {
      try {
        return `📅 Se abre el ${new Date(msg.conditionValue).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}`;
      } catch {
        return `📅 ${msg.conditionValue}`;
      }
    }
    if (msg.conditionType === 'emocion') return `💜 Cuando: ${msg.conditionValue}`;
    if (msg.conditionType === 'evento') return `🎯 Antes de: ${msg.conditionValue}`;
    return msg.conditionValue;
  };

  const typeIcon = (type) => {
    if (type === 'audio') return <Mic size={18} />;
    if (type === 'video') return <Video size={18} />;
    return <FileText size={18} />;
  };

  // ---- Can save? ----
  const canSave = title.trim() && conditionValue.trim() && (
    (activeTab === 'text' && textContent.trim()) ||
    ((activeTab === 'audio' || activeTab === 'video') && recordedBlob)
  );

  // ---- RENDER ----
  return (
    <div className="app-container fade-in">
      {/* Header */}
      <div className="header">
        <h1 className="header-title">Cápsula del Tiempo</h1>
        <p>Mensajes de ti, para tu yo del futuro.</p>
      </div>

      {/* Tab buttons */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px' }}>
        {[
          { key: 'text', icon: <FileText size={16} />, label: 'Texto' },
          { key: 'audio', icon: <Mic size={16} />, label: 'Audio' },
          { key: 'video', icon: <Video size={16} />, label: 'Video' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => switchTab(tab.key)}
            className={activeTab === tab.key ? 'btn-primary' : 'btn-ghost'}
            style={{ flex: 1, padding: '10px 8px', fontSize: '14px' }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Creation panel */}
      <motion.div
        className="glass-panel"
        style={{ marginBottom: '28px' }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        key={activeTab}
      >
        <h3 style={{ marginBottom: '16px', fontSize: '16px' }}>
          {activeTab === 'text' && '✏️ Escribe un mensaje'}
          {activeTab === 'audio' && '🎙️ Graba un mensaje de voz'}
          {activeTab === 'video' && '🎥 Graba un videomensaje'}
        </h3>

        {/* Error display */}
        {mediaError && (
          <div style={{
            background: 'rgba(255,107,107,0.15)',
            border: '1px solid rgba(255,107,107,0.3)',
            borderRadius: '12px',
            padding: '12px 16px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '14px',
            color: '#FF6B6B'
          }}>
            <AlertCircle size={20} />
            <span>{mediaError}</span>
          </div>
        )}

        {/* TEXT MODE */}
        {activeTab === 'text' && (
          <textarea
            rows={4}
            placeholder="Escríbete algo que necesites escuchar en el futuro..."
            value={textContent}
            onChange={e => setTextContent(e.target.value)}
            style={{ marginBottom: '12px' }}
          />
        )}

        {/* AUDIO MODE */}
        {activeTab === 'audio' && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              {!isRecording && !recordedBlob && (
                <button
                  onClick={startRecording}
                  style={{
                    background: 'var(--danger)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '64px',
                    height: '64px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 20px rgba(255,107,107,0.4)',
                    transition: 'transform 0.2s',
                  }}
                  title="Grabar"
                >
                  <Circle size={28} color="#fff" fill="#fff" />
                </button>
              )}
              {isRecording && (
                <>
                  <div style={{
                    width: '16px', height: '16px', borderRadius: '50%',
                    background: '#FF6B6B',
                    animation: 'pulse 1.5s infinite',
                    marginRight: '8px'
                  }} />
                  <span style={{ fontSize: '14px', color: 'var(--danger)' }}>Grabando...</span>
                  <button
                    onClick={stopRecording}
                    style={{
                      background: 'rgba(255,255,255,0.15)',
                      border: 'none',
                      borderRadius: '50%',
                      width: '52px',
                      height: '52px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginLeft: '8px',
                    }}
                    title="Detener"
                  >
                    <Square size={22} color="#fff" fill="#fff" />
                  </button>
                </>
              )}
            </div>
            {/* Playback after recording */}
            {recordedUrl && !isRecording && (
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '13px', marginBottom: '8px', color: 'var(--success)' }}>✅ Audio grabado exitosamente</p>
                <audio controls src={recordedUrl} style={{ width: '100%', borderRadius: '8px' }} />
                <button
                  onClick={() => { setRecordedBlob(null); URL.revokeObjectURL(recordedUrl); setRecordedUrl(null); }}
                  className="btn-ghost"
                  style={{ marginTop: '8px', fontSize: '13px', padding: '6px 16px' }}
                >
                  Volver a grabar
                </button>
              </div>
            )}
          </div>
        )}

        {/* VIDEO MODE */}
        {activeTab === 'video' && (
          <div style={{ marginBottom: '16px' }}>
            {/* Camera preview */}
            {showPreview && (
              <video
                ref={previewVideoRef}
                muted
                playsInline
                style={{
                  width: '100%',
                  borderRadius: '12px',
                  marginBottom: '12px',
                  background: '#000',
                  maxHeight: '260px',
                  objectFit: 'cover',
                  transform: 'scaleX(-1)', // mirror
                }}
              />
            )}

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              {!isRecording && !recordedBlob && (
                <button
                  onClick={startRecording}
                  style={{
                    background: 'var(--danger)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '64px',
                    height: '64px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 20px rgba(255,107,107,0.4)',
                  }}
                  title="Grabar video"
                >
                  <Circle size={28} color="#fff" fill="#fff" />
                </button>
              )}
              {isRecording && (
                <>
                  <div style={{
                    width: '16px', height: '16px', borderRadius: '50%',
                    background: '#FF6B6B',
                    animation: 'pulse 1.5s infinite',
                    marginRight: '8px'
                  }} />
                  <span style={{ fontSize: '14px', color: 'var(--danger)' }}>Grabando video...</span>
                  <button
                    onClick={stopRecording}
                    style={{
                      background: 'rgba(255,255,255,0.15)',
                      border: 'none',
                      borderRadius: '50%',
                      width: '52px',
                      height: '52px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginLeft: '8px',
                    }}
                    title="Detener"
                  >
                    <Square size={22} color="#fff" fill="#fff" />
                  </button>
                </>
              )}
            </div>

            {/* Playback after recording */}
            {recordedUrl && !isRecording && (
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '13px', marginBottom: '8px', color: 'var(--success)' }}>✅ Video grabado exitosamente</p>
                <video
                  controls
                  src={recordedUrl}
                  style={{ width: '100%', borderRadius: '12px', maxHeight: '260px', background: '#000' }}
                />
                <button
                  onClick={() => { setRecordedBlob(null); URL.revokeObjectURL(recordedUrl); setRecordedUrl(null); }}
                  className="btn-ghost"
                  style={{ marginTop: '8px', fontSize: '13px', padding: '6px 16px' }}
                >
                  Volver a grabar
                </button>
              </div>
            )}
          </div>
        )}

        {/* Common: title + condition form (only show when content is ready) */}
        {((activeTab === 'text' && textContent.trim()) || ((activeTab === 'audio' || activeTab === 'video') && recordedBlob)) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '16px', marginTop: '4px' }}>
              <input
                type="text"
                placeholder="Título del mensaje (ej: Para cuando dudes de ti)"
                value={title}
                onChange={e => setTitle(e.target.value)}
                style={{ marginBottom: '12px' }}
              />

              <p style={{ fontSize: '13px', marginBottom: '10px', color: 'var(--text-secondary)' }}>
                ¿Cuándo quieres abrir este mensaje?
              </p>

              <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                {[
                  { key: 'fecha', icon: <Calendar size={14} />, label: 'Fecha' },
                  { key: 'emocion', icon: <Heart size={14} />, label: 'Emoción' },
                  { key: 'evento', icon: <Flag size={14} />, label: 'Evento' },
                ].map(opt => (
                  <button
                    key={opt.key}
                    onClick={() => { setConditionType(opt.key); setConditionValue(''); }}
                    style={{
                      flex: 1,
                      padding: '8px 6px',
                      fontSize: '12px',
                      borderRadius: '20px',
                      border: conditionType === opt.key ? '1.5px solid var(--highlight-color)' : '1px solid var(--glass-border)',
                      background: conditionType === opt.key ? 'rgba(91,192,190,0.15)' : 'transparent',
                      color: conditionType === opt.key ? 'var(--highlight-color)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      transition: 'all 0.2s',
                    }}
                  >
                    {opt.icon} {opt.label}
                  </button>
                ))}
              </div>

              {conditionType === 'fecha' && (
                <input
                  type="date"
                  value={conditionValue}
                  onChange={e => setConditionValue(e.target.value)}
                  style={{ marginBottom: '12px' }}
                  min={new Date().toISOString().split('T')[0]}
                />
              )}
              {conditionType === 'emocion' && (
                <input
                  type="text"
                  placeholder="Ej: cuando esté triste, cuando sienta ansiedad..."
                  value={conditionValue}
                  onChange={e => setConditionValue(e.target.value)}
                  style={{ marginBottom: '12px' }}
                />
              )}
              {conditionType === 'evento' && (
                <input
                  type="text"
                  placeholder="Ej: antes de una presentación, antes del examen..."
                  value={conditionValue}
                  onChange={e => setConditionValue(e.target.value)}
                  style={{ marginBottom: '12px' }}
                />
              )}

              <button
                className="btn-primary"
                onClick={handleSave}
                disabled={!canSave}
                style={{
                  opacity: canSave ? 1 : 0.5,
                  cursor: canSave ? 'pointer' : 'not-allowed',
                  padding: '12px',
                }}
              >
                <Send size={18} /> Guardar cápsula
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Saved messages */}
      <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Lock size={18} /> Mensajes Guardados
        {messages.length > 0 && (
          <span style={{
            background: 'rgba(91,192,190,0.2)',
            color: 'var(--highlight-color)',
            fontSize: '12px',
            padding: '2px 10px',
            borderRadius: '20px',
          }}>
            {messages.length}
          </span>
        )}
      </h3>

      {messages.length === 0 && (
        <div className="glass-card" style={{ textAlign: 'center', padding: '32px 16px', opacity: 0.6 }}>
          <Lock size={32} style={{ marginBottom: '12px', opacity: 0.4 }} />
          <p style={{ fontSize: '14px' }}>Aún no tienes cápsulas del tiempo.<br />¡Crea tu primer mensaje!</p>
        </div>
      )}

      <AnimatePresence>
        {messages.map(msg => {
          const isOpen = unlockedId === msg.id;

          return (
            <motion.div
              key={msg.id}
              className="glass-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              style={{ cursor: 'pointer', position: 'relative' }}
              onClick={() => toggleUnlock(msg.id)}
              layout
            >
              {/* Top row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  background: isOpen ? 'rgba(91,192,190,0.2)' : 'rgba(255,255,255,0.08)',
                  padding: '10px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background 0.3s',
                }}>
                  {isOpen
                    ? <Unlock size={20} color="var(--highlight-color)" />
                    : <Lock size={20} color="var(--text-secondary)" />
                  }
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <span style={{
                      background: 'rgba(255,255,255,0.08)',
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontSize: '11px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}>
                      {typeIcon(msg.type)}
                      {msg.type === 'text' ? 'Texto' : msg.type === 'audio' ? 'Audio' : 'Video'}
                    </span>
                  </div>
                  <h4 style={{ margin: 0, fontSize: '15px' }}>{msg.title}</h4>
                  <p style={{ fontSize: '12px', marginTop: '4px', margin: 0 }}>{conditionLabel(msg)}</p>
                </div>
                {/* Delete button */}
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(msg.id); }}
                  style={{
                    background: 'rgba(255,107,107,0.1)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '36px',
                    height: '36px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'background 0.2s',
                  }}
                  title="Eliminar"
                >
                  <Trash2 size={16} color="var(--danger)" />
                </button>
              </div>

              {/* Expanded content */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ overflow: 'hidden', marginTop: '14px', borderTop: '1px solid var(--glass-border)', paddingTop: '14px' }}
                    onClick={e => e.stopPropagation()}
                  >
                    {msg.type === 'text' && (
                      <p style={{ fontSize: '14px', lineHeight: '1.7', whiteSpace: 'pre-wrap', color: 'var(--text-primary)' }}>
                        {msg.content}
                      </p>
                    )}
                    {msg.type === 'audio' && (
                      <audio
                        controls
                        src={msg.content}
                        style={{ width: '100%', borderRadius: '8px' }}
                      />
                    )}
                    {msg.type === 'video' && (
                      <video
                        controls
                        src={msg.content}
                        style={{ width: '100%', borderRadius: '12px', maxHeight: '260px', background: '#000' }}
                      />
                    )}
                    <p style={{ fontSize: '11px', marginTop: '10px', opacity: 0.5 }}>
                      Creado el {new Date(msg.createdAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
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
