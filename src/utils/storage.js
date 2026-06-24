// ECHO App - Data Storage Utility
// All data persists in localStorage

const KEYS = {
  ACHIEVEMENTS: 'echo_achievements',
  COURAGE: 'echo_courage',
  DIARY: 'echo_diary',
  MESSAGES: 'echo_messages',
  PLAYLISTS: 'echo_playlists',
};

// --- Generic CRUD ---
function getAll(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function saveAll(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function addItem(key, item) {
  const all = getAll(key);
  const newItem = { ...item, id: Date.now().toString(), createdAt: new Date().toISOString() };
  all.unshift(newItem);
  saveAll(key, all);
  return newItem;
}

function deleteItem(key, id) {
  const all = getAll(key).filter(i => i.id !== id);
  saveAll(key, all);
}

// --- Achievements (Timeline) ---
export function getAchievements() { return getAll(KEYS.ACHIEVEMENTS); }
export function addAchievement(data) { return addItem(KEYS.ACHIEVEMENTS, data); }
export function deleteAchievement(id) { deleteItem(KEYS.ACHIEVEMENTS, id); }

// --- Courage Bank ---
export function getCourageEntries() { return getAll(KEYS.COURAGE); }
export function addCourageEntry(data) { return addItem(KEYS.COURAGE, data); }
export function deleteCourageEntry(id) { deleteItem(KEYS.COURAGE, id); }
export function searchCourage(query) {
  if (!query.trim()) return { entries: getCourageEntries(), count: getCourageEntries().length };
  const q = query.toLowerCase();
  const entries = getCourageEntries().filter(e =>
    e.description.toLowerCase().includes(q) ||
    e.category.toLowerCase().includes(q) ||
    (e.tags && e.tags.some(t => t.toLowerCase().includes(q)))
  );
  return { entries, count: entries.length, total: getCourageEntries().length };
}

// --- Diary ---
export function getDiaryEntries() { return getAll(KEYS.DIARY); }
export function addDiaryEntry(data) { return addItem(KEYS.DIARY, data); }
export function deleteDiaryEntry(id) { deleteItem(KEYS.DIARY, id); }
export function getDiaryStats() {
  const entries = getDiaryEntries();
  const now = new Date();
  const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
  const thisWeek = entries.filter(e => new Date(e.createdAt) >= weekAgo);
  const moods = thisWeek.map(e => e.mood).filter(Boolean);
  const avgMood = moods.length > 0 ? (moods.reduce((a, b) => a + b, 0) / moods.length).toFixed(1) : null;
  return { totalEntries: entries.length, thisWeekEntries: thisWeek.length, avgMood, moods };
}

// --- Future Messages ---
export function getMessages() { return getAll(KEYS.MESSAGES); }
export function addMessage(data) { return addItem(KEYS.MESSAGES, data); }
export function deleteMessage(id) { deleteItem(KEYS.MESSAGES, id); }

// --- Stats for Dashboard ---
export function getOverallStats() {
  const achievements = getAchievements();
  const courage = getCourageEntries();
  const diary = getDiaryEntries();
  const messages = getMessages();
  
  const now = new Date();
  const monthAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
  
  const recentAchievements = achievements.filter(a => new Date(a.createdAt) >= monthAgo);
  const recentCourage = courage.filter(c => new Date(c.createdAt) >= monthAgo);
  
  return {
    totalAchievements: achievements.length,
    totalCourage: courage.length,
    totalDiary: diary.length,
    totalMessages: messages.length,
    recentAchievements: recentAchievements.length,
    recentCourage: recentCourage.length,
    achievements,
    courage,
  };
}

// --- Generate AI-like evidence response ---
export function generateEvidenceResponse(mood) {
  const stats = getOverallStats();
  const achievements = stats.achievements;
  const courage = stats.courage;
  
  if (achievements.length === 0 && courage.length === 0) {
    return "Aún no has registrado logros o actos de valentía. ¡Empieza hoy! Cada pequeño paso cuenta.";
  }
  
  const responses = [];
  
  if (stats.recentAchievements > 0) {
    responses.push(`Has registrado ${stats.recentAchievements} logro${stats.recentAchievements > 1 ? 's' : ''} este mes.`);
  }
  
  if (stats.recentCourage > 0) {
    responses.push(`Has enfrentado ${stats.recentCourage} situación${stats.recentCourage > 1 ? 'es' : ''} difícil${stats.recentCourage > 1 ? 'es' : ''} este mes.`);
  }
  
  if (achievements.length > 0) {
    const random = achievements[Math.floor(Math.random() * achievements.length)];
    const date = new Date(random.createdAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
    responses.push(`El ${date} registraste: "${random.description}". Eso demuestra de lo que eres capaz.`);
  }
  
  if (courage.length > 0) {
    const random = courage[Math.floor(Math.random() * courage.length)];
    responses.push(`Recuerda cuando enfrentaste: "${random.description}". Lo hiciste a pesar del miedo.`);
  }
  
  if (stats.totalAchievements + stats.totalCourage > 5) {
    responses.push(`En total llevas ${stats.totalAchievements} logros y ${stats.totalCourage} actos de valentía documentados. Esa es tu evidencia real.`);
  }
  
  return responses.join(' ');
}
