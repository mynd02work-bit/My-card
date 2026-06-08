import React, { useState, useEffect } from 'react';
import { Sun, Moon, HelpCircle, Volume2, VolumeX } from 'lucide-react';
import BottomNav from './components/BottomNav';
import HelpModal from './components/HelpModal';
import WordListView from './views/WordListView';
import StudyView from './views/StudyView';
import QuizView from './views/QuizView';
import GameView from './views/GameView';
import ProfileView from './views/ProfileView';
import { storage } from './services/storage';
import { syncService } from './services/syncService';
import { auth, db } from './services/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import logoImg from '../assets/icon_logo.png';
import AppUpdateModal from './components/AppUpdateModal';
import AppDownloadBanner from './components/AppDownloadBanner';
import { doc, getDoc } from 'firebase/firestore';

export default function App() {
  const [view, setView] = useState('list'); // 'list' | 'study' | 'quiz' | 'game' | 'profile'
  const [activeGame, setActiveGame] = useState(null); // Để truyền vào HelpModal
  const [decks, setDecks] = useState([]);
  const [dareDecks, setDareDecks] = useState([]);
  const [activeDeckId, setActiveDeckId] = useState(null);
  const [theme, setTheme] = useState('dark');
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [user, setUser] = useState(null);
  const [updateInfo, setUpdateInfo] = useState(null);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [latestVersionInfo, setLatestVersionInfo] = useState(null);

  // Kiểm tra phiên bản mới từ Firestore
  const checkAppVersion = async () => {
    try {
      const docRef = doc(db, 'system_config', 'app_version');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const latest = docSnap.data();
        setLatestVersionInfo(latest);
        const current = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';
        
        if (isNewerVersion(latest.version, current)) {
          setUpdateInfo(latest);
          setIsUpdateOpen(true);
        }
      }
    } catch (err) {
      console.error('Lỗi khi kiểm tra phiên bản ứng dụng:', err);
    }
  };

  const isNewerVersion = (latest, current) => {
    if (!latest || !current) return false;
    const l = latest.split('.').map(Number);
    const c = current.split('.').map(Number);
    for (let i = 0; i < 3; i++) {
      if (l[i] > c[i]) return true;
      if (l[i] < c[i]) return false;
    }
    return false;
  };

  // Load initial vocabulary and theme settings
  useEffect(() => {
    // Kiểm tra phiên bản cập nhật khi khởi chạy
    checkAppVersion();

    // Auth listener
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // When logged in, try to download data from cloud to local
        try {
          const cloudData = await syncService.downloadData(currentUser.uid);
          if (cloudData) {
            // Refresh local state with cloud data
            const cachedDecks = storage.getDecks();
            setDecks(cachedDecks);
            setDareDecks(storage.getDareDecks());
            const cachedActiveId = storage.getActiveDeckId();
            setActiveDeckId(cachedActiveId || (cachedDecks.length > 0 ? cachedDecks[0].id : null));
          }
        } catch (err) {
          console.error('Initial sync error:', err);
        }
      }
    });

    const cachedDecks = storage.getDecks();
    setDecks(cachedDecks);
    setDareDecks(storage.getDareDecks());
    
    const cachedActiveId = storage.getActiveDeckId();
    setActiveDeckId(cachedActiveId || (cachedDecks.length > 0 ? cachedDecks[0].id : null));

    const settings = storage.getSettings();
    setTheme(settings.theme || 'dark');
    document.documentElement.setAttribute('data-theme', settings.theme || 'dark');

    // Register storage change listener for cloud sync
    storage.onDataChange(() => {
      if (auth.currentUser) {
        syncService.uploadData(auth.currentUser.uid).catch(err => {
          console.error('Auto-sync upload error:', err);
        });
      }
      // Update local state when storage changes (e.g. from internal storage calls)
      setDecks(storage.getDecks());
      setDareDecks(storage.getDareDecks());
    });

    return () => {
      unsubscribeAuth();
    };
  }, []);

  // Get current active vocabulary
  const vocabulary = activeDeckId ? (decks.find(d => d.id === activeDeckId)?.words || []) : [];

  // Handle dark/light theme switch
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    storage.saveSettings({ theme: nextTheme });
    
    if (navigator.vibrate) {
      navigator.vibrate(15);
    }
  };

  // Callback when new word list is synced/imported from Google Sheets
  const handleImport = (newWords, append = false, deckInfo = null, targetDeckId = null) => {
    let updatedDecks = [...decks];
    let currentId = targetDeckId || activeDeckId;

    if (deckInfo) {
      // Import into a new deck
      const newDeck = {
        id: 'deck_' + Date.now(),
        name: deckInfo.name || 'Bộ mới',
        description: deckInfo.description || '',
        words: newWords,
        url: deckInfo.url || '',
        createdAt: new Date().toISOString(),
        color: deckInfo.color || '#0df2c9'
      };
      updatedDecks = [...updatedDecks, newDeck];
      currentId = newDeck.id;
    } else {
      // Legacy import or updating a specific deck (targetDeckId or activeDeckId)
      if (!currentId && updatedDecks.length > 0) currentId = updatedDecks[0].id;
      
      if (currentId) {
        updatedDecks = updatedDecks.map(deck => {
          if (deck.id === currentId) {
            let newList = newWords;
            if (append) {
              const existingHanzi = new Set(deck.words.map(w => w.hanzi.trim()));
              const uniqueNew = newWords.filter(w => !existingHanzi.has(w.hanzi.trim()));
              newList = [...deck.words, ...uniqueNew];
            }
            // Update words and also URL if it was provided in some way (though usually deckInfo is used for new decks)
            return { ...deck, words: newList };
          }
          return deck;
        });
      } else {
        // Create first deck
        const firstDeck = {
          id: 'deck_' + Date.now(),
          name: 'Mặc định',
          description: 'Bộ từ vựng của bạn',
          words: newWords,
          createdAt: new Date().toISOString(),
          color: '#0df2c9'
        };
        updatedDecks = [firstDeck];
        currentId = firstDeck.id;
      }
    }

    storage.saveDecks(updatedDecks);
    setDecks(updatedDecks);
    
    // Only switch active deck if we didn't specify a target or if it's a new deck
    if (currentId && currentId !== activeDeckId && (deckInfo || !targetDeckId)) {
      storage.setActiveDeckId(currentId);
      setActiveDeckId(currentId);
    }
  };

  // Callback to update deck metadata (name, description)
  const handleUpdateDeck = (deckId, info) => {
    const updatedDecks = decks.map(d => {
      if (d.id === deckId) {
        return { ...d, ...info };
      }
      return d;
    });
    storage.saveDecks(updatedDecks);
    setDecks(updatedDecks);
  };

  // Callback to delete a deck
  const handleDeleteDeck = (deckId) => {
    const updatedDecks = decks.filter(d => d.id !== deckId);
    storage.saveDecks(updatedDecks);
    setDecks(updatedDecks);
    
    if (activeDeckId === deckId) {
      const nextId = updatedDecks.length > 0 ? updatedDecks[0].id : null;
      storage.setActiveDeckId(nextId);
      setActiveDeckId(nextId);
    }
  };

  const handleDeleteDareDeck = (deckId) => {
    const updated = dareDecks.filter(d => d.id !== deckId);
    storage.saveDareDecks(updated);
    setDareDecks(updated);
  };

  // Callback to clear all vocabulary data
  const handleClear = () => {
    storage.clearVocabulary();
    setDecks([]);
    setActiveDeckId(null);
    setView('list'); // Return to list view
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (navigator.vibrate) navigator.vibrate(10);
  };

  return (
    <div className="app-layout">
      {/* Top Header Bar */}
      <header className="app-header glass-panel">
        <div className="header-brand">
          <div className="brand-logo">
            <img src={logoImg} alt="Logo" className="brand-logo-img" />
          </div>
          <div className="brand-text">
            <h1>FlashcardX</h1>
            <span className="brand-tag">Tự học thông minh</span>
          </div>
        </div>

        <div className="header-actions-group">
          <button 
            className="help-guide-btn btn-icon" 
            onClick={() => setIsHelpOpen(true)}
            aria-label="Hướng dẫn sử dụng"
            title="Hướng dẫn sử dụng"
          >
            <HelpCircle size={20} className="theme-icon help-icon" />
          </button>

          {view === 'game' && (
            <button 
              className="mute-toggle-btn btn-icon" 
              onClick={toggleMute}
              aria-label="Bật/Tắt âm thanh"
            >
              {isMuted ? (
                <VolumeX size={20} className="theme-icon" />
              ) : (
                <Volume2 size={20} className="theme-icon" />
              )}
            </button>
          )}

          <button 
            className="theme-toggle-btn btn-icon" 
            onClick={toggleTheme}
            aria-label="Đổi giao diện"
          >
            {theme === 'dark' ? (
              <Sun size={20} className="theme-icon sun animate-float" />
            ) : (
              <Moon size={20} className="theme-icon moon animate-float" />
            )}
          </button>
        </div>
      </header>

      {/* Main Views Panel */}
      <main className="app-main-content">
        {view === 'list' && (
          <WordListView 
            decks={decks}
            activeDeckId={activeDeckId}
            onSetActiveDeck={(id) => {
              storage.setActiveDeckId(id);
              setActiveDeckId(id);
            }}
            onImport={handleImport}
            onUpdateDeck={handleUpdateDeck}
            onDeleteDeck={handleDeleteDeck}
            onClear={handleClear}
          />
        )}
        {view === 'study' && (
          <StudyView vocabulary={vocabulary} />
        )}
        {view === 'quiz' && (
          <QuizView vocabulary={vocabulary} />
        )}
        {view === 'game' && (
          <GameView isMuted={isMuted} onGameChange={setActiveGame} />
        )}
        {view === 'profile' && (
          <ProfileView 
            decks={decks} 
            dareDecks={dareDecks} 
            onDeleteDeck={handleDeleteDeck}
            onDeleteDareDeck={handleDeleteDareDeck}
            latestVersionInfo={latestVersionInfo}
            onShowUpdateModal={() => {
              if (latestVersionInfo) {
                setUpdateInfo(latestVersionInfo);
                setIsUpdateOpen(true);
              }
            }}
          />
        )}
      </main>

      <div className="global-app-copyright">
        phát triển bởi <span className="brand-highlight">freely</span> <span className="copyright-at">©</span> 2026
      </div>

      {/* Navigation Bar */}
      <BottomNav currentView={view} onViewChange={setView} />

      {/* Help & Guide Modal */}
      <HelpModal 
        isOpen={isHelpOpen} 
        onClose={() => setIsHelpOpen(false)} 
        currentView={view} 
        activeGame={activeGame}
      />

      {/* App Version Update Modal */}
      {isUpdateOpen && (
        <AppUpdateModal 
          updateInfo={updateInfo} 
          onClose={() => setIsUpdateOpen(false)} 
        />
      )}

      {/* Floating App Download Banner for Mobile Web */}
      <AppDownloadBanner />

      <style dangerouslySetInnerHTML={{ __html: `
        .app-layout {
          display: flex;
          flex-direction: column;
          height: 100vh;
          height: -webkit-fill-available;
          width: 100%;
          overflow: hidden;
        }

        .header-actions-group {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .app-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 20px;
          height: 76px;
          flex-shrink: 0;
          background: rgba(10, 26, 25, 0.8);
          backdrop-filter: blur(20px) saturate(180%);
          -webkit-backdrop-filter: blur(20px) saturate(180%);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.3);
          position: relative;
          z-index: 100;
        }

        [data-theme="light"] .app-header {
          background: rgba(255, 255, 255, 0.8);
          border-bottom-color: rgba(0, 0, 0, 0.05);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
        }

        .header-brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .brand-logo {
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: visible;
          filter: drop-shadow(0 0 10px rgba(13, 242, 201, 0.4));
        }

        .brand-logo-img {
          height: 100%;
          width: auto;
          object-fit: contain;
          transition: transform 0.3s ease;
        }

        .brand-logo:hover .brand-logo-img {
          transform: scale(1.05) rotate(-2deg);
        }

        .brand-text {
          display: flex;
          flex-direction: column;
        }

        .brand-text h1 {
          font-family: 'Outfit', var(--font-display);
          font-size: 18px;
          font-weight: 800;
          line-height: 1;
          letter-spacing: -0.4px;
          color: var(--text-main);
          margin-bottom: 2px;
        }

        .brand-tag {
          font-size: 9px;
          color: var(--primary);
          font-weight: 700;
          letter-spacing: 0.8px;
          text-transform: uppercase;
          opacity: 0.9;
        }

        .theme-toggle-btn,
        .help-guide-btn {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
          color: var(--text-main);
        }

        [data-theme="light"] .theme-toggle-btn,
        [data-theme="light"] .help-guide-btn {
          background: rgba(0, 0, 0, 0.03);
          border-color: rgba(0, 0, 0, 0.08);
        }

        .theme-toggle-btn:active,
        .help-guide-btn:active {
          transform: scale(0.92);
          background: var(--primary-glow);
          border-color: var(--primary);
        }

        .theme-icon.sun {
          color: #ffb703;
          filter: drop-shadow(0 0 5px rgba(255, 183, 3, 0.4));
        }

        .theme-icon.moon {
          color: var(--primary-light);
          filter: drop-shadow(0 0 5px var(--primary-glow));
        }

        .app-main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          width: 100%;
          overflow: hidden;
          padding: 8px 0 74px 0;
          gap: 12px;
          min-height: 0;
        }

        .global-app-copyright {
          font-size: 9px;
          color: var(--text-muted);
          opacity: 0.45;
          text-align: center;
          padding: 4px 0;
          height: 18px;
          line-height: 10px;
          width: 100%;
          background: transparent;
          z-index: 10;
          user-select: none;
          letter-spacing: 0.3px;
        }

        .copyright-at {
          color: var(--primary);
          font-weight: 700;
          margin: 0 2px;
          font-size: 10px;
        }

        .brand-highlight {
          color: var(--primary);
          font-weight: 800;
          letter-spacing: 0.5px;
          text-transform: lowercase;
        }
      `}} />
    </div>
  );
}
