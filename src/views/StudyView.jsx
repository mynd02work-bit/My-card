import React, { useState } from 'react';
import { Shuffle, Sparkles, BookOpen, Layers } from 'lucide-react';
import Flashcard from '../components/Flashcard';

export default function StudyView({ vocabulary, onImport }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Fallback if no words loaded
  if (vocabulary.length === 0) {
    return (
      <div className="view-container animate-slideUp">
        <div className="view-header">
          <h2 className="view-title">
            <Layers className="header-icon" size={26} /> Học Thẻ
          </h2>
        </div>
        <div className="empty-state-container glass-panel animate-scaleUp">
          <div className="empty-illustration">
            <div className="sparkle-decoration s1"><Sparkles size={16} /></div>
            <div className="sparkle-decoration s2"><Sparkles size={12} /></div>
            <div className="empty-icon-ring">
              <BookOpen size={48} className="empty-icon-main animate-float" />
            </div>
          </div>
          <div className="empty-text-content">
            <h3>Chưa có thẻ học</h3>
            <p>Bộ từ vựng bạn chọn đang trống hoặc chưa có bộ nào. Hãy nạp từ vựng từ Google Sheet để bắt đầu học nhé!</p>
          </div>
        </div>
        {renderStyles()}
      </div>
    );
  }

  const currentWord = vocabulary[currentIndex];

  const handleNext = () => {
    if (currentIndex < vocabulary.length - 1) {
      if (navigator.vibrate) navigator.vibrate(10);
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
      }, 150);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      if (navigator.vibrate) navigator.vibrate(10);
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentIndex(prev => prev - 1);
      }, 150);
    }
  };

  const handleRandom = () => {
    if (vocabulary.length <= 1) return;
    if (navigator.vibrate) navigator.vibrate(15);
    setIsFlipped(false);
    setTimeout(() => {
      let nextIndex = currentIndex;
      while (nextIndex === currentIndex) {
        nextIndex = Math.floor(Math.random() * vocabulary.length);
      }
      setCurrentIndex(nextIndex);
    }, 150);
  };

  const [touchStartX, setTouchStartX] = useState(0);
  const [touchEndX, setTouchEndX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const handleTouchStart = (e) => {
    setTouchStartX(e.targetTouches[0].clientX);
    setTouchEndX(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    const currentX = e.targetTouches[0].clientX;
    setTouchEndX(currentX);
    let offset = currentX - touchStartX;
    if (currentIndex === 0 && offset > 0) offset = offset * 0.35;
    else if (currentIndex === vocabulary.length - 1 && offset < 0) offset = offset * 0.35;
    setDragOffset(offset);
  };

  const handleTouchEnd = () => {
    const swipeThreshold = 75;
    const diff = touchStartX - touchEndX;
    if (diff > swipeThreshold && currentIndex < vocabulary.length - 1) handleNext();
    else if (diff < -swipeThreshold && currentIndex > 0) handlePrev();
    setDragOffset(0);
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setTouchStartX(e.clientX);
    setTouchEndX(e.clientX);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const currentX = e.clientX;
    setTouchEndX(currentX);
    let offset = currentX - touchStartX;
    if (currentIndex === 0 && offset > 0) offset = offset * 0.35;
    else if (currentIndex === vocabulary.length - 1 && offset < 0) offset = offset * 0.35;
    setDragOffset(offset);
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const swipeThreshold = 75;
    const diff = touchStartX - touchEndX;
    if (diff > swipeThreshold && currentIndex < vocabulary.length - 1) handleNext();
    else if (diff < -swipeThreshold && currentIndex > 0) handlePrev();
    setDragOffset(0);
  };

  const progressPercentage = ((currentIndex + 1) / vocabulary.length) * 100;

  return (
    <div className="view-container animate-slideUp">
      <div className="view-header-row">
        <div className="view-header">
          <h2 className="view-title">
            <Layers className="header-icon" size={26} /> Học Thẻ
          </h2>
          <p className="view-subtitle">Vuốt trái/phải để chuyển thẻ. Chạm để lật.</p>
        </div>
        <div className="header-actions">
          <button
            className="btn-secondary shuffle-btn-small"
            onClick={handleRandom}
            disabled={vocabulary.length <= 1}
            title="Thẻ ngẫu nhiên"
          >
            <Shuffle size={14} /> <span className="shuffle-btn-text">Ngẫu nhiên</span>
          </button>
        </div>
      </div>

      <div className="study-progress-section">
        <div className="progress-labels">
          <span className="progress-index">Thẻ {currentIndex + 1} / {vocabulary.length}</span>
          <span className="progress-pct">{Math.round(progressPercentage)}%</span>
        </div>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${progressPercentage}%` }} />
        </div>
      </div>

      <div 
        className="active-card-container"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          transform: dragOffset ? `translateX(${dragOffset}px) rotate(${dragOffset * 0.04}deg)` : '',
          transition: dragOffset ? 'none' : 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.15)',
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'none'
        }}
      >
        <Flashcard
          word={currentWord}
          isFlipped={isFlipped}
          onFlip={() => setIsFlipped(!isFlipped)}
        />
      </div>
      {renderStyles()}
    </div>
  );
}

function renderStyles() {
  return (
    <style dangerouslySetInnerHTML={{ __html: `
      .empty-state-container {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 48px 32px;
        margin-top: 20px;
        text-align: center;
        border-color: rgba(13, 242, 201, 0.1);
        gap: 24px;
      }
      .empty-illustration {
        position: relative;
        width: 120px;
        height: 120px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .empty-icon-ring {
        width: 100px;
        height: 100px;
        border-radius: 50%;
        background: rgba(13, 242, 201, 0.05);
        border: 2px dashed rgba(13, 242, 201, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        animation: rotateRing 15s linear infinite;
      }
      @keyframes rotateRing {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      .empty-icon-main {
        position: absolute;
        color: var(--primary);
        filter: drop-shadow(0 0 10px var(--primary-glow));
      }
      .sparkle-decoration {
        position: absolute;
        color: var(--primary);
        opacity: 0.6;
      }
      .s1 { top: 10px; right: 10px; animation: pulse 2s infinite ease-in-out; }
      .s2 { bottom: 20px; left: 0px; animation: pulse 2s infinite ease-in-out 0.5s; }
      .empty-text-content h3 {
        font-family: var(--font-display);
        font-size: 22px;
        font-weight: 700;
        margin-bottom: 10px;
        color: var(--text-main);
      }
      .empty-text-content p {
        font-size: 14px;
        color: var(--text-muted);
        line-height: 1.6;
        max-width: 280px;
      }
      .study-progress-section {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-bottom: 20px;
      }
      .progress-labels {
        display: flex;
        justify-content: space-between;
        font-size: 13px;
        font-weight: 600;
      }
      .progress-index { color: var(--text-main); }
      .progress-pct { color: var(--primary); }
      .progress-bar-track {
        width: 100%;
        height: 6px;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 10px;
        overflow: hidden;
        border: 1px solid rgba(13, 242, 201, 0.05);
      }
      [data-theme="light"] .progress-bar-track {
        background: rgba(0, 0, 0, 0.05);
        border-color: rgba(7, 138, 115, 0.05);
      }
      .progress-bar-fill {
        height: 100%;
        background: var(--primary);
        border-radius: 10px;
        box-shadow: 0 0 10px var(--primary-glow);
        transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }
      .active-card-container {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        min-height: 0;
        padding-bottom: 110px;
      }
      .view-header-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        width: 100%;
      }
      .header-actions {
        display: flex;
        align-items: center;
      }
      .shuffle-btn-small {
        height: 36px;
        padding: 0 12px;
        font-size: 13px;
        font-weight: 600;
        border-radius: 10px;
        border-color: rgba(13, 242, 201, 0.2);
        display: flex;
        align-items: center;
        gap: 6px;
        color: var(--text-main);
        background: rgba(13, 242, 201, 0.05);
      }
      .shuffle-btn-small:active {
        background: rgba(13, 242, 201, 0.12);
        border-color: var(--primary);
      }
      @media (max-width: 380px) {
        .shuffle-btn-text { display: none; }
        .shuffle-btn-small {
          width: 36px;
          height: 36px;
          padding: 0;
          justify-content: center;
          border-radius: 50%;
        }
      }
    `}} />
  );
}
