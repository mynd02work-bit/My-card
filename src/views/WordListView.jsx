import React, { useState } from 'react';
import { 
  Plus, Search, Sparkles, BookOpen, RefreshCw, 
  ArrowLeft, Edit2, Trash2, Layers, X, MoreVertical, ExternalLink, Link as LinkIcon,
  AlignLeft, Type, Globe
} from 'lucide-react';
import ImportModal from '../components/ImportModal';
import { storage } from '../services/storage';
import { fetchGoogleSheet } from '../services/sheetParser';
import { useNotification } from '../context/NotificationContext';

export default function WordListView({ 
  decks, 
  activeDeckId, 
  onSetActiveDeck, 
  onImport, 
  onUpdateDeck, 
  onDeleteDeck, 
  onClear 
}) {
  const { showConfirm, showToast } = useNotification();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showDeckDropdown, setShowDeckDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [editingDeckId, setEditingDeckId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editUrl, setEditUrl] = useState('');

  const activeDeck = decks.find(d => d.id === activeDeckId);
  const vocabulary = activeDeck ? activeDeck.words : [];

  // Filter vocabulary based on search query
  const filteredVocab = vocabulary.filter((word) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    
    return (
      word.hanzi.toLowerCase().includes(query) ||
      word.pinyin.toLowerCase().includes(query) ||
      word.hanviet.toLowerCase().includes(query) ||
      word.vietnamese.toLowerCase().includes(query) ||
      word.english.toLowerCase().includes(query)
    );
  });

  const handleReSync = async (deck) => {
    if (!deck.url || isSyncing) return;

    setIsSyncing(true);
    setSyncError('');
    if (navigator.vibrate) navigator.vibrate(25);

    try {
      const words = await fetchGoogleSheet(deck.url);
      onImport(words, false, null, deck.id); // Cập nhật đúng bộ theo ID
      if (navigator.vibrate) navigator.vibrate([30, 30]);
    } catch (err) {
      console.error(err);
      setSyncError(err.message || 'Lỗi kết nối hoặc quyền truy cập Sheet.');
    } finally {
      setIsSyncing(false);
    }
  };

  const startEditDeck = (deck) => {
    setEditingDeckId(deck.id);
    setEditName(deck.name);
    setEditDesc(deck.description || '');
    setEditUrl(deck.url || '');
  };

  const saveEditDeck = () => {
    if (!editName.trim()) return;
    onUpdateDeck(editingDeckId, { 
      name: editName.trim(), 
      description: editDesc.trim(),
      url: editUrl.trim()
    });
    setEditingDeckId(null);
  };

  const handleDeleteDeck = (deckId, name) => {
    showConfirm(
      `Bạn có chắc chắn muốn xóa bộ từ vựng "${name}"?`,
      () => {
        onDeleteDeck(deckId);
        showToast(`Đã xóa bộ "${name}"`, 'success');
      },
      'Xóa ngay',
      'Hủy'
    );
  };

  if (decks.length === 0) {
    return (
      <div className="view-container animate-slideUp">
        <div className="view-header-row">
          <div className="view-header">
            <h2 className="view-title">
              <Layers className="header-icon" size={26} /> Bộ Từ Vựng
            </h2>
            <p className="view-subtitle">Tổng cộng {decks.length} bộ</p>
          </div>
          <button 
            className="btn-primary add-word-btn"
            onClick={() => setIsModalOpen(true)}
          >
            <Plus size={18} /> Thêm bộ
          </button>
        </div>

        <div className="empty-state-container glass-panel animate-scaleUp">
          <div className="empty-illustration">
            <div className="sparkle-decoration s1"><Sparkles size={16} /></div>
            <div className="sparkle-decoration s2"><Sparkles size={12} /></div>
            <div className="empty-icon-ring">
              <Layers size={48} className="empty-icon-main animate-float" />
            </div>
          </div>
          <div className="empty-text-content">
            <h3>Chưa có bộ từ vựng nào</h3>
            <p>Hãy dán liên kết Google Sheet của bạn để bắt đầu tạo bộ từ vựng đầu tiên và bắt đầu học tập.</p>
            <button 
              className="btn-primary empty-state-btn"
              onClick={() => setIsModalOpen(true)}
            >
              <Plus size={18} /> Thêm bộ ngay
            </button>
          </div>
        </div>

        <ImportModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onImport={onImport}
          hideAppend={true}
        />
        {renderStyles()}
      </div>
    );
  }

  // Word List View for Active Deck
  return (
    <div className="view-container animate-slideUp">
      <div className="view-header-row active-deck-mode">
        <div className="view-header-main">
          <div className="premium-control-bar">
            <div className="deck-selector-wrapper">
              <BookOpen size={20} className="deck-icon-hint" />
              
              <div className="custom-dropdown-container">
                <button 
                  className="deck-select-trigger"
                  onClick={() => setShowDeckDropdown(!showDeckDropdown)}
                >
                  <span className="current-deck-name">{activeDeck.name}</span>
                  <div className="dropdown-arrow-v2" />
                </button>

                {showDeckDropdown && (
                  <>
                    <div className="menu-backdrop-transparent" onClick={() => setShowDeckDropdown(false)} />
                    <div className="custom-dropdown-list glass-panel animate-scaleUp">
                      {decks.map(d => (
                        <button 
                          key={d.id} 
                          className={`dropdown-option ${d.id === activeDeckId ? 'active' : ''}`}
                          onClick={() => {
                            onSetActiveDeck(d.id);
                            setShowDeckDropdown(false);
                          }}
                        >
                          <BookOpen size={16} className="option-icon" />
                          <div className="option-text">
                            <span className="option-name">{d.name}</span>
                            <span className="option-count">{d.words.length} từ</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="deck-word-count-badge">
                {vocabulary.length} từ
              </div>
            </div>
            
            <div className="quick-action-group">
              {activeDeck.url && (
                <a 
                  href={activeDeck.url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="premium-icon-btn" 
                  title="Mở Google Sheet"
                >
                  <ExternalLink size={18} />
                </a>
              )}
              
              <div className="more-menu-container">
                <button 
                  className="premium-icon-btn" 
                  onClick={() => setShowMoreMenu(!showMoreMenu)}
                  title="Thêm tác vụ"
                >
                  <MoreVertical size={18} />
                </button>
                
                {showMoreMenu && (
                  <>
                    <div className="menu-backdrop" onClick={() => setShowMoreMenu(false)} />
                    <div className="dropdown-menu glass-panel animate-scaleUp">
                      <button className="menu-item" onClick={() => {
                        handleReSync(activeDeck);
                        setShowMoreMenu(false);
                      }}>
                        <RefreshCw size={16} className={isSyncing ? 'spinner' : ''} />
                        <span>Làm mới dữ liệu</span>
                      </button>
                      <button className="menu-item" onClick={() => {
                        startEditDeck(activeDeck);
                        setShowMoreMenu(false);
                      }}>
                        <Edit2 size={16} />
                        <span>Sửa thông tin</span>
                      </button>
                      <div className="menu-divider" />
                      <button className="menu-item delete" onClick={() => {
                        handleDeleteDeck(activeDeck.id, activeDeck.name);
                        setShowMoreMenu(false);
                      }}>
                        <Trash2 size={16} />
                        <span>Xóa bộ này</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
          
          {syncError && (
            <p className="view-subtitle text-danger animate-slideDown">
              Lỗi: {syncError}
            </p>
          )}
          {isSyncing && (
            <p className="view-subtitle animate-pulse">
              Đang đồng bộ dữ liệu...
            </p>
          )}
        </div>
        
        <button 
          className="btn-primary add-deck-premium-btn"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus size={20} />
          <span>Thêm bộ</span>
        </button>
      </div>

      <div className="search-container">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          className="glass-input search-input"
          placeholder="Tìm kiếm từ vựng, Pinyin, nghĩa..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button className="clear-search-btn" onClick={() => setSearchQuery('')}>&times;</button>
        )}
      </div>

      <div className="word-cards-list">
        {filteredVocab.length === 0 ? (
          <div className="no-results">
            {vocabulary.length === 0 ? 'Bộ này chưa có từ vựng nào.' : `Không tìm thấy từ vựng nào khớp với "${searchQuery}"`}
          </div>
        ) : (
          filteredVocab.map((word, index) => (
            <div key={word.id} className="word-card-item glass-panel">
              <div className="word-card-left">
                <span className="item-index">{index + 1}</span>
                <span className="item-hanzi">{word.hanzi}</span>
                <div className="item-pinyin-group">
                  <span className="item-pinyin">{word.pinyin}</span>
                  {word.hanviet && <span className="item-hanviet">({word.hanviet})</span>}
                </div>
              </div>
              <div className="word-card-right">
                {word.type && <span className="item-type-badge">{word.type}</span>}
                <span className="item-meaning">{word.vietnamese}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit Modal */}
      {editingDeckId && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel animate-scaleUp premium-modal">
            <div className="modal-header">
              <div className="modal-header-with-icon">
                <div className="modal-icon-bg">
                  <Edit2 size={20} className="primary-icon" />
                </div>
                <h3>Sửa bộ từ vựng</h3>
              </div>
              <button className="close-btn" onClick={() => setEditingDeckId(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="input-group">
                <label className="input-label">Tên bộ từ vựng</label>
                <div className="input-with-icon">
                  <Type size={18} className="input-icon" />
                  <input 
                    className="glass-input"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Ví dụ: HSK 1, Từ vựng chuyên ngành..."
                  />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Mô tả (tùy chọn)</label>
                <div className="input-with-icon">
                  <AlignLeft size={18} className="input-icon" />
                  <input 
                    className="glass-input"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder="Mô tả ngắn gọn về bộ này"
                  />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Link Google Sheet (.csv)</label>
                <div className="input-with-icon">
                  <Globe size={18} className="input-icon" />
                  <input 
                    className="glass-input"
                    value={editUrl}
                    onChange={(e) => setEditUrl(e.target.value)}
                    placeholder="Dán link xuất bản .csv tại đây"
                  />
                </div>
              </div>
              <div className="modal-actions-premium">
                <button className="btn-secondary-premium" onClick={() => setEditingDeckId(null)}>Hủy</button>
                <button className="btn-primary-premium" onClick={saveEditDeck}>Lưu thay đổi</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ImportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onImport={onImport}
        hideAppend={true}
      />
      {renderStyles()}
    </div>
  );
}

function renderStyles() {
  return (
    <style dangerouslySetInnerHTML={{ __html: `
      .view-header-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 6px;
        gap: 16px;
        position: relative;
        z-index: 100;
      }

      .view-header-row.active-deck-mode {
        align-items: flex-start;
      }

      .view-header-main {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .premium-control-bar {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
      }

      .deck-selector-wrapper {
        position: relative;
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        background: rgba(13, 242, 201, 0.05);
        border: 1px solid rgba(13, 242, 201, 0.15);
        border-radius: 16px;
        padding: 4px 8px;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      }

      .deck-selector-wrapper:hover {
        background: rgba(13, 242, 201, 0.08);
        border-color: var(--primary);
        box-shadow: 0 4px 20px rgba(13, 242, 201, 0.15);
        transform: translateY(-1px);
      }

      .deck-icon-hint {
        color: var(--primary);
        margin-left: 8px;
        opacity: 0.8;
      }

      .custom-dropdown-container {
        position: relative;
        flex: 1;
        min-width: 0;
      }

      .deck-select-trigger {
        width: 100%;
        background: transparent;
        border: none;
        color: var(--text-main);
        font-size: 18px;
        font-weight: 800;
        padding: 10px 12px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        outline: none;
        font-family: var(--font-display);
        letter-spacing: -0.02em;
        text-align: left;
      }

      .current-deck-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .dropdown-arrow-v2 {
        width: 0;
        height: 0;
        border-left: 5px solid transparent;
        border-right: 5px solid transparent;
        border-top: 5px solid var(--primary);
        margin-left: 8px;
        flex-shrink: 0;
      }

      .custom-dropdown-list {
        position: absolute;
        top: calc(100% + 12px);
        left: 0;
        width: 100%;
        min-width: 240px;
        background: rgba(10, 26, 25, 0.98);
        backdrop-filter: blur(25px);
        -webkit-backdrop-filter: blur(25px);
        border: 1px solid rgba(13, 242, 201, 0.3);
        border-radius: 18px;
        padding: 8px;
        z-index: 10000;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
        max-height: 350px;
        overflow-y: auto;
      }

      [data-theme="light"] .custom-dropdown-list {
        background: rgba(255, 255, 255, 0.98);
        border-color: rgba(0, 0, 0, 0.08);
      }

      .dropdown-option {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        background: none;
        border: none;
        color: var(--text-main);
        border-radius: 12px;
        cursor: pointer;
        transition: all 0.2s ease;
        text-align: left;
      }

      .dropdown-option:hover {
        background: rgba(13, 242, 201, 0.1);
      }

      .dropdown-option.active {
        background: rgba(13, 242, 201, 0.15);
        border: 1px solid rgba(13, 242, 201, 0.2);
      }

      .option-icon {
        color: var(--primary);
        opacity: 0.7;
      }

      .option-text {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .option-name {
        font-size: 14.5px;
        font-weight: 700;
      }

      .option-count {
        font-size: 11px;
        color: var(--text-muted);
      }

      .menu-backdrop-transparent {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 9999;
        background: transparent;
      }

      .deck-word-count-badge {
        font-size: 11px;
        font-weight: 700;
        color: var(--text-main);
        background: rgba(255, 255, 255, 0.08);
        padding: 4px 10px;
        border-radius: 20px;
        white-space: nowrap;
        margin-right: 4px;
        border: 1px solid rgba(255, 255, 255, 0.05);
      }

      .quick-action-group {
        display: flex;
        gap: 6px;
      }

      .more-menu-container {
        position: relative;
        z-index: 1001;
      }

      .premium-icon-btn {
        width: 44px;
        height: 44px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.08);
        color: var(--text-muted);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.25s ease;
        text-decoration: none;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
      }

      .premium-icon-btn:hover {
        background: var(--primary-glow);
        border-color: var(--primary);
        color: var(--primary);
        transform: translateY(-2px);
      }

      .premium-icon-btn:active {
        transform: scale(0.95);
      }

      .add-deck-premium-btn {
        height: 54px;
        padding: 0 20px;
        font-size: 14px;
        font-weight: 700;
        border-radius: 16px;
        display: flex;
        align-items: center;
        gap: 10px;
        white-space: nowrap;
        background: var(--primary);
        color: var(--text-inverse);
        border: none;
        box-shadow: 0 6px 20px var(--primary-glow);
        transition: all 0.3s ease;
      }

      .add-deck-premium-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px var(--primary-glow);
        filter: brightness(1.1);
      }

      .add-deck-premium-btn:active {
        transform: translateY(0);
      }

      .view-subtitle {
        font-size: 13px;
        color: var(--text-muted);
        margin: 0;
        padding-left: 4px;
      }

      .view-subtitle.animate-pulse {
        color: var(--primary);
        font-weight: 600;
        opacity: 0.8;
      }

      .dropdown-menu {
        position: absolute;
        top: calc(100% + 12px);
        right: 0;
        min-width: 200px;
        background: rgba(10, 26, 25, 0.95);
        backdrop-filter: blur(25px);
        -webkit-backdrop-filter: blur(25px);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 18px;
        padding: 8px;
        z-index: 10000;
        box-shadow: 0 15px 40px rgba(0, 0, 0, 0.5);
      }

      [data-theme="light"] .dropdown-menu {
        background: rgba(255, 255, 255, 0.98);
        border-color: rgba(0, 0, 0, 0.08);
        box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
      }

      .menu-item {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        background: none;
        border: none;
        color: var(--text-main);
        font-size: 14px;
        font-weight: 600;
        border-radius: 12px;
        cursor: pointer;
        transition: all 0.2s ease;
        text-align: left;
      }

      .menu-item:hover {
        background: rgba(13, 242, 201, 0.1);
        color: var(--primary);
      }

      [data-theme="light"] .menu-item:hover {
        background: rgba(7, 138, 115, 0.06);
      }

      .menu-item.delete {
        color: #ff5a5f;
      }

      .menu-item.delete:hover {
        background: rgba(255, 90, 95, 0.1);
        color: #ff5a5f;
      }

      .menu-divider {
        height: 1px;
        background: rgba(255, 255, 255, 0.06);
        margin: 6px 8px;
      }

      [data-theme="light"] .menu-divider {
        background: rgba(0, 0, 0, 0.05);
      }

      .menu-backdrop {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 9999;
        background: rgba(0, 0, 0, 0.01);
      }

      .view-title {
        font-family: var(--font-display);
        font-size: 24px;
        font-weight: 800;
        color: var(--text-main);
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0;
      }

      .header-icon {
        color: var(--primary);
      }

      /* Empty State */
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

      .empty-text-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100%;
      }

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
        margin-bottom: 24px;
      }

      .empty-state-btn {
        width: fit-content;
        min-width: 160px;
      }

      /* Search & List */
      .search-container { 
        position: relative; 
        display: flex; 
        align-items: center; 
        margin-bottom: 12px; 
        margin-top: 0;
      }
      .search-icon { position: absolute; left: 14px; color: var(--text-muted); }
      .search-input { padding-left: 42px; padding-right: 36px; height: 48px; font-size: 14px; border-radius: 12px; }
      .clear-search-btn { position: absolute; right: 14px; background: none; border: none; color: var(--text-muted); font-size: 20px; cursor: pointer; }

      .word-cards-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
        overflow-y: auto;
        overflow-x: hidden;
        flex: 1;
        min-height: 0;
        padding: 12px;
        background: rgba(0, 0, 0, 0.15);
        border-radius: 20px;
        border: 1px solid rgba(255, 255, 255, 0.03);
        box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.2);
        margin-bottom: 6px;
      }

      [data-theme="light"] .word-cards-list {
        background: rgba(0, 0, 0, 0.02);
        border-color: rgba(0, 0, 0, 0.05);
      }

      .word-card-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        border-radius: 16px;
        background: var(--bg-card);
        border: 1px solid rgba(13, 242, 201, 0.08);
        transition: transform 0.2s ease;
      }

      .word-card-item:active {
        transform: scale(0.98);
      }

      .word-card-left { display: flex; align-items: center; gap: 12px; }
      .item-index { font-size: 10px; font-weight: 700; color: var(--text-muted); background: rgba(255, 255, 255, 0.05); width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
      .item-hanzi { font-family: var(--font-chinese); font-size: 22px; font-weight: 700; color: var(--text-main); }
      .item-pinyin-group { display: flex; flex-direction: column; }
      .item-pinyin { font-size: 12px; font-weight: 600; color: var(--text-muted); }
      .item-hanviet { font-size: 10px; font-weight: 600; color: var(--primary); text-transform: capitalize; }
      
      .word-card-right { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; max-width: 50%; }
      .item-type-badge { font-size: 8px; font-weight: 700; background: rgba(13, 242, 201, 0.1); border: 1px solid rgba(13, 242, 201, 0.15); color: var(--primary); padding: 1px 5px; border-radius: 5px; }
      .item-meaning { font-size: 12px; font-weight: 500; color: var(--text-main); text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; width: 100%; }

      /* Premium Modal Styles */
      .premium-modal {
        max-width: 420px;
        padding: 24px;
        background: rgba(10, 28, 27, 0.98);
        border-color: rgba(13, 242, 201, 0.3);
      }

      [data-theme="light"] .premium-modal {
        background: rgba(255, 255, 255, 0.98);
        border-color: rgba(7, 138, 115, 0.2);
      }

      .modal-header-with-icon {
        display: flex;
        align-items: center;
        gap: 14px;
      }

      .modal-icon-bg {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        background: rgba(13, 242, 201, 0.1);
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1px solid rgba(13, 242, 201, 0.2);
      }

      .primary-icon {
        color: var(--primary);
      }

      .modal-body {
        display: flex;
        flex-direction: column;
        gap: 20px;
        margin-top: 8px;
      }

      .input-group {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .input-label {
        font-size: 13px;
        font-weight: 700;
        color: var(--text-main);
        padding-left: 2px;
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
        opacity: 0.7;
      }

      .input-with-icon .glass-input {
        padding-left: 44px;
        font-size: 14.5px;
        height: 52px;
        background: rgba(0, 0, 0, 0.2);
      }

      [data-theme="light"] .input-with-icon .glass-input {
        background: rgba(0, 0, 0, 0.03);
      }

      .modal-actions-premium {
        display: flex;
        gap: 12px;
        margin-top: 12px;
      }

      .btn-secondary-premium, .btn-primary-premium {
        flex: 1;
        height: 50px;
        border-radius: 14px;
        font-size: 15px;
        font-weight: 700;
        font-family: var(--font-display);
        cursor: pointer;
        transition: all 0.25s ease;
      }

      .btn-secondary-premium {
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--border-color);
        color: var(--text-muted);
      }

      .btn-primary-premium {
        background: var(--primary);
        color: var(--text-inverse);
        border: none;
        box-shadow: 0 4px 15px var(--primary-glow);
      }

      .btn-secondary-premium:hover {
        background: rgba(255, 255, 255, 0.08);
        color: var(--text-main);
      }

      .btn-primary-premium:hover {
        filter: brightness(1.1);
        transform: translateY(-1px);
        box-shadow: 0 6px 20px var(--primary-glow);
      }

      .btn-primary-premium:active {
        transform: translateY(0);
      }

      .spinner { animation: spin 1s linear infinite; }
      @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      .text-danger { color: var(--danger) !important; }
    `}} />
  );
}
