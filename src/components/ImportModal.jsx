import React, { useState } from 'react';
import { X, Link, RefreshCw, AlertCircle, HelpCircle } from 'lucide-react';
import { fetchGoogleSheet } from '../services/sheetParser';
import { storage } from '../services/storage';

export default function ImportModal({ isOpen, onClose, onImport, hideAppend = false }) {
  const [sheetUrl, setSheetUrl] = useState('');
  const [deckName, setDeckName] = useState('');
  const [deckDescription, setDeckDescription] = useState('');
  const [isAppending, setIsAppending] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleClose = () => {
    setSheetUrl('');
    setDeckName('');
    setDeckDescription('');
    setError('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!sheetUrl.trim()) {
      setError('Vui lòng nhập link Google Sheet.');
      return;
    }

    const effectiveIsAppending = hideAppend ? false : isAppending;

    if (!effectiveIsAppending && !deckName.trim()) {
      setError('Vui lòng nhập tên bộ từ vựng mới.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const words = await fetchGoogleSheet(sheetUrl);
      
      const deckInfo = effectiveIsAppending ? null : {
        name: deckName.trim(),
        description: deckDescription.trim(),
        url: sheetUrl.trim(),
        color: ['#0df2c9', '#ffb703', '#ff5a5f', '#2ec4b6', '#9d4edd'][Math.floor(Math.random() * 5)]
      };

      onImport(words, effectiveIsAppending, deckInfo);
      storage.saveSettings({ lastSyncedUrl: sheetUrl.trim() });
      
      // Reset fields
      setDeckName('');
      setDeckDescription('');
      onClose();
    } catch (err) {
      setError(err.message || 'Không thể đồng bộ dữ liệu. Hãy kiểm tra lại link hoặc quyền truy cập của sheet.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel animate-scaleUp">
        <div className="modal-header">
          <h3>Nhập từ Google Sheet</h3>
          <button className="close-btn" onClick={handleClose} aria-label="Đóng">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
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

          {/* Deck Info (Only if not appending) */}
          {!isAppending && (
            <>
              <div className="input-group">
                <label htmlFor="deck-name-input" className="input-label">Tên bộ từ vựng</label>
                <input
                  id="deck-name-input"
                  type="text"
                  className="glass-input"
                  placeholder="Ví dụ: HSK 1, Từ vựng chuyên ngành..."
                  value={deckName}
                  onChange={(e) => setDeckName(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <div className="input-group">
                <label htmlFor="deck-desc-input" className="input-label">Mô tả (tùy chọn)</label>
                <input
                  id="deck-desc-input"
                  type="text"
                  className="glass-input"
                  placeholder="Mô tả ngắn gọn về bộ này"
                  value={deckDescription}
                  onChange={(e) => setDeckDescription(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </>
          )}

          {/* URL Input field */}
          <div className="input-group">
            <label htmlFor="sheet-url-input" className="input-label">Liên kết Google Sheet</label>
            <div className="input-with-icon">
              <Link size={18} className="input-icon" />
              <input
                id="sheet-url-input"
                type="text"
                className="glass-input"
                placeholder="https://docs.google.com/spreadsheets/d/..."
                value={sheetUrl}
                onChange={(e) => {
                  setSheetUrl(e.target.value);
                  setError('');
                }}
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Mode selections */}
          {!hideAppend && (
            <div className="mode-selection">
              <label className="checkbox-container">
                <input
                  type="checkbox"
                  checked={isAppending}
                  onChange={(e) => setIsAppending(e.target.checked)}
                  disabled={isLoading}
                />
                <span className="checkmark"></span>
                <span className="checkbox-text">Cộng dồn vào bộ đang chọn (Không tạo bộ mới)</span>
              </label>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="error-banner">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Action buttons */}
          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={handleClose}
              disabled={isLoading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <RefreshCw className="spinner" size={18} /> Đang đồng bộ...
                </>
              ) : (
                'Đồng bộ dữ liệu'
              )}
            </button>
          </div>
        </form>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .modal-content {
          width: 100%;
          max-width: 400px;
          background: rgba(10, 28, 27, 0.95);
          border-color: rgba(13, 242, 201, 0.25);
          padding: 24px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
        }

        [data-theme="light"] .modal-content {
          background: rgba(255, 255, 255, 0.95);
          border-color: rgba(7, 138, 115, 0.25);
          box-shadow: 0 20px 40px rgba(7, 138, 115, 0.15);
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
        }

        .instructions-section {
          background: rgba(13, 242, 201, 0.08);
          border: 1px solid rgba(13, 242, 201, 0.15);
          border-radius: 16px;
          padding: 16px;
          margin-bottom: 8px;
          box-shadow: inset 0 0 20px rgba(13, 242, 201, 0.05);
        }

        [data-theme="light"] .instructions-section {
          background: rgba(7, 138, 115, 0.06);
          border-color: rgba(7, 138, 115, 0.15);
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
        }

        /* Checkbox Styling */
        .checkbox-container {
          display: flex;
          align-items: center;
          position: relative;
          padding-left: 30px;
          cursor: pointer;
          font-size: 13px;
          color: var(--text-muted);
          user-select: none;
        }

        .checkbox-container input {
          position: absolute;
          opacity: 0;
          cursor: pointer;
          height: 0;
          width: 0;
        }

        .checkmark {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          left: 0;
          height: 20px;
          width: 20px;
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid var(--border-color);
          border-radius: 6px;
          transition: all 0.2s ease;
        }

        [data-theme="light"] .checkmark {
          background: rgba(255, 255, 255, 0.6);
        }

        .checkbox-container:hover input ~ .checkmark {
          border-color: var(--primary);
        }

        .checkbox-container input:checked ~ .checkmark {
          background: var(--primary);
          border-color: var(--primary);
        }

        .checkmark:after {
          content: "";
          position: absolute;
          display: none;
        }

        .checkbox-container input:checked ~ .checkmark:after {
          display: block;
        }

        .checkbox-container .checkmark:after {
          left: 6px;
          top: 2px;
          width: 6px;
          height: 11px;
          border: solid var(--text-inverse);
          border-width: 0 2.5px 2.5px 0;
          transform: rotate(45deg);
        }

        .checkbox-text {
          line-height: 1.4;
        }

        /* Error banner */
        .error-banner {
          background: rgba(255, 90, 95, 0.1);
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

        /* Modal actions */
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 6px;
        }

        .modal-actions button {
          flex: 1;
        }

        /* Spinner rotation */
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .spinner {
          animation: spin 1s linear infinite;
        }

        .last-synced-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
          margin-top: 6px;
          font-size: 11px;
          padding: 8px 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px dashed rgba(13, 242, 201, 0.15);
          border-radius: 8px;
        }

        [data-theme="light"] .last-synced-info {
          background: rgba(0, 0, 0, 0.02);
          border-color: rgba(7, 138, 115, 0.15);
        }

        .info-label {
          color: var(--primary);
          font-weight: 700;
        }

        .info-url {
          color: var(--text-muted);
          word-break: break-all;
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
        }
      `}} />
    </div>
  );
}
