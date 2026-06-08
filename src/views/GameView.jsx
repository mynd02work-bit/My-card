import React, { useState, useEffect, useRef } from 'react';
import { 
  Gamepad2, Volume2, VolumeX, ArrowLeft, RefreshCw, Plus, Trash2, 
  Dices, Compass, HelpCircle, Layers, Star, RotateCcw, Play, Check, Edit2,
  X, Link as LinkIcon, AlertCircle
} from 'lucide-react';
import { fetchGoogleSheetDareDeck } from '../services/sheetParser';
import { useNotification } from '../context/NotificationContext';
import { storage } from '../services/storage';
import { DECK_STARTER, DECK_SECRETS, DECK_SURPRISE } from '../services/gameData';

// Web Audio API Synthesizer Helper
let globalAudioCtx = null;

const playSound = (type, isMuted) => {
  if (isMuted) return;
  try {
    if (!globalAudioCtx) {
      globalAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ctx = globalAudioCtx;
    
    // Resume context if suspended (browser security policy)
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    if (type === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.04);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } else if (type === 'dice') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120 + Math.random() * 150, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } else if (type === 'flip') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(350, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(550, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } else if (type === 'win') {
      const playTone = (freq, delay, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gain.gain.setValueAtTime(0.08, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + duration);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + duration);
      };
      playTone(523.25, 0, 0.15); // C5
      playTone(659.25, 0.08, 0.15); // E5
      playTone(783.99, 0.16, 0.15); // G5
      playTone(1046.50, 0.24, 0.35); // C6
    }
  } catch (e) {
    console.error('Audio synthesizer error:', e);
  }
};

// --- DEFAULT DATA CONSTANTS ---
const DEFAULT_DRINKING_SECTORS = [
  "Uống 1 ly", "Bên trái uống", "Uống 2 ly", "Tất cả uống", 
  "Chỉ định uống", "Bên phải uống", "Uống nửa ly", "Qua lượt"
];

const DEFAULT_DICE_RULES = {
  die1: "Uống 1 ly",
  die2: "Bên trái uống",
  die3: "Bên phải uống",
  die4: "Người đối diện uống",
  die5: "Uống nửa ly",
  die6: "Chỉ định uống",
  even: "Điểm Chẵn: Bên trái uống",
  odd: "Điểm Lẻ: Bên phải uống",
  match: "Bão trùng mặt: Cả bàn cùng uống hoặc phạt theo chỉ định"
};

const WHEEL_TEMPLATES = [
  {
    name: "Vòng Quay May Mắn",
    options: ["Uống 1 ly", "Bên trái uống", "Uống 2 ly", "Tất cả uống", "Chỉ định uống", "Bên phải uống", "Uống nửa ly", "Qua lượt"]
  },
  {
    name: "Ai trả tiền?",
    options: ["Tôi trả", "Bạn bên trái", "Bạn bên phải", "Chia đều", "Chủ xị bao", "Người giàu nhất"]
  },
  {
    name: "Ăn gì trưa nay?",
    options: ["Cơm tấm", "Phở bò", "Bún chả", "Mì cay", "Bánh mì", "Gà rán", "Pizza", "Lẩu thái"]
  }
];

