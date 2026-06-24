import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Headphones, Play, Pause, Volume2, CloudRain, Waves, Wind, TreePine, Music, Upload, Plus, Trash2, X } from 'lucide-react';

// --- Web Audio API Ambient Sound Generators ---
function createNoiseGenerator(audioCtx, type) {
  const bufferSize = 2 * audioCtx.sampleRate;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  if (type === 'rain') {
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.3;
      if (i > 0) data[i] = data[i] * 0.4 + data[i - 1] * 0.6; // smooth
    }
  } else if (type === 'ocean') {
    for (let i = 0; i < bufferSize; i++) {
      const t = i / audioCtx.sampleRate;
      const wave = Math.sin(t * 0.15 * Math.PI * 2) * 0.5 + 0.5;
      data[i] = (Math.random() * 2 - 1) * wave * 0.25;
      if (i > 0) data[i] = data[i] * 0.3 + data[i - 1] * 0.7;
    }
  } else if (type === 'wind') {
    for (let i = 0; i < bufferSize; i++) {
      const t = i / audioCtx.sampleRate;
      const gust = Math.sin(t * 0.08 * Math.PI * 2) * 0.3 + 0.7;
      data[i] = (Math.random() * 2 - 1) * gust * 0.15;
      if (i > 0) data[i] = data[i] * 0.2 + data[i - 1] * 0.8;
    }
  } else if (type === 'forest') {
    for (let i = 0; i < bufferSize; i++) {
      const t = i / audioCtx.sampleRate;
      const chirp = Math.sin(t * 800 * Math.PI * 2) * Math.max(0, Math.sin(t * 2 * Math.PI * 2)) * 0.05;
      const leaves = (Math.random() * 2 - 1) * 0.08;
      data[i] = chirp + leaves;
      if (i > 0) data[i] = data[i] * 0.3 + data[i - 1] * 0.7;
    }
  } else {
    // white noise
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.2;
    }
  }

  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

const AMBIENT_SOUNDS = [
  { id: 'rain', name: 'Lluvia', icon: CloudRain, color: '#5BC0BE' },
  { id: 'ocean', name: 'Océano', icon: Waves, color: '#3A506B' },
  { id: 'wind', name: 'Viento', icon: Wind, color: '#E6E6FA' },
  { id: 'forest', name: 'Bosque', icon: TreePine, color: '#4ECDC4' },
];

function getPlaylists() {
  try { return JSON.parse(localStorage.getItem('echo_playlists')) || []; } catch { return []; }
}
function savePlaylists(p) { localStorage.setItem('echo_playlists', JSON.stringify(p)); }

