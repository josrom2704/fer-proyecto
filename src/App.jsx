import React, { useState } from 'react';
import { Home, Clock, Shield, Lock, BookOpen, Headphones, Heart } from 'lucide-react';

import IntroScreen from './components/IntroScreen';
import Dashboard from './components/Dashboard';
import Timeline from './components/Timeline';
import CourageBank from './components/CourageBank';
import FutureMessages from './components/FutureMessages';
import CrisisMode from './components/CrisisMode';
import Diary from './components/Diary';
import CalmMusic from './components/CalmMusic';
import ProfessionalSupport from './components/ProfessionalSupport';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('intro');

  const navigate = (screen) => {
    setCurrentScreen(screen);
    // scroll to top on nav
    const container = document.querySelector('.app-container');
    if (container) container.scrollTop = 0;
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'intro': return <IntroScreen onComplete={() => navigate('home')} />;
      case 'home': return <Dashboard onNavigate={navigate} />;
      case 'timeline': return <Timeline />;
      case 'courage': return <CourageBank />;
      case 'future': return <FutureMessages />;
      case 'crisis': return <CrisisMode onExit={() => navigate('home')} />;
      case 'diary': return <Diary />;
      case 'music': return <CalmMusic />;
      case 'support': return <ProfessionalSupport />;
      default: return <Dashboard onNavigate={navigate} />;
    }
  };

  const showNav = currentScreen !== 'intro' && currentScreen !== 'crisis';

  const navItems = [
    { id: 'home', label: 'Inicio', icon: Home },
    { id: 'timeline', label: 'Progreso', icon: Clock },
    { id: 'courage', label: 'Valentía', icon: Shield },
    { id: 'future', label: 'Cápsula', icon: Lock },
    { id: 'diary', label: 'Diario', icon: BookOpen },
    { id: 'music', label: 'Calma', icon: Headphones },
  ];

  return (
    <>
      {renderScreen()}

      {showNav && (
        <div className="bottom-nav">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className={`nav-item ${currentScreen === item.id ? 'active' : ''}`}
                onClick={() => navigate(item.id)}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