export default function GameView({ isMuted = false, onGameChange }) {
  const { showToast, showAlert, showConfirm } = useNotification();
  const [activeGame, setActiveGame] = useState(null); // null | 'drink_or_dare' | 'wheel' | 'dice_roller'

  // Notify parent about game state changes for contextual help
  useEffect(() => {
    if (onGameChange) {
      onGameChange(activeGame);
    }
  }, [activeGame, onGameChange]);

  const toggleMute = () => {
    // setIsMuted moved to App.jsx
  };

  return (
    <div className="game-view-container">
      {/* Game Header removed - speaker moved to main app header */}
      <div className="game-content-area scrollable-y">
        {!activeGame ? (
          <GameLobby onSelectGame={(type) => {
            setActiveGame(type);
            playSound('win', isMuted);
          }} />
        ) : (
          <div className="active-game-wrapper">
            {activeGame === 'drink_or_dare' && (
              <DrinkOrDareGame 
                isMuted={isMuted} 
                showToast={showToast} 
                showAlert={showAlert} 
                showConfirm={showConfirm} 
              />
            )}
            {activeGame === 'wheel' && (
              <UnifiedWheelGame 
                isMuted={isMuted} 
                showToast={showToast} 
                showAlert={showAlert} 
                showConfirm={showConfirm} 
              />
            )}
            {activeGame === 'dice_roller' && (
              <DiceRollerGame 
                isMuted={isMuted} 
                showToast={showToast} 
                showAlert={showAlert} 
                showConfirm={showConfirm} 
              />
            )}
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .game-view-container {
          display: flex;
          flex-direction: column;
          height: 100%;
          width: 100%;
          color: var(--text-main);
          position: relative;
        }

        .back-lobby-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(13, 242, 201, 0.08);
          border: 1px solid rgba(13, 242, 201, 0.2);
          border-radius: 12px;
          padding: 8px 14px;
          color: var(--primary);
          font-size: 13px;
          font-weight: 600;
          font-family: var(--font-sans);
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }

        .back-lobby-btn:hover {
          background: rgba(13, 242, 201, 0.15);
          border-color: var(--primary);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px var(--primary-glow);
        }

        .back-lobby-btn:active {
          transform: scale(0.95) translateY(0);
          background: var(--primary);
          color: var(--text-inverse);
        }

        .lobby-title-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .lobby-title-wrapper h2 {
          font-size: 16px;
          font-family: var(--font-display);
          font-weight: 700;
        }

        .lobby-icon {
          color: var(--primary);
        }

        .mute-toggle-btn {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-color);
          color: var(--text-main);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .mute-toggle-btn:active {
          transform: scale(0.9);
          background: var(--primary-glow);
        }

        .game-content-area {
          flex: 1;
          overflow-y: hidden; /* Cố định khung chính, không cho cuộn cả trang */
          padding: 16px;
          padding-bottom: 100px;
          position: relative;
          display: flex;
          flex-direction: column;
        }

        .back-lobby-btn-overlay {
          position: absolute;
          top: 16px;
          left: 16px;
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(13, 242, 201, 0.1);
          border: 1px solid rgba(13, 242, 201, 0.3);
          border-radius: 12px;
          padding: 6px 12px;
          color: var(--primary);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          z-index: 10;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          transition: all 0.2s;
        }

        .back-lobby-btn-overlay:active {
          transform: scale(0.95);
          background: var(--primary);
          color: var(--text-inverse);
        }

        .active-game-wrapper {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
        }
      `}} />
    </div>
  );
}

// --- SUB-COMPONENT: GAME LOBBY (3 CORE GAMES ONLY) ---
function GameLobby({ onSelectGame }) {
  const gamesList = [
    {
      id: 'drink_or_dare',
      title: 'Thẻ Bài',
      desc: 'Rút bài thử thách thú vị, hỗ trợ nạp liên kết Google Sheet',
      color: 'linear-gradient(135deg, #0df2c9, #00b4d8)',
      shadow: 'rgba(13, 242, 201, 0.2)',
      icon: Layers
    },
    {
      id: 'wheel',
      title: 'Vòng Quay',
      desc: 'Vào quay thẳng, tùy biến toàn bộ lựa chọn hoặc dùng mẫu sẵn',
      color: 'linear-gradient(135deg, #ffb703, #ff5a5f)',
      shadow: 'rgba(255, 90, 95, 0.2)',
      icon: Compass
    },
    {
      id: 'dice_roller',
      title: 'Xúc Sắc',
      desc: 'Lắc xúc sắc 1, 2 hoặc 3 viên với bảng chỉnh sửa luật tiện lợi',
      color: 'linear-gradient(135deg, #2ec4b6, #9d4edd)',
      shadow: 'rgba(46, 196, 182, 0.2)',
      icon: Dices
    }
  ];

  return (
    <div className="lobby-grid">
      {gamesList.map((g) => {
        const Icon = g.icon;
        return (
          <div 
            key={g.id} 
            className="lobby-game-card glass-panel" 
            onClick={() => onSelectGame(g.id)}
            style={{ 
              '--card-gradient': g.color,
              '--card-shadow': g.shadow
            }}
          >
            <div className="card-accent-gradient" />
            <div className="card-body-wrapper">
              <div className="game-icon-bg">
                <Icon size={24} className="game-card-icon" />
              </div>
              <div className="game-card-info">
                <h3>{g.title}</h3>
                <p>{g.desc}</p>
              </div>
            </div>
          </div>
        );
      })}

      <style dangerouslySetInnerHTML={{ __html: `
        .lobby-grid {
          display: flex;
          flex-direction: column;
          gap: 14px;
          width: 100%;
        }

        .lobby-game-card {
          position: relative;
          overflow: hidden;
          padding: 20px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .lobby-game-card:active {
          transform: translateY(2px) scale(0.98);
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
        }

        .card-accent-gradient {
          position: absolute;
          top: 0;
          left: 0;
          width: 5px;
          height: 100%;
          background: var(--card-gradient);
          box-shadow: 0 0 10px var(--card-shadow);
        }

        .card-body-wrapper {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .game-icon-bg {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          background: var(--card-gradient);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 15px var(--card-shadow);
          color: white;
        }

        .game-card-icon {
          stroke-width: 2.2;
        }

        .game-card-info h3 {
          font-size: 16px;
          font-weight: 700;
          font-family: var(--font-display);
          color: var(--text-main);
          margin-bottom: 4px;
        }

        .game-card-info p {
          font-size: 12px;
          color: var(--text-muted);
        }
      `}} />
    </div>
  );
}

// Fisher-Yates Shuffle Algorithm for better randomness
const shuffleArray = (array) => {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};

// --- GAME 1: THẺ BÀI (DRINK OR DARE - WITH GOOGLE SHEETS LINK UPLOAD) ---
function DrinkOrDareGame({ isMuted, showToast, showAlert, showConfirm }) {
  const [selectedDeck, setSelectedDeck] = useState(null);
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Custom Decks from Google Sheets
  const [customDecks, setCustomDecks] = useState([]);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importDeckName, setImportDeckName] = useState("");
  const [importDeckDescription, setImportDeckDescription] = useState("");
  const [importDeckUrl, setImportDeckUrl] = useState("");
  const [importError, setImportError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const cached = storage.getDareDecks();
    if (cached && cached.length > 0) {
      try {
        // Normalize cards format to ensure { content1, content2 } objects
        const normalized = cached.map(deck => {
          const normalizedCards = (deck.cards || []).map(c => {
            if (typeof c === 'string') {
              return { content1: c, content2: "" };
            }
            if (c && typeof c === 'object') {
              return {
                content1: c.content1 || c.text || "",
                content2: c.content2 || ""
              };
            }
            return { content1: "", content2: "" };
          });
          return { ...deck, cards: normalizedCards };
        });
        setCustomDecks(normalized);
      } catch (e) {
        console.error('Error loading custom dare decks:', e);
      }
    }
  }, []);

  const saveCustomDecks = (decks) => {
    setCustomDecks(decks);
    storage.saveDareDecks(decks);
  };

  const startDeck = (deckId) => {
    let source = [];
    if (deckId === 'starter') source = DECK_STARTER.map(s => ({ content1: s, content2: "" }));
    else if (deckId === 'secrets') source = DECK_SECRETS.map(s => ({ content1: s, content2: "" }));
    else if (deckId === 'surprise') source = DECK_SURPRISE.map(s => ({ content1: s, content2: "" }));
    else {
      const match = customDecks.find(d => d.id === deckId);
      if (match) {
        source = [...match.cards];
      }
    }

    if (source.length === 0) {
      showAlert("Bộ bài này rỗng hoặc không có dữ liệu!", "error");
      return;
    }

    const shuffled = shuffleArray(source);
    setCards(shuffled);
    setCurrentIndex(0);
    setSelectedDeck(deckId);
    setIsFlipped(false);
    playSound('win', isMuted);
  };

  const drawNextCard = () => {
    if (currentIndex < cards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentIndex(currentIndex + 1);
        playSound('flip', isMuted);
        if (navigator.vibrate) navigator.vibrate(15);
      }, 200);
    } else {
      startDeck(selectedDeck);
    }
  };

  const addCustomDeck = async () => {
    if (!importDeckName.trim() || !importDeckUrl.trim()) {
      setImportError("Vui lòng điền đầy đủ tên bộ bài và đường dẫn Google Sheet!");
      return;
    }

    setIsLoading(true);
    setImportError('');
    try {
      const fetchedCards = await fetchGoogleSheetDareDeck(importDeckUrl.trim());
      const newDeck = {
        id: `deck_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        name: importDeckName.trim(),
        description: importDeckDescription.trim(),
        url: importDeckUrl.trim(),
        cards: fetchedCards
      };
      
      const updated = [...customDecks, newDeck];
      saveCustomDecks(updated);
      setImportDeckName("");
      setImportDeckDescription("");
      setImportDeckUrl("");
      setIsImportModalOpen(false);
      showToast(`Đã nạp thành công bộ bài "${newDeck.name}"`, "success");
      playSound('win', isMuted);
    } catch (error) {
      setImportError(error.message || "Không thể tải bộ bài. Hãy đảm bảo link đúng định dạng chia sẻ công khai.");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteCustomDeck = (deckId, name) => {
    showConfirm(
      `Bạn có chắc chắn muốn xóa bộ bài "${name}"?`,
      () => {
        const updated = customDecks.filter(d => d.id !== deckId);
        saveCustomDecks(updated);
        showToast(`Đã xóa bộ bài "${name}"`, "success");
        playSound('click', isMuted);
      },
      "Xóa bộ",
      "Hủy"
    );
  };

  const updateCustomDeck = async (deckId) => {
    const deck = customDecks.find(d => d.id === deckId);
    if (!deck) return;

    setIsLoading(true);
    try {
      const fetchedCards = await fetchGoogleSheetDareDeck(deck.url);
      const updated = customDecks.map(d => {
        if (d.id === deckId) {
          return { ...d, cards: fetchedCards };
        }
        return d;
      });
      saveCustomDecks(updated);
      showToast(`Đã cập nhật bộ bài "${deck.name}"`, "success");
      playSound('win', isMuted);
    } catch (error) {
      showAlert(`Lỗi cập nhật: ${error.message}`, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const getActiveDeckName = () => {
    if (selectedDeck === 'starter') return 'Nhập Cuộc';
    if (selectedDeck === 'secrets') return 'Bí Mật';
    if (selectedDeck === 'surprise') return 'Bất Ngờ';
    const match = customDecks.find(d => d.id === selectedDeck);
    return match ? match.name : 'Tự chọn';
  };

  return (
    <div className="game-card-play-container">
      {!selectedDeck ? (
        <div className="deck-selector-screen">

          {/* Section: Custom Google Sheets Decks - ĐƯA LÊN TRÊN */}
          <div className="custom-sheets-deck-section glass-panel" style={{ padding: '14px 16px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: customDecks.length > 0 ? '10px' : '0', borderBottom: customDecks.length > 0 ? '1px solid rgba(13, 242, 201, 0.15)' : 'none', paddingBottom: customDecks.length > 0 ? '8px' : '0' }}>
              <h4 style={{ fontSize: '14px', fontFamily: 'var(--font-display)', color: 'var(--primary)', margin: 0 }}>
                Bộ Bài Tự Chọn
              </h4>
              <button 
                className="btn-primary" 
                style={{ padding: '5px 10px', fontSize: '11px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}
                onClick={() => {
                  setImportDeckName('');
                  setImportDeckDescription('');
                  setImportDeckUrl('');
                  setImportError('');
                  setIsImportModalOpen(true);
                }}
              >
                <Plus size={13} /> Thêm bộ
              </button>
            </div>
            
            {customDecks.length > 0 && (
              <div className="custom-decks-scrollable-list">
                {customDecks.map((deck) => (
                  <div key={deck.id} className="custom-deck-row-item">
                    <div className="custom-deck-meta" onClick={() => startDeck(deck.id)}>
                      <span className="deck-bullet-custom" />
                      <div className="meta-text-block">
                        <h5>{deck.name}</h5>
                        <span>{deck.description || `${deck.cards.length} thẻ bài`}</span>
                      </div>
                    </div>
                    <div className="custom-deck-row-actions">
                      <button className="deck-action-icon-btn sync-btn" onClick={() => updateCustomDeck(deck.id)} title="Cập nhật">
                        <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
                      </button>
                      <button className="deck-action-icon-btn trash-btn" onClick={() => deleteCustomDeck(deck.id, deck.name)} title="Xóa">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3 Bộ mặc định - XUỐNG DƯỚI */}
          <div className="deck-buttons-group">
            <button className="deck-select-btn" onClick={() => startDeck('starter')}>
              <div className="deck-bullet" style={{ background: '#0df2c9' }} />
              <div className="deck-btn-text">
                <h4>Bộ "Nhập Cuộc"</h4>
                <p>Nhẹ nhàng, phá băng khoảng cách bạn bè</p>
              </div>
            </button>

            <button className="deck-select-btn" onClick={() => startDeck('secrets')}>
              <div className="deck-bullet" style={{ background: '#ffb703' }} />
              <div className="deck-btn-text">
                <h4>Bộ "Bí Mật"</h4>
                <p>Nhiều câu hỏi thật lòng tiết lộ bí mật</p>
              </div>
            </button>

            <button className="deck-select-btn" onClick={() => startDeck('surprise')}>
              <div className="deck-bullet" style={{ background: '#ff5a5f' }} />
              <div className="deck-btn-text">
                <h4>Bộ "Bất Ngờ"</h4>
                <p>Các hành động lầy lội, cực kỳ vui nhộn</p>
              </div>
            </button>
          </div>
        </div>
      ) : (
        <div className="deck-gameplay-screen">
          <div className="game-status-row">
            <span>Bộ: {getActiveDeckName()}</span>
            <span>Còn lại: {cards.length - currentIndex} thẻ</span>
          </div>

          <div className="dare-card-scene" onClick={() => {
            setIsFlipped(!isFlipped);
            playSound('flip', isMuted);
          }}>
            <div className={`dare-card-3d ${isFlipped ? 'is-flipped' : ''}`}>
              
              {/* FRONT */}
              <div className="dare-card-face dare-front">
                <div className="dare-front-badge">Còn {cards.length - currentIndex} thẻ</div>
                <div className="dare-front-center">
                  <Star size={48} style={{ color: 'var(--primary)', filter: 'drop-shadow(0 0 12px var(--primary-glow))', marginBottom: '12px' }} />
                  <span className="dare-front-title">{getActiveDeckName()}</span>
                </div>
                <span className="dare-tap-hint">Chạm để lật</span>
              </div>

              {/* BACK */}
              <div className="dare-card-face dare-back">
                {cards[currentIndex]?.content2 ? (
                  <div className="dare-back-dual">
                    <div className="dare-option dare-option-truth">
                      <span className="dare-option-tag truth-tag">THẬT</span>
                      <p className="dare-option-text">{cards[currentIndex].content1}</p>
                    </div>
                    <div className="dare-or-divider"><span>HOẶC</span></div>
                    <div className="dare-option dare-option-dare">
                      <span className="dare-option-tag dare-tag">THÁCH</span>
                      <p className="dare-option-text">{cards[currentIndex].content2}</p>
                    </div>
                  </div>
                ) : (
                  <div className="dare-back-single">
                    <p className="dare-single-text">{cards[currentIndex]?.content1}</p>
                  </div>
                )}
                <span className="dare-tap-hint">Chạm để úp lại</span>
              </div>

            </div>
          </div>

          <div className="card-action-bar">
            <button className="reset-deck-btn btn-secondary" onClick={() => setSelectedDeck(null)}>
              <RotateCcw size={16} />
              <span>Đổi bộ</span>
            </button>
            <button className="next-card-btn btn-primary" onClick={drawNextCard}>
              <span>{currentIndex === cards.length - 1 ? 'Xáo lại' : 'Tiếp theo'}</span>
            </button>
          </div>
        </div>
      )}

      {/* IMPORT MODAL POPUP */}
      {isImportModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel animate-scaleUp">
            <div className="modal-header">
              <h3>Nhập từ Google Sheet</h3>
              <button className="close-btn" onClick={() => setIsImportModalOpen(false)} aria-label="Đóng">
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {/* Instructions */}
              <div className="instructions-section">
                <h4 className="section-title"><HelpCircle size={15} /> Hướng dẫn chia sẻ công khai:</h4>
                <ol className="instructions-list">
                  <li>Mở file Google Sheet của bạn.</li>
                  <li>Nhấp nút <strong>Chia sẻ (Share)</strong> ở góc trên bên phải.</li>
                  <li>Đổi quyền truy cập chung thành <strong>Bất kỳ ai có liên kết</strong> (chọn quyền <strong>Người xem</strong>).</li>
                  <li>Sao chép liên kết (Copy Link) đó và dán vào ô bên dưới.</li>
                </ol>
              </div>

              {/* Tên bộ bài */}
              <div className="input-group">
                <label className="input-label">Tên bộ bài</label>
                <input
                  type="text"
                  className="glass-input"
                  placeholder="Ví dụ: Thách Đấu Nhóm Bạn"
                  value={importDeckName}
                  onChange={(e) => {
                    setImportDeckName(e.target.value);
                    setImportError('');
                  }}
                  disabled={isLoading}
                />
              </div>

              {/* Mô tả bộ bài */}
              <div className="input-group">
                <label className="input-label">Mô tả (tùy chọn)</label>
                <input
                  type="text"
                  className="glass-input"
                  placeholder="Mô tả ngắn gọn về bộ bài này"
                  value={importDeckDescription}
                  onChange={(e) => setImportDeckDescription(e.target.value)}
                  disabled={isLoading}
                />
              </div>

              {/* Liên kết Google Sheet */}
              <div className="input-group">
                <label className="input-label">Liên kết Google Sheet</label>
                <div className="input-with-icon">
                  <LinkIcon size={18} className="input-icon" />
                  <input
                    type="text"
                    className="glass-input"
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    value={importDeckUrl}
                    onChange={(e) => {
                      setImportDeckUrl(e.target.value);
                      setImportError('');
                    }}
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Error Banner */}
              {importError && (
                <div className="error-banner">
                  <AlertCircle size={16} />
                  <span>{importError}</span>
                </div>
              )}

              {/* Modal actions */}
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsImportModalOpen(false)}
                  disabled={isLoading}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={addCustomDeck}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="spinner animate-spin" size={18} /> Đang đồng bộ...
                    </>
                  ) : (
                    'Đồng bộ dữ liệu'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .game-card-play-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
          min-height: 400px;
        }
        .deck-selector-screen { text-align: left; width: 100%; padding: 4px 0; }
        .deck-buttons-group { display: flex; flex-direction: column; gap: 10px; width: 100%; }
        .deck-select-btn { display: flex; align-items: center; gap: 14px; padding: 14px; background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-color); border-radius: var(--card-radius); cursor: pointer; text-align: left; transition: all 0.25s; }
        .deck-select-btn:active { transform: scale(0.97); background: var(--primary-glow); border-color: var(--primary); }
        .deck-bullet { width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0; }
        .deck-btn-text h4 { font-size: 14px; color: var(--text-main); margin-bottom: 2px; }
        .deck-btn-text p { font-size: 11px; color: var(--text-muted); margin: 0; }
        
        .custom-sheets-deck-section { background: rgba(12, 38, 36, 0.45); border-color: var(--border-color); text-align: left; }
        .custom-decks-scrollable-list { display: flex; flex-direction: column; gap: 8px; max-height: 180px; overflow-y: auto; padding-right: 4px; }
        .custom-deck-row-item { display: flex; justify-content: space-between; align-items: center; background: rgba(0, 0, 0, 0.15); border: 1px solid rgba(255, 255, 255, 0.03); padding: 8px 12px; border-radius: 10px; }
        .custom-deck-meta { display: flex; align-items: center; gap: 10px; flex: 1; cursor: pointer; }
        .deck-bullet-custom { width: 8px; height: 8px; border-radius: 50%; background: var(--primary); }
        .meta-text-block h5 { font-size: 13px; color: var(--text-main); margin-bottom: 2px; }
        .meta-text-block span { font-size: 10px; color: var(--text-muted); }
        .custom-deck-row-actions { display: flex; gap: 6px; }
        .deck-action-icon-btn { background: none; border: none; cursor: pointer; padding: 6px; border-radius: 6px; color: var(--text-muted); display: flex; align-items: center; justify-content: center; }
        .deck-action-icon-btn:active { background: rgba(255,255,255,0.05); }
        .deck-action-icon-btn.sync-btn:active { color: var(--primary); }
        .deck-action-icon-btn.trash-btn { color: var(--danger); }
        .deck-action-icon-btn.trash-btn:active { background: rgba(255, 90, 95, 0.15); }
        .empty-deck-notice { text-align: center; color: var(--text-muted); font-size: 11px; padding: 12px 0; }
        
        .deck-gameplay-screen { display: flex; flex-direction: column; align-items: center; width: 100%; }
        .game-status-row { display: flex; justify-content: space-between; width: 100%; font-size: 12px; color: var(--text-muted); margin-bottom: 12px; }

        .dare-card-scene {
          width: 100%; max-width: 320px; height: 380px;
          perspective: 1200px; cursor: pointer; margin: 0 auto 20px auto;
        }
        .dare-card-3d {
          width: 100%; height: 100%; position: relative;
          transform-style: preserve-3d;
          transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .dare-card-3d.is-flipped { transform: rotateY(180deg); }

        .dare-card-face {
          position: absolute; width: 100%; height: 100%;
          backface-visibility: hidden; -webkit-backface-visibility: hidden;
          display: flex; flex-direction: column; align-items: center; justify-content: space-between;
          padding: 20px 18px; border-radius: 22px;
          background: rgba(10, 30, 28, 0.92);
          border: 1px solid rgba(13, 242, 201, 0.15);
          box-shadow: 0 8px 32px rgba(0,0,0,0.35);
        }
        .dare-front {
          background: linear-gradient(145deg, rgba(10, 35, 33, 0.95), rgba(4, 14, 14, 0.98));
          border-color: var(--primary);
          box-shadow: 0 0 24px rgba(13,242,201,0.12);
        }
        .dare-back { transform: rotateY(180deg); }

        .dare-front-badge {
          font-size: 11px; color: var(--text-muted); letter-spacing: 1px;
          background: rgba(255,255,255,0.04); padding: 3px 10px; border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.06);
        }
        .dare-front-center {
          display: flex; flex-direction: column; align-items: center; justify-content: center; flex: 1;
        }
        .dare-front-title {
          font-size: 22px; font-weight: 800; font-family: var(--font-display);
          color: var(--text-main); letter-spacing: 1.5px;
          text-shadow: 0 0 12px rgba(13,242,201,0.2);
        }
        .dare-tap-hint {
          font-size: 11px; color: var(--text-muted); font-style: italic; opacity: 0.7;
        }

        /* Back - Dual (Thật hoặc Thách) */
        .dare-back-dual {
          flex: 1; width: 100%; display: flex; flex-direction: column;
          justify-content: center; gap: 0; padding: 4px 0;
        }
        .dare-option {
          display: flex; flex-direction: column; align-items: center;
          text-align: center; padding: 10px 8px; border-radius: 14px;
          background: rgba(255,255,255,0.02); flex: 1; justify-content: center;
        }
        .dare-option-tag {
          font-size: 10px; font-weight: 800; letter-spacing: 1.5px;
          padding: 2px 10px; border-radius: 6px; margin-bottom: 6px;
        }
        .truth-tag { background: rgba(13,242,201,0.15); color: var(--primary); }
        .dare-tag { background: rgba(255,90,95,0.15); color: #ff5a5f; }
        .dare-option-text {
          font-size: 14px; font-weight: 600; line-height: 1.45;
          color: var(--text-main); margin: 0; word-break: break-word;
        }
        .dare-or-divider {
          display: flex; align-items: center; justify-content: center;
          padding: 4px 0; position: relative;
        }
        .dare-or-divider::before, .dare-or-divider::after {
          content: ''; flex: 1; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
        }
        .dare-or-divider span {
          font-size: 9px; font-weight: 700; color: var(--text-muted);
          letter-spacing: 2px; padding: 0 10px;
        }

        /* Back - Single column */
        .dare-back-single {
          flex: 1; display: flex; align-items: center; justify-content: center;
          width: 100%; padding: 10px;
        }
        .dare-single-text {
          font-size: 18px; font-weight: 600; text-align: center;
          color: var(--primary-light); line-height: 1.6; word-break: break-word; margin: 0;
        }

        .card-action-bar { display: flex; gap: 12px; width: 100%; max-width: 320px; }
        .next-card-btn { flex: 1; }
        .reset-deck-btn { display: flex; align-items: center; justify-content: center; gap: 6px; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border-color); color: var(--text-main); border-radius: var(--btn-radius); padding: 0 16px; cursor: pointer; font-size: 14px; }
        .reset-deck-btn:active { transform: scale(0.95); }

        /* Modal Overlay */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.75);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
          padding: 20px;
          backdrop-filter: blur(4px);
        }

        .modal-content {
          width: 100%;
          max-width: 400px;
          background: rgba(10, 28, 27, 0.95);
          border: 1px solid rgba(13, 242, 201, 0.25);
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .modal-header h3 {
          font-family: var(--font-display);
          font-size: 20px;
          font-weight: 700;
          color: var(--text-main);
          margin: 0;
        }

        .close-btn {
          background: none;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          transition: all 0.2s ease;
        }

        .close-btn:active {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-main);
        }

        .modal-body {
          display: flex;
          flex-direction: column;
          gap: 18px;
          text-align: left;
        }

        .instructions-section {
          background: rgba(13, 242, 201, 0.08);
          border: 1px solid rgba(13, 242, 201, 0.15);
          border-radius: 16px;
          padding: 16px;
          margin-bottom: 8px;
          box-shadow: inset 0 0 20px rgba(13, 242, 201, 0.05);
        }

        .section-title {
          font-size: 14px;
          font-weight: 700;
          color: var(--primary);
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
          letter-spacing: 0.2px;
        }

        .instructions-list {
          padding-left: 20px;
          font-size: 13px;
          color: var(--text-muted);
          line-height: 1.6;
          margin: 0;
        }

        .instructions-list li {
          margin-bottom: 6px;
          padding-left: 4px;
        }

        .instructions-list strong {
          color: var(--text-main);
          font-weight: 600;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .input-label {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-main);
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 14px;
          color: var(--text-muted);
        }

        .input-with-icon .glass-input {
          padding-left: 44px;
          width: 100%;
        }

        .error-banner {
          background: rgba(255, 90, 95, 0.15);
          border: 1px solid rgba(255, 90, 95, 0.25);
          color: var(--danger);
          border-radius: 10px;
          padding: 10px 12px;
          font-size: 13px;
          display: flex;
          align-items: flex-start;
          gap: 8px;
          line-height: 1.4;
        }

        .error-banner svg {
          flex-shrink: 0;
          margin-top: 1px;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 6px;
        }

        .modal-actions button {
          flex: 1;
        }
      `}} />
    </div>
  );
}

// --- GAME 2: UNIFIED WHEEL (VÒNG QUAY - GOES STRAIGHT IN, FULLY CUSTOMIZABLE) ---
function UnifiedWheelGame({ isMuted, showToast, showAlert, showConfirm }) {
  const [sectors, setSectors] = useState(DEFAULT_DRINKING_SECTORS);
  const [editMode, setEditMode] = useState(false);
  const [newSectorText, setNewSectorText] = useState("");
  const [isSpinning, setIsSpinning] = useState(false);
  const [resultText, setResultText] = useState("Nhấn QUAY để bắt đầu!");
  const wheelRef = useRef(null);
  const rotationRef = useRef(0);

  // Custom templates
  const [customTemplates, setCustomTemplates] = useState([]);
  const [showSaveTemplateInput, setShowSaveTemplateInput] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState("");

  useEffect(() => {
    const cached = localStorage.getItem('unified_wheel_sectors');
    if (cached) {
      try { setSectors(JSON.parse(cached)); } catch (e) { console.error(e); }
    }
    const cachedTpl = localStorage.getItem('custom_wheel_templates');
    if (cachedTpl) {
      try { setCustomTemplates(JSON.parse(cachedTpl)); } catch (e) { console.error(e); }
    }
  }, []);

  const saveSectors = (newSecs) => {
    setSectors(newSecs);
    localStorage.setItem('unified_wheel_sectors', JSON.stringify(newSecs));
  };

  const saveCustomTemplates = (tpls) => {
    setCustomTemplates(tpls);
    localStorage.setItem('custom_wheel_templates', JSON.stringify(tpls));
  };

  const addSector = () => {
    if (!newSectorText.trim()) return;
    if (sectors.length >= 12) {
      showToast("Hỗ trợ tối đa 12 phân vùng!", "error");
      return;
    }
    const updated = [...sectors, newSectorText.trim()];
    saveSectors(updated);
    setNewSectorText("");
    playSound('click', isMuted);
  };

  const removeSector = (index) => {
    if (sectors.length <= 2) {
      showToast("Cần tối thiểu 2 phân vùng để quay!", "error");
      return;
    }
    const updated = sectors.filter((_, i) => i !== index);
    saveSectors(updated);
    playSound('click', isMuted);
  };

  const applyTemplate = (tpl) => {
    saveSectors([...tpl.options]);
    setResultText(`Đã áp dụng mẫu "${tpl.name}"`);
    playSound('win', isMuted);
  };

  const saveCurrentAsTemplate = () => {
    if (!newTemplateName.trim()) return;
    if (sectors.length < 2) {
      showToast("Cần tối thiểu 2 phân vùng để lưu mẫu!", "error");
      return;
    }
    const newTpl = {
      id: `tpl_${Date.now()}`,
      name: newTemplateName.trim(),
      options: [...sectors]
    };
    const updated = [...customTemplates, newTpl];
    saveCustomTemplates(updated);
    setNewTemplateName("");
    setShowSaveTemplateInput(false);
    playSound('win', isMuted);
  };

  const deleteCustomTemplate = (tplId) => {
    const updated = customTemplates.filter(t => t.id !== tplId);
    saveCustomTemplates(updated);
    playSound('click', isMuted);
  };

  const resetToDefault = () => {
    showConfirm(
      "Khôi phục danh sách lựa chọn mặc định?",
      () => {
        saveSectors(DEFAULT_DRINKING_SECTORS);
        setResultText("Đã khôi phục mặc định.");
        showToast("Đã khôi phục mặc định", "success");
        playSound('win', isMuted);
      },
      "Khôi phục",
      "Hủy"
    );
  };

  const allTemplates = [...WHEEL_TEMPLATES, ...customTemplates];

  const colors = [
    "#0df2c9", "#9d4edd", "#ffb703", "#ff5a5f", 
    "#00b4d8", "#2ec4b6", "#80f9e3", "#ff758f",
    "#3a86c8", "#ff9f1c", "#e71d36", "#2ec4b6"
  ];

  const spinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setResultText("Đang xoay...");
    if (navigator.vibrate) navigator.vibrate(20);

    const numSectors = sectors.length;
    const sectorAngle = 360 / numSectors;
    
    // Random spin duration and speed
    const spinDuration = 4000 + Math.random() * 3000;
    const extraRotations = 7 + Math.floor(Math.random() * 5);
    const targetSector = Math.floor(Math.random() * numSectors);
    
    // Calculate the total rotation needed to land on targetSector at the TOP (270 deg)
    // The current rotation is rotationRef.current
    // We want (rotationRef.current + totalAdditionalRotation) % 360 to be the angle 
    // that brings targetSector to the top.
    // At 0 rotation, the pointer points to index: floor(270 / sectorAngle)
    // To point to targetSector, we need to rotate by:
    // (270 - (targetSector * sectorAngle + sectorAngle / 2) + 360) % 360
    
    const targetCenterAngle = (targetSector * sectorAngle + sectorAngle / 2);
    const angleToAlign = (270 - targetCenterAngle + 360) % 360;
    
    // Total angle to rotate = extra rotations + distance to target alignment
    const currentModulo = rotationRef.current % 360;
    let additionalRotation = (extraRotations * 360) + (angleToAlign - currentModulo);
    if (additionalRotation < extraRotations * 360) additionalRotation += 360;
    
    const startRotation = rotationRef.current;
    const endRotation = startRotation + additionalRotation;
    const startTime = performance.now();
    let lastSectorIndex = -1;

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / spinDuration, 1);
      
      // Easing function: easeOutQuart
      const easing = 1 - Math.pow(1 - progress, 4);
      const currentRotation = startRotation + additionalRotation * easing;
      rotationRef.current = currentRotation;

      if (wheelRef.current) {
        wheelRef.current.style.transform = `rotate(${currentRotation}deg)`;
      }

      // Calculate current sector for sound effect
      const normalizedDeg = (270 - (currentRotation % 360) + 360) % 360;
      const currentSector = Math.floor(normalizedDeg / sectorAngle) % numSectors;

      if (currentSector !== lastSectorIndex) {
        lastSectorIndex = currentSector;
        playSound('click', isMuted);
        if (navigator.vibrate) navigator.vibrate(5);
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        setResultText(sectors[targetSector]);
        playSound('win', isMuted);
        if (navigator.vibrate) navigator.vibrate([30, 50, 80]);
      }
    };

    requestAnimationFrame(animate);
  };

  return (
    <div className="wheel-custom-container">
      {/* Mode switcher tabs */}
      <div className="custom-game-modes-tab">
        <button className={`mode-tab-btn ${!editMode ? 'active' : ''}`} onClick={() => setEditMode(false)}>
          Chơi game
        </button>
        <button className={`mode-tab-btn ${editMode ? 'active' : ''}`} onClick={() => setEditMode(true)}>
          Cấu hình vòng quay
        </button>
      </div>

      {!editMode ? (
        <div className="wheel-gameplay-section">
          <div className="wheel-pointer-icon" />
          <div className="wheel-outer-ring">
            <div className="wheel-face" ref={wheelRef}>
              <svg viewBox="0 0 200 200" width="100%" height="100%">
                {sectors.map((s, index) => {
                  const angle = 360 / sectors.length;
                  const startAngle = index * angle;
                  const endAngle = (index + 1) * angle;
                  
                  const rad = Math.PI / 180;
                  const x1 = 100 + 100 * Math.cos(startAngle * rad);
                  const y1 = 100 + 100 * Math.sin(startAngle * rad);
                  const x2 = 100 + 100 * Math.cos(endAngle * rad);
                  const y2 = 100 + 100 * Math.sin(endAngle * rad);
                  
                  const pathData = `M100,100 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z`;
                  const textAngle = startAngle + angle / 2;
                  
                  const cleanText = s.length > 9 ? s.substring(0, 8) + ".." : s;
                  
                  return (
                    <g key={index}>
                      <path d={pathData} fill={colors[index % colors.length]} opacity="0.8" stroke="rgba(0,0,0,0.2)" strokeWidth="0.5" />
                      <text 
                        x="100" 
                        y="42" 
                        transform={`rotate(${textAngle + 90}, 100, 100)`}
                        textAnchor="middle" 
                        fill="white" 
                        fontSize="7" 
                        fontWeight="700"
                      >
                        {cleanText}
                      </text>
                    </g>
                  );
                })}
                <circle cx="100" cy="100" r="16" fill="rgba(10, 26, 25, 0.9)" stroke="var(--primary)" strokeWidth="2" />
              </svg>
            </div>
          </div>

          <div className="spin-button-row">
            <div className="wheel-result-banner glass-panel">
              <p className="wheel-result-desc">{resultText}</p>
            </div>
            
            <button className="wheel-spin-btn btn-primary" onClick={spinWheel} disabled={isSpinning}>
              <Compass className={isSpinning ? 'animate-spin' : ''} />
              <span>{isSpinning ? 'ĐANG QUAY...' : 'QUAY NGAY'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="wheel-editing-panel glass-panel">
          <div className="panel-title-row">
            <h4>Bộ mẫu vòng quay:</h4>
            <button className="reset-default-btn" onClick={resetToDefault}>
              <RotateCcw size={12} />
              <span>Mặc định</span>
            </button>
          </div>

          <div className="templates-chip-group">
            {allTemplates.map((tpl, i) => (
              <div key={tpl.id || i} className="template-chip-wrapper">
                <button className="template-chip-btn" onClick={() => applyTemplate(tpl)}>
                  {tpl.name}
                </button>
                {tpl.id && (
                  <button className="template-delete-x" onClick={() => deleteCustomTemplate(tpl.id)} title="Xóa mẫu">
                    <X size={10} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <hr className="config-divider" />

          <div className="panel-title-row">
            <h4>Tùy biến phân vùng: ({sectors.length}/12)</h4>
            {!showSaveTemplateInput ? (
              <button className="save-tpl-btn" onClick={() => setShowSaveTemplateInput(true)}>
                <Star size={12} />
                <span>Lưu mẫu</span>
              </button>
            ) : null}
          </div>

          {showSaveTemplateInput && (
            <div className="save-template-row">
              <input
                type="text"
                className="glass-input option-input-box"
                placeholder="Tên mẫu mới..."
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') saveCurrentAsTemplate(); }}
              />
              <button className="add-option-btn btn-primary" onClick={saveCurrentAsTemplate}>
                <Check size={18} />
              </button>
              <button className="cancel-save-btn" onClick={() => { setShowSaveTemplateInput(false); setNewTemplateName(""); }}>
                <X size={18} />
              </button>
            </div>
          )}
          
          <div className="add-option-row">
            <input 
              type="text" 
              className="glass-input option-input-box" 
              placeholder="Nhập tên lựa chọn..." 
              value={newSectorText}
              onChange={(e) => setNewSectorText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') addSector(); }}
            />
            <button className="add-option-btn btn-primary" onClick={addSector}>
              <Plus size={20} />
            </button>
          </div>

          <div className="options-lists-scrollable">
            {sectors.map((opt, index) => (
              <div key={index} className="option-list-item">
                <div className="item-color-bullet" style={{ background: colors[index % colors.length] }} />
                <span className="item-text-label">{opt}</span>
                <button className="remove-item-trigger" onClick={() => removeSector(index)} aria-label="Xóa">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .wheel-custom-container { display: flex; flex-direction: column; align-items: center; width: 100%; height: calc(100vh - 180px); overflow: hidden; }
        .custom-game-modes-tab { display: flex; width: 100%; background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-color); border-radius: 12px; padding: 3px; margin-bottom: 16px; }
        .mode-tab-btn { flex: 1; background: none; border: none; padding: 8px 0; font-size: 13px; font-weight: 700; color: var(--text-muted); cursor: pointer; border-radius: 9px; transition: all 0.2s; }
        .mode-tab-btn.active { background: var(--primary); color: var(--text-inverse); }
        .wheel-gameplay-section { display: flex; flex-direction: column; align-items: center; width: 100%; position: relative; }
        .wheel-pointer-icon { width: 0; height: 0; border-left: 14px solid transparent; border-right: 14px solid transparent; border-top: 22px solid var(--danger); position: absolute; top: -5px; left: 50%; transform: translateX(-50%); z-index: 10; filter: drop-shadow(0 0 5px rgba(255, 90, 95, 0.5)); }
        .wheel-outer-ring { width: 260px; height: 260px; border-radius: 50%; border: 6px solid rgba(255, 255, 255, 0.05); box-shadow: 0 0 20px rgba(0, 0, 0, 0.4), 0 0 20px var(--primary-glow); background: rgba(10, 26, 25, 0.5); overflow: hidden; margin-top: 10px; margin-bottom: 20px; display: flex; align-items: center; justify-content: center; }
        .wheel-face { width: 100%; height: 100%; transition: transform 0s ease-out; }
        .spin-button-row { width: 100%; max-width: 300px; display: flex; flex-direction: column; gap: 12px; }
        .wheel-result-banner { padding: 12px; border-radius: 12px; text-align: center; border-color: var(--primary-glow); background: rgba(13, 242, 201, 0.05); }
        .wheel-result-desc { font-size: 14px; font-weight: 700; font-family: var(--font-display); color: var(--primary-light); margin: 0; }
        .wheel-spin-btn { width: 100%; }
        .wheel-spin-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        
        .wheel-editing-panel { width: 100%; padding: 16px; background: rgba(12, 38, 36, 0.5); border-color: var(--border-color); text-align: left; flex: 1; display: flex; flex-direction: column; overflow: hidden; }
        .panel-title-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .panel-title-row h4 { font-size: 13px; font-family: var(--font-display); color: var(--text-muted); }
        .reset-default-btn { display: flex; align-items: center; gap: 4px; background: rgba(255, 90, 95, 0.15); border: 1px solid rgba(255, 90, 95, 0.3); border-radius: 8px; color: var(--danger); font-size: 11px; padding: 4px 8px; cursor: pointer; }
        .reset-default-btn:active { transform: scale(0.95); }
        
        .templates-chip-group { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
        .template-chip-wrapper { position: relative; display: inline-flex; }
        .template-chip-btn { background: rgba(13, 242, 201, 0.1); border: 1px solid var(--primary-glow); color: var(--primary-light); padding: 5px 10px; border-radius: 20px; font-size: 11px; cursor: pointer; font-weight: 600; transition: all 0.2s; }
        .template-chip-btn:active { background: var(--primary); color: var(--text-inverse); }
        .template-delete-x { position: absolute; top: -5px; right: -5px; width: 16px; height: 16px; border-radius: 50%; background: var(--danger); border: none; color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; font-size: 8px; }
        .template-delete-x:active { transform: scale(0.9); }
        
        .save-tpl-btn { display: flex; align-items: center; gap: 4px; background: rgba(13, 242, 201, 0.1); border: 1px solid rgba(13, 242, 201, 0.2); border-radius: 8px; color: var(--primary); font-size: 11px; padding: 4px 8px; cursor: pointer; font-weight: 600; }
        .save-tpl-btn:active { transform: scale(0.95); background: var(--primary); color: var(--text-inverse); }
        .save-template-row { display: flex; gap: 6px; margin-bottom: 10px; }
        .cancel-save-btn { width: 38px; height: 38px; padding: 0; display: flex; align-items: center; justify-content: center; background: rgba(255,90,95,0.1); border: 1px solid rgba(255,90,95,0.2); border-radius: var(--btn-radius); color: var(--danger); cursor: pointer; }
        .cancel-save-btn:active { transform: scale(0.95); }
        
        .config-divider { border: none; border-top: 1px solid var(--border-color); margin: 12px 0; }
        .wheel-editing-panel h4 { font-size: 13px; font-family: var(--font-display); color: var(--text-muted); margin-bottom: 8px; }
        .add-option-row { display: flex; gap: 8px; margin-bottom: 12px; }
        .option-input-box { flex: 1; padding: 8px 12px; font-size: 13px; }
        .add-option-btn { width: 38px; height: 38px; padding: 0; display: flex; align-items: center; justify-content: center; }
        .options-lists-scrollable { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding-right: 4px; }
        
        .option-list-item { display: flex; align-items: center; background: rgba(0, 0, 0, 0.15); border: 1px solid rgba(255, 255, 255, 0.03); padding: 8px 12px; border-radius: 10px; }
        .item-color-bullet { width: 10px; height: 10px; border-radius: 50%; margin-right: 10px; flex-shrink: 0; }
        .item-text-label { flex: 1; font-size: 13px; color: var(--text-main); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .remove-item-trigger { background: none; border: none; color: var(--danger); cursor: pointer; padding: 4px; border-radius: 5px; display: flex; align-items: center; justify-content: center; }
        .remove-item-trigger:active { background: rgba(255, 90, 95, 0.15); }
      `}} />
    </div>
  );
}

// --- GAME 3: DICE ROLLER (FULLY CUSTOMIZABLE RULES) ---
function DiceRollerGame({ isMuted, showToast, showAlert, showConfirm }) {
  const [diceCount, setDiceCount] = useState(1);
  const [diceValues, setDiceValues] = useState([1]);
  const [isRolling, setIsRolling] = useState(false);
  const [ruleAdvice, setRuleAdvice] = useState("Bấm LẮC để đổ!");
  
  // Custom Rules States
  const [rules, setRules] = useState(DEFAULT_DICE_RULES);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const cached = localStorage.getItem('custom_dice_rules');
    if (cached) {
      try { setRules(JSON.parse(cached)); } catch (e) { console.error(e); }
    }
  }, []);

  const saveRules = (newRules) => {
    setRules(newRules);
    localStorage.setItem('custom_dice_rules', JSON.stringify(newRules));
  };

  const handleRuleChange = (key, val) => {
    const updated = { ...rules, [key]: val };
    saveRules(updated);
  };

  const resetRules = () => {
    showConfirm(
      "Khôi phục luật chơi mặc định của xúc sắc?",
      () => {
        saveRules(DEFAULT_DICE_RULES);
        showToast("Đã khôi phục luật mặc định", "success");
        playSound('win', isMuted);
      },
      "Khôi phục",
      "Hủy"
    );
  };

  const rollDice = () => {
    if (isRolling) return;
    setIsRolling(true);
    setRuleAdvice("Đang lắc...");
    
    let rollSteps = 8;
    const interval = setInterval(() => {
      const tempValues = Array.from({ length: diceCount }, () => Math.floor(Math.random() * 6) + 1);
      setDiceValues(tempValues);
      playSound('dice', isMuted);
      if (navigator.vibrate) navigator.vibrate(10);
      
      rollSteps--;
      if (rollSteps <= 0) {
        clearInterval(interval);
        
        const finalValues = Array.from({ length: diceCount }, () => Math.floor(Math.random() * 6) + 1);
        setDiceValues(finalValues);
        setIsRolling(false);
        playSound('win', isMuted);
        
        const sum = finalValues.reduce((a, b) => a + b, 0);
        let advice = `Tổng điểm: ${sum}. `;
        
        if (diceCount === 1) {
          const key = `die${sum}`;
          advice += rules[key] || "Không có luật cho mặt này.";
        } else {
          const allSame = finalValues.every(val => val === finalValues[0]);
          if (allSame) {
            advice += rules.match || "Trùng mặt: Cả bàn cùng uống.";
          } else if (sum % 2 === 0) {
            advice += rules.even || "Chẵn: Bên trái uống.";
          } else {
            advice += rules.odd || "Lẻ: Bên phải uống.";
          }
        }
        setRuleAdvice(advice);
        if (navigator.vibrate) navigator.vibrate([30, 60]);
      }
    }, 100);
  };

  const renderDiceDots = (value) => {
    const dotsPositions = {
      1: [[50, 50]],
      2: [[25, 25], [75, 75]],
      3: [[25, 25], [50, 50], [75, 75]],
      4: [[25, 25], [25, 75], [75, 25], [75, 75]],
      5: [[25, 25], [25, 75], [50, 50], [75, 25], [75, 75]],
      6: [[25, 25], [25, 50], [25, 75], [75, 25], [75, 50], [75, 75]]
    };

    return dotsPositions[value].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r="6.5" fill="var(--text-inverse)" />
    ));
  };

  return (
    <div className="dice-roller-game-container">
      <div className="custom-game-modes-tab">
        <button className={`mode-tab-btn ${!editMode ? 'active' : ''}`} onClick={() => setEditMode(false)}>
          Chơi game
        </button>
        <button className={`mode-tab-btn ${editMode ? 'active' : ''}`} onClick={() => setEditMode(true)}>
          Chỉnh sửa luật
        </button>
      </div>

      {!editMode ? (
        <div className="dice-gameplay-view">
          <div className="dice-selector-row">
            <span>Số viên xúc sắc:</span>
            <div className="dice-count-btns">
              {[1, 2, 3].map((num) => (
                <button 
                  key={num} 
                  className={`dice-count-btn ${diceCount === num ? 'active' : ''}`}
                  onClick={() => {
                    setDiceCount(num);
                    setDiceValues(Array(num).fill(1));
                    setRuleAdvice("Bấm LẮC để đổ!");
                    playSound('click', isMuted);
                  }}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          <div className={`dice-shake-plate glass-panel ${isRolling ? 'shaking' : ''}`}>
            <div className="dice-elements-container">
              {diceValues.map((val, idx) => (
                <div key={idx} className="dice-cube-visual">
                  <svg viewBox="0 0 100 100" width="100%" height="100%">
                    <rect x="5" y="5" width="90" height="90" rx="18" fill="var(--primary)" stroke="var(--primary-light)" strokeWidth="3" />
                    {renderDiceDots(val)}
                  </svg>
                </div>
              ))}
            </div>
          </div>

          <div className="dice-result-banner glass-panel">
            <p>{ruleAdvice}</p>
          </div>

          <button className="roll-dice-btn btn-primary" onClick={rollDice} disabled={isRolling}>
            <Dices />
            <span>{isRolling ? 'ĐANG LẮC...' : 'LẮC NGAY'}</span>
          </button>
        </div>
      ) : (
        <div className="dice-editing-panel glass-panel">
          <div className="panel-title-row">
            <h4>Cấu hình luật xúc sắc:</h4>
            <button className="reset-default-btn" onClick={resetRules}>
              <RotateCcw size={12} />
              <span>Mặc định</span>
            </button>
          </div>

          <div className="editing-inputs-list">
            <h5 className="sub-title-divide">Luật 1 xúc sắc (mặt 1-6):</h5>
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <div key={num} className="edit-input-item">
                <span className="input-index-label">Mặt {num}</span>
                <input 
                  type="text" 
                  className="glass-input edit-text-input" 
                  value={rules[`die${num}`]}
                  onChange={(e) => handleRuleChange(`die${num}`, e.target.value)}
                  placeholder={`Luật cho mặt ${num}`}
                />
              </div>
            ))}

            <h5 className="sub-title-divide">Luật 2 & 3 xúc sắc (Tổng điểm):</h5>
            <div className="edit-input-item">
              <span className="input-index-label" style={{ width: '60px' }}>Điểm Chẵn</span>
              <input 
                type="text" 
                className="glass-input edit-text-input" 
                value={rules.even}
                onChange={(e) => handleRuleChange('even', e.target.value)}
                placeholder="Luật cho tổng điểm chẵn"
              />
            </div>
            <div className="edit-input-item">
              <span className="input-index-label" style={{ width: '60px' }}>Điểm Lẻ</span>
              <input 
                type="text" 
                className="glass-input edit-text-input" 
                value={rules.odd}
                onChange={(e) => handleRuleChange('odd', e.target.value)}
                placeholder="Luật cho tổng điểm lẻ"
              />
            </div>
            <div className="edit-input-item">
              <span className="input-index-label" style={{ width: '60px' }}>Trùng Mặt</span>
              <input 
                type="text" 
                className="glass-input edit-text-input" 
                value={rules.match}
                onChange={(e) => handleRuleChange('match', e.target.value)}
                placeholder="Luật khi các viên bão trùng điểm"
              />
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .dice-roller-game-container { display: flex; flex-direction: column; align-items: center; width: 100%; gap: 16px; }
        .dice-gameplay-view { display: flex; flex-direction: column; align-items: center; width: 100%; gap: 16px; }
        .dice-selector-row { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 4px; font-size: 14px; }
        .dice-count-btns { display: flex; gap: 8px; }
        .dice-count-btn { width: 36px; height: 36px; border-radius: 8px; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border-color); color: var(--text-main); cursor: pointer; font-weight: 700; transition: all 0.2s; }
        .dice-count-btn.active { background: var(--primary); color: var(--text-inverse); border-color: var(--primary); box-shadow: 0 0 8px var(--primary-glow); }
        .dice-shake-plate { width: 100%; height: 180px; display: flex; align-items: center; justify-content: center; background: rgba(10, 26, 25, 0.4); border-color: var(--border-color); }
        .dice-elements-container { display: flex; gap: 20px; justify-content: center; align-items: center; }
        .dice-cube-visual { width: 60px; height: 60px; filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3)); }
        
        @keyframes diceShake {
          0% { transform: translate(2px, 1px) rotate(0deg); }
          10% { transform: translate(-1px, -2px) rotate(-1deg); }
          20% { transform: translate(-3px, 0px) rotate(1deg); }
          30% { transform: translate(0px, 2px) rotate(0deg); }
          40% { transform: translate(1px, -1px) rotate(1deg); }
          50% { transform: translate(-1px, 2px) rotate(-1deg); }
          60% { transform: translate(-3px, 1px) rotate(0deg); }
          70% { transform: translate(2px, 1px) rotate(-1deg); }
          80% { transform: translate(-1px, -1px) rotate(1deg); }
          90% { transform: translate(2px, 2px) rotate(0deg); }
          100% { transform: translate(1px, -2px) rotate(-1deg); }
        }
        .dice-shake-plate.shaking .dice-elements-container { animation: diceShake 0.4s infinite; }
        .dice-result-banner { width: 100%; padding: 14px; text-align: center; border-color: var(--primary-glow); background: rgba(13, 242, 201, 0.03); min-height: 48px; display: flex; align-items: center; justify-content: center; }
        .dice-result-banner p { margin: 0; font-size: 14px; font-weight: 600; color: var(--primary-light); }
        .roll-dice-btn { width: 100%; }
        
        .dice-editing-panel { width: 100%; padding: 16px; background: rgba(12, 38, 36, 0.5); border-color: var(--border-color); text-align: left; }
        .sub-title-divide { font-size: 12px; color: var(--primary); font-weight: 700; margin-top: 10px; margin-bottom: 6px; border-bottom: 1px solid rgba(13, 242, 201, 0.15); padding-bottom: 4px; }
        
        /* Tab buttons styling */
        .custom-game-modes-tab { display: flex; gap: 8px; width: 100%; background: rgba(0, 0, 0, 0.2); padding: 4px; border-radius: 12px; }
        .mode-tab-btn { flex: 1; padding: 10px 16px; background: transparent; border: none; border-radius: 10px; color: var(--text-muted); font-family: var(--font-sans); font-weight: 500; font-size: 14px; cursor: pointer; transition: all 0.25s ease; }
        .mode-tab-btn.active { background: var(--primary); color: var(--text-inverse); font-weight: 600; box-shadow: 0 2px 8px var(--primary-glow); }
        .mode-tab-btn:active { transform: scale(0.97); }
        
        /* Panel title row and reset button */
        .panel-title-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
        .panel-title-row h4 { font-size: 14px; font-family: var(--font-display); font-weight: 700; color: var(--text-main); margin: 0; }
        .reset-default-btn { display: flex; align-items: center; gap: 6px; padding: 6px 12px; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border-color); border-radius: 10px; color: var(--text-muted); font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.2s ease; }
        .reset-default-btn:active { transform: scale(0.95); background: var(--primary-glow); border-color: var(--primary); color: var(--primary); }
        
        /* Edit inputs list */
        .editing-inputs-list { display: flex; flex-direction: column; gap: 10px; }
        .edit-input-item { display: flex; align-items: center; gap: 10px; }
        .input-index-label { width: 50px; font-size: 12px; color: var(--text-muted); font-weight: 500; flex-shrink: 0; }
        .edit-text-input { flex: 1; padding: 10px 14px; font-size: 13px; }
      `}} />
    </div>
  );
}