export default function CalmMusic() {
  const [playing, setPlaying] = useState(null); // which ambient is playing
  const [volume, setVolume] = useState(0.5);
  const [playlists, setPlaylists] = useState(getPlaylists());
  const [showNewPlaylist, setShowNewPlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [userTracks, setUserTracks] = useState([]); // { name, url (object URL) }
  const [playingTrack, setPlayingTrack] = useState(null);
  const [relaxMode, setRelaxMode] = useState(false);

  const audioCtxRef = useRef(null);
  const sourceRef = useRef(null);
  const gainRef = useRef(null);
  const userAudioRef = useRef(null);

  const stopAmbient = useCallback(() => {
    if (sourceRef.current) {
      try { sourceRef.current.stop(); } catch {}
      sourceRef.current = null;
    }
    setPlaying(null);
  }, []);

  const playAmbient = useCallback((type) => {
    if (playing === type) { stopAmbient(); return; }
    stopAmbient();

    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const src = createNoiseGenerator(ctx, type);
    const gain = ctx.createGain();
    gain.gain.value = volume;
    gainRef.current = gain;

    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    sourceRef.current = src;
    setPlaying(type);
  }, [playing, volume, stopAmbient]);

  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = volume;
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      stopAmbient();
      if (userAudioRef.current) userAudioRef.current.pause();
    };
  }, [stopAmbient]);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newTracks = files.map(f => ({
      name: f.name.replace(/\.[^.]+$/, ''),
      url: URL.createObjectURL(f),
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    }));
    setUserTracks(prev => [...prev, ...newTracks]);
  };

  const playUserTrack = (track) => {
    if (playingTrack === track.id) {
      userAudioRef.current?.pause();
      setPlayingTrack(null);
      return;
    }
    if (userAudioRef.current) userAudioRef.current.pause();
    const audio = new Audio(track.url);
    audio.volume = volume;
    audio.play();
    audio.onended = () => setPlayingTrack(null);
    userAudioRef.current = audio;
    setPlayingTrack(track.id);
  };

  const removeTrack = (id) => {
    if (playingTrack === id) {
      userAudioRef.current?.pause();
      setPlayingTrack(null);
    }
    setUserTracks(prev => prev.filter(t => t.id !== id));
  };

  const createPlaylist = () => {
    if (!newPlaylistName.trim()) return;
    const pl = { id: Date.now().toString(), name: newPlaylistName, sounds: [] };
    const updated = [...playlists, pl];
    setPlaylists(updated);
    savePlaylists(updated);
    setNewPlaylistName('');
    setShowNewPlaylist(false);
  };

  const deletePlaylist = (id) => {
    const updated = playlists.filter(p => p.id !== id);
    setPlaylists(updated);
    savePlaylists(updated);
  };

  const activateRelaxMode = () => {
    setRelaxMode(true);
    playAmbient('rain');
  };

  return (
    <div className="app-container fade-in">
      <div className="header">
        <h1 className="header-title">🎧 Música de Calma</h1>
        <p>Sonidos para enfocarte y relajarte.</p>
      </div>

      {/* Relax Mode Button */}
      <button
        className="btn-primary"
        onClick={relaxMode ? () => { stopAmbient(); setRelaxMode(false); } : activateRelaxMode}
        style={{
          marginBottom: '24px',
          background: relaxMode
            ? 'linear-gradient(135deg, #4ECDC4, #2e8b7e)'
            : 'linear-gradient(135deg, #5BC0BE, #409b99)',
        }}
      >
        {relaxMode ? <Pause size={20} /> : <Headphones size={20} />}
        {relaxMode ? 'Detener Modo Relajación' : '🧘 Activar Modo Relajación'}
      </button>

      {/* Ambient Sounds */}
      <h3 style={{ marginBottom: '16px' }}>Sonidos Ambientales</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
        {AMBIENT_SOUNDS.map(sound => {
          const Icon = sound.icon;
          const isActive = playing === sound.id;
          return (
            <div
              key={sound.id}
              className="glass-card"
              onClick={() => playAmbient(sound.id)}
              style={{
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '8px',
                border: isActive ? `1px solid ${sound.color}` : undefined,
                background: isActive ? `rgba(91, 192, 190, 0.15)` : undefined,
              }}
            >
              <Icon size={32} color={isActive ? sound.color : 'var(--text-secondary)'} />
              <span style={{ fontWeight: 500 }}>{sound.name}</span>
              {isActive && <span style={{ fontSize: '11px', color: sound.color }}>▶ Reproduciendo</span>}
            </div>
          );
        })}
      </div>

      {/* Volume Control */}
      <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Volume2 size={20} color="var(--text-secondary)" />
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          style={{
            flex: 1,
            appearance: 'none',
            height: '6px',
            borderRadius: '3px',
            background: `linear-gradient(to right, var(--highlight-color) ${volume * 100}%, rgba(255,255,255,0.1) ${volume * 100}%)`,
            border: 'none',
            cursor: 'pointer',
            padding: 0,
            margin: 0,
          }}
        />
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)', minWidth: '35px' }}>{Math.round(volume * 100)}%</span>
      </div>

      {/* User Music Upload */}
      <h3 style={{ marginTop: '30px', marginBottom: '16px' }}>Tu Música</h3>
      <label
        className="btn-ghost"
        style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '16px', justifyContent: 'center' }}
      >
        <Upload size={18} /> Subir tu música
        <input type="file" accept="audio/*" multiple onChange={handleFileUpload} style={{ display: 'none' }} />
      </label>

      {userTracks.length === 0 && (
        <p style={{ fontSize: '14px', textAlign: 'center', opacity: 0.5 }}>Sube archivos de audio para crear tu espacio de calma.</p>
      )}

      {userTracks.map(track => (
        <div key={track.id} className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => playUserTrack(track)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: playingTrack === track.id ? 'var(--highlight-color)' : 'var(--text-secondary)' }}
          >
            {playingTrack === track.id ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <span style={{ flex: 1, fontSize: '14px' }}>{track.name}</span>
          <button onClick={() => removeTrack(track.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}>
            <Trash2 size={16} />
          </button>
        </div>
      ))}

      {/* Playlists */}
      <h3 style={{ marginTop: '30px', marginBottom: '16px' }}>Listas de Calma</h3>
      <button className="btn-ghost" onClick={() => setShowNewPlaylist(true)} style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center', width: '100%' }}>
        <Plus size={18} /> Crear lista de calma
      </button>

      {showNewPlaylist && (
        <div className="glass-card fade-in" style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              placeholder="Nombre de la lista..."
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              style={{ marginBottom: 0, flex: 1 }}
            />
            <button className="btn-primary" onClick={createPlaylist} style={{ width: 'auto', padding: '10px 20px' }}>Crear</button>
            <button className="btn-ghost" onClick={() => setShowNewPlaylist(false)} style={{ padding: '10px' }}><X size={18} /></button>
          </div>
        </div>
      )}

      {playlists.length === 0 && (
        <p style={{ fontSize: '14px', textAlign: 'center', opacity: 0.5 }}>Crea listas personalizadas con tus sonidos favoritos.</p>
      )}

      {playlists.map(pl => (
        <div key={pl.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Music size={20} color="var(--highlight-color)" />
            <span>{pl.name}</span>
          </div>
          <button onClick={() => deletePlaylist(pl.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}>
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
