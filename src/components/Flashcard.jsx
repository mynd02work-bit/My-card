import React, { useState, useEffect } from 'react';
import { Volume2 } from 'lucide-react';

export default function Flashcard({ word, isFlipped, onFlip }) {
  const [chineseVoice, setChineseVoice] = useState(null);

  // Set up Chinese voice for speech synthesis
  useEffect(() => {
    const updateVoices = () => {
      if ('speechSynthesis' in window) {
        const voices = window.speechSynthesis.getVoices();
        // Look for zh-CN, zh-HK, or generic zh voices
        const voice = voices.find(v => v.lang.includes('zh-CN') || v.lang.startsWith('zh'));
        setChineseVoice(voice || null);
      }
    };

    updateVoices();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  const handleSpeak = (e) => {
    e.stopPropagation(); // Prevent card from flipping
    if ('speechSynthesis' in window && word.hanzi) {
      const utterance = new SpeechSynthesisUtterance(word.hanzi);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.75; // Slower for clear pronunciation
      
      if (chineseVoice) {
        utterance.voice = chineseVoice;
      }
      
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  };

  // Helper to format word type symbols
  const formatWordType = (type) => {
    if (!type) return '';
    const cleanType = type.replace(/[()（）]/g, '').trim();
    const typeMap = {
      '代': '代 - Đại từ (Pronoun)',
      '名': '名 - Danh từ (Noun)',
      '副': '副 - Phó từ (Adverb)',
      '助': '助 - Trợ từ (Particle)',
      '动': '动 - Động từ (Verb)',
      '形': '形 - Tính từ (Adjective)',
      '数': '数 - Số từ (Numeral)',
      '量': '量 - Lượng từ (Measure)',
      '介': '介 - Giới từ (Preposition)',
      '连': '连 - Liên từ (Conjunction)',
      '叹': '叹 - Thán từ (Interjection)',
      '拟': '拟 - Từ tượng thanh (Onomatopoeia)'
    };
    return typeMap[cleanType] || type;
  };

  return (
    <div className="flashcard-scene" onClick={onFlip}>
      <div className={`flashcard-3d ${isFlipped ? 'is-flipped' : ''}`}>
        
        {/* FRONT SIDE */}
        <div className="flashcard-face flashcard-front glass-panel">
          <div className="card-hint">Từ vựng</div>
          <div className="hanzi-display">{word.hanzi}</div>
          
          <button 
            className="tts-btn btn-icon" 
            onClick={handleSpeak}
            title="Phát âm"
          >
            <Volume2 size={24} />
          </button>
          
          <div className="flip-instruction">Chạm vào thẻ để lật mặt sau</div>
        </div>

        {/* BACK SIDE */}
        <div className="flashcard-face flashcard-back glass-panel">
          <div className="card-back-header">
            <span className="back-hanzi">{word.hanzi}</span>
            <span className="back-pinyin">{word.pinyin}</span>
          </div>

          <div className="divider" />

          <div className="card-details-container">
            {word.hanviet && (
              <div className="detail-row">
                <span className="detail-label">Hán Việt</span>
                <span className="detail-value hanviet-value">{word.hanviet}</span>
              </div>
            )}
            
            {word.type && (
              <div className="detail-row">
                <span className="detail-label">Từ loại</span>
                <span className="detail-badge">{formatWordType(word.type)}</span>
              </div>
            )}

            <div className="detail-row stack">
              <span className="detail-label">Nghĩa tiếng Việt</span>
              <span className="detail-meaning vietnamese">{word.vietnamese || '---'}</span>
            </div>

            {word.english && (
              <div className="detail-row stack">
                <span className="detail-label">Nghĩa tiếng Anh</span>
                <span className="detail-meaning english">{word.english}</span>
              </div>
            )}
          </div>

          <button 
            className="tts-btn-back btn-secondary" 
            onClick={handleSpeak}
          >
            <Volume2 size={16} /> Nghe phát âm
          </button>

          <div className="flip-instruction">Chạm vào thẻ để quay lại mặt trước</div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .flashcard-scene {
          width: 100%;
          height: 100%;
          max-height: 420px;
          min-height: 280px;
          perspective: 1200px;
          cursor: pointer;
          margin: 0;
        }

        .flashcard-3d {
          width: 100%;
          height: 100%;
          position: relative;
          transform-style: preserve-3d;
          transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .flashcard-3d.is-flipped {
          transform: rotateY(180deg);
        }

        .flashcard-face {
          position: absolute;
          width: 100%;
          height: 100%;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 18px 20px;
          background: var(--bg-card);
          border-color: rgba(13, 242, 201, 0.2);
          box-shadow: var(--glass-shadow);
        }

        [data-theme="light"] .flashcard-face {
          border-color: rgba(7, 138, 115, 0.25);
        }

        .flashcard-front {
          /* Front styling */
        }

        .flashcard-back {
          transform: rotateY(180deg);
        }

        .card-hint {
          font-size: 13px;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 1.5px;
          font-weight: 600;
        }

        .hanzi-display {
          font-family: var(--font-chinese);
          font-size: clamp(56px, 12vh, 85px);
          font-weight: 700;
          color: var(--text-main);
          text-shadow: 0 0 15px rgba(13, 242, 201, 0.25);
          text-align: center;
          margin: 10px 0;
        }

        [data-theme="light"] .hanzi-display {
          color: var(--primary-dark);
          text-shadow: 0 4px 10px rgba(7, 138, 115, 0.15);
        }

        .tts-btn {
          background: rgba(13, 242, 201, 0.1);
          color: var(--primary);
          border-color: rgba(13, 242, 201, 0.3);
          width: 52px;
          height: 52px;
          margin-bottom: 10px;
        }

        .tts-btn:hover {
          background: var(--primary);
          color: var(--text-inverse);
          box-shadow: 0 0 15px var(--primary-glow);
        }

        .flip-instruction {
          font-size: 12px;
          color: var(--text-muted);
          font-style: italic;
        }

        /* Back Card Styling */
        .card-back-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }

        .back-hanzi {
          font-family: var(--font-chinese);
          font-size: 28px;
          font-weight: 700;
          color: var(--primary);
        }

        .back-pinyin {
          font-family: var(--font-sans);
          font-size: 16px;
          color: var(--text-muted);
          font-weight: 500;
          letter-spacing: 0.5px;
        }

        .divider {
          width: 80%;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--border-color), transparent);
          margin: 8px 0;
        }

        .card-details-container {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 12px;
          flex: 1;
          justify-content: center;
          padding: 0 8px;
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 14px;
        }

        .detail-row.stack {
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
        }

        .detail-label {
          color: var(--text-muted);
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .detail-value {
          color: var(--text-main);
          font-weight: 500;
        }

        .hanviet-value {
          font-size: 16px;
          color: var(--primary-light);
          font-weight: 700;
          text-transform: capitalize;
        }

        [data-theme="light"] .hanviet-value {
          color: var(--primary);
        }

        .detail-badge {
          background: rgba(13, 242, 201, 0.12);
          color: var(--primary);
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          border: 1px solid rgba(13, 242, 201, 0.2);
        }

        .detail-meaning {
          font-size: 15px;
          color: var(--text-main);
          line-height: 1.4;
          font-weight: 500;
        }

        .detail-meaning.vietnamese {
          color: var(--primary-light);
          font-size: 16px;
          font-weight: 600;
        }

        [data-theme="light"] .detail-meaning.vietnamese {
          color: var(--primary-dark);
        }

        .tts-btn-back {
          padding: 8px 16px;
          font-size: 13px;
          border-radius: 10px;
          margin-bottom: 8px;
        }
      `}} />
    </div>
  );
}
