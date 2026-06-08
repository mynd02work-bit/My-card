import React from 'react';
import { BookOpen, HelpCircle, ListRestart, Gamepad2, User } from 'lucide-react';

export default function BottomNav({ currentView, onViewChange }) {
  const navItems = [
    {
      id: 'list',
      label: 'Từ vựng',
      icon: BookOpen,
    },
    {
      id: 'study',
      label: 'Học thẻ',
      icon: ListRestart,
    },
    {
      id: 'quiz',
      label: 'Ôn tập',
      icon: HelpCircle,
    },
    {
      id: 'game',
      label: 'Trò chơi',
      icon: Gamepad2,
    },
    {
      id: 'profile',
      label: 'Cá nhân',
      icon: User,
    }
  ];

  const handleNavClick = (id) => {
    // Soft haptic feedback for mobile devices
    if (navigator.vibrate) {
      navigator.vibrate(15);
    }
    onViewChange(id);
  };

  return (
    <nav className="bottom-nav-container">
      <div className="bottom-nav-glass glass-panel">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`nav-item-btn ${isActive ? 'active' : ''}`}
              aria-label={item.label}
            >
              <div className="nav-icon-wrapper">
                <IconComponent size={22} className="nav-icon" />
              </div>
              <span className="nav-label">{item.label}</span>
              {isActive && <div className="nav-active-indicator" />}
            </button>
          );
        })}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .bottom-nav-container {
          position: fixed;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 100%;
          max-width: 480px;
          padding: 0 16px 20px 16px;
          z-index: 100;
          pointer-events: none; /* Let clicks pass through outside the actual bar */
        }
        
        .bottom-nav-glass {
          display: flex;
          justify-content: space-around;
          align-items: center;
          padding: 8px 12px;
          border-radius: 20px;
          height: 66px;
          background: rgba(10, 26, 25, 0.85); /* Slightly darker for contrast */
          border-color: rgba(13, 242, 201, 0.2);
          pointer-events: auto; /* Re-enable clicks for the nav bar */
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.05);
        }

        [data-theme="light"] .bottom-nav-glass {
          background: rgba(255, 255, 255, 0.85);
          border-color: rgba(7, 138, 115, 0.2);
          box-shadow: 0 10px 30px rgba(7, 138, 115, 0.15);
        }

        .nav-item-btn {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: none;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          position: relative;
          padding: 6px 0;
          transition: all 0.3s ease;
          gap: 3px;
        }

        .nav-icon-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        .nav-icon {
          stroke-width: 2.2;
          transition: color 0.3s ease;
        }

        .nav-label {
          font-family: var(--font-sans);
          font-size: 11px;
          font-weight: 500;
          transition: all 0.3s ease;
        }

        /* Active State */
        .nav-item-btn.active {
          color: var(--primary);
        }

        .nav-item-btn.active .nav-icon-wrapper {
          transform: translateY(-4px);
        }

        .nav-item-btn.active .nav-icon {
          color: var(--primary);
          filter: drop-shadow(0 0 6px var(--primary-glow));
        }

        .nav-item-btn.active .nav-label {
          font-weight: 700;
          color: var(--primary);
          text-shadow: 0 0 4px var(--primary-glow);
        }

        .nav-active-indicator {
          position: absolute;
          bottom: -4px;
          width: 16px;
          height: 3px;
          background: var(--primary);
          border-radius: 10px;
          box-shadow: 0 0 8px var(--primary);
        }
      `}} />
    </nav>
  );
}
