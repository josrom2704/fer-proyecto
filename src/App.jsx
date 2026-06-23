import React, { useState } from 'react';
import { Home, Clock, Shield, Lock, BookOpen } from 'lucide-react';

import IntroScreen from './components/IntroScreen';
import Dashboard from './components/Dashboard';
import Timeline from './components/Timeline';
import CourageBank from './components/CourageBank';
import FutureMessages from './components/FutureMessages';
import CrisisMode from './components/CrisisMode';
import Diary from './components/Diary';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('intro');

  const renderScreen = () => {
    switch (currentScreen) {
      case 'intro': return <IntroScreen onComplete={() => setCurrentScreen('home')} />;
      case 'home': return <Dashboard onNavigate={setCurrentScreen} />;
      case 'timeline': return <Timeline />;
      case 'courage': return <CourageBank />;
      case 'future': return <FutureMessages />;
      case 'crisis': return <CrisisMode onExit={() => setCurrentScreen('home')} />;
      case 'diary': return <Diary />;
      default: return <Dashboard onNavigate={setCurrentScreen} />;
    }
  };

  const showNav = currentScreen !== 'intro' && currentScreen !== 'crisis';

  return (
    <>
      {renderScreen()}

      {showNav && (
        <div className="bottom-nav">
          <div className={`nav-item ${currentScreen === 'home' ? 'active' : ''}`} onClick={() => setCurrentScreen('home')}>
            <Home />
            <span>Inicio</span>
          </div>
          <div className={`nav-item ${currentScreen === 'timeline' ? 'active' : ''}`} onClick={() => setCurrentScreen('timeline')}>
            <Clock />
            <span>Progreso</span>
          </div>
          <div className={`nav-item ${currentScreen === 'courage' ? 'active' : ''}`} onClick={() => setCurrentScreen('courage')}>
            <Shield />
            <span>Valentía</span>
          </div>
          <div className={`nav-item ${currentScreen === 'future' ? 'active' : ''}`} onClick={() => setCurrentScreen('future')}>
            <Lock />
            <span>Mensajes</span>
          </div>
          <div className={`nav-item ${currentScreen === 'diary' ? 'active' : ''}`} onClick={() => setCurrentScreen('diary')}>
            <BookOpen />
            <span>Diario</span>
          </div>
        </div>
      )}
    </>
  );
}
