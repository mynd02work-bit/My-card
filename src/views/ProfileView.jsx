import React, { useState, useEffect } from 'react';
import { 
  LogIn, LogOut, RefreshCcw, Cloud, CloudOff, 
  CheckCircle, AlertCircle, User as UserIcon, Shield,
  Link2, Trash2, ExternalLink, BookOpen, Gamepad2, X
} from 'lucide-react';
import { auth } from '../services/firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  signInWithCredential
} from 'firebase/auth';
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { syncService } from '../services/syncService';
import { useNotification } from '../context/NotificationContext';

export default function ProfileView({ 
  decks = [], 
  dareDecks = [], 
  onDeleteDeck, 
  onDeleteDareDeck 
}) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [error, setError] = useState(null);
  const [isManageLinksOpen, setIsManageLinksOpen] = useState(false);

  const { showConfirm, showToast } = useNotification();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      if (Capacitor.isNativePlatform()) {
        const result = await FirebaseAuthentication.signInWithGoogle();
        const credential = GoogleAuthProvider.credential(result.credential?.idToken);
        await signInWithCredential(auth, credential);
      } else {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (Capacitor.isNativePlatform()) {
        await FirebaseAuthentication.signOut();
      }
      await signOut(auth);
      setUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleManualSync = async () => {
    if (!user || syncing) return;
    
    setSyncing(true);
    setError(null);
    try {
      // 1. Upload current local data
      await syncService.uploadData(user.uid);
      
      // 2. Download any updates from cloud (in case other device changed something)
      await syncService.downloadData(user.uid);
      
      setLastSync(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Manual sync error:', err);
      setError('Đồng bộ thất bại. Kiểm tra kết nối mạng.');
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-container flex-center">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="profile-container glass-panel animate-fade-in">
      <div className="profile-header">
        <div className="profile-avatar-wrapper">
          {user?.photoURL ? (
            <img src={user.photoURL} alt="Avatar" className="profile-avatar" />
          ) : (
            <div className="profile-avatar-placeholder">
              <UserIcon size={40} />
            </div>
          )}
          {user && <div className="online-badge" />}
        </div>
        <div className="profile-info">
          <h2>{user ? user.displayName : 'Chưa đăng nhập'}</h2>
          <p>{user ? user.email : 'Đăng nhập để đồng bộ dữ liệu của bạn'}</p>
        </div>
      </div>

      <div className="profile-content">
        {user ? (
          <>
            <div className="sync-card glass-panel">
              <div className="sync-info">
                <div className="sync-icon-wrapper">
                  <Cloud className="sync-icon" />
                </div>
                <div className="sync-text">
                  <h3>Đồng bộ đám mây</h3>
                  <p>{lastSync ? `Lần cuối: ${lastSync}` : 'Sẵn sàng đồng bộ'}</p>
                </div>
              </div>
              <button 
                className={`sync-btn ${syncing ? 'syncing' : ''}`} 
                onClick={handleManualSync}
                disabled={syncing}
              >
                <RefreshCcw size={20} className={syncing ? 'animate-spin' : ''} />
                <span>{syncing ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}</span>
              </button>
            </div>

            <div className="stats-row">
              <div className="stat-item glass-panel">
                <Shield size={20} className="stat-icon" />
                <span className="stat-label">Bảo mật</span>
                <span className="stat-value">Google</span>
              </div>
              <div className="stat-item glass-panel">
                <CheckCircle size={20} className="stat-icon" />
                <span className="stat-label">Trạng thái</span>
                <span className="stat-value">Kết nối</span>
              </div>
            </div>

            <button 
              className="manage-links-btn glass-panel" 
              onClick={() => setIsManageLinksOpen(true)}
            >
              <Link2 size={20} />
              <span>Quản lý liên kết</span>
            </button>

            {error && (
              <div className="error-msg animate-shake">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button className="logout-btn" onClick={handleLogout}>
              <LogOut size={20} />
              <span>Đăng xuất</span>
            </button>
          </>
        ) : (
          <div className="login-prompt">
            <div className="login-illustration">
              <CloudOff size={64} className="cloud-off-icon" />
            </div>
            <h3>Dữ liệu đang được lưu cục bộ</h3>
            <p>Đăng nhập với Google để bảo vệ dữ liệu và học tập trên mọi thiết bị.</p>
            
            {error && (
              <div className="error-msg">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button className="login-btn" onClick={handleLogin} disabled={loading}>
              <LogIn size={20} />
              <span>Tiếp tục với Google</span>
            </button>
          </div>
        )}
      </div>

      {/* Manage Links Modal */}
      {isManageLinksOpen && (
        <div className="modal-overlay" style={{ zIndex: 10001 }}>
          <div className="modal-content glass-panel animate-scaleUp manage-links-modal">
            <div className="modal-header">
              <div className="modal-header-with-icon">
                <div className="modal-icon-bg">
                  <Link2 size={20} className="primary-icon" />
                </div>
                <h3>Quản lý liên kết</h3>
              </div>
              <button className="close-btn" onClick={() => setIsManageLinksOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <p className="modal-intro">Danh sách tất cả các liên kết Google Sheet bạn đang sử dụng:</p>
              
              <div className="links-list-container">
                {/* Vocabulary Decks */}
                {decks.filter(d => d.url).map(deck => (
                  <div key={deck.id} className="link-item-row glass-panel">
                    <div className="link-item-info">
                      <div className="item-type-icon vocab">
                        <BookOpen size={16} />
                      </div>
                      <div className="item-details">
                        <span className="item-name">{deck.name}</span>
                        <span className="item-type-label">Bộ từ vựng</span>
                      </div>
                    </div>
                    <div className="link-item-actions">
                      <a href={deck.url} target="_blank" rel="noopener noreferrer" className="action-icon-btn visit" title="Đi tới Sheet">
                        <ExternalLink size={16} />
                      </a>
                      <button 
                        className="action-icon-btn delete" 
                        title="Xóa liên kết"
                        onClick={() => {
                          showConfirm(
                            `Xóa liên kết này sẽ xóa toàn bộ từ vựng trong bộ "${deck.name}". Bạn có chắc chắn?`,
                            () => {
                              onDeleteDeck(deck.id);
                              showToast(`Đã xóa bộ "${deck.name}"`, 'success');
                            }
                          );
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Dare Decks */}
                {dareDecks.filter(d => d.url).map(deck => (
                  <div key={deck.id} className="link-item-row glass-panel">
                    <div className="link-item-info">
                      <div className="item-type-icon game">
                        <Gamepad2 size={16} />
                      </div>
                      <div className="item-details">
                        <span className="item-name">{deck.name}</span>
                        <span className="item-type-label">Trò chơi (Thẻ bài)</span>
                      </div>
                    </div>
                    <div className="link-item-actions">
                      <a href={deck.url} target="_blank" rel="noopener noreferrer" className="action-icon-btn visit" title="Đi tới Sheet">
                        <ExternalLink size={16} />
                      </a>
                      <button 
                        className="action-icon-btn delete" 
                        title="Xóa liên kết"
                        onClick={() => {
                          showConfirm(
                            `Xóa liên kết này sẽ xóa bộ bài trò chơi "${deck.name}". Bạn có chắc chắn?`,
                            () => {
                              onDeleteDareDeck(deck.id);
                              showToast(`Đã xóa bộ bài "${deck.name}"`, 'success');
                            }
                          );
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}

                {decks.filter(d => d.url).length === 0 && dareDecks.filter(d => d.url).length === 0 && (
                  <div className="empty-links-state">
                    <Link2 size={40} className="empty-icon" />
                    <p>Bạn chưa sử dụng liên kết Google Sheet nào.</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="modal-footer-hint">
              <AlertCircle size={12} />
              <span>Dữ liệu sẽ được tự động đồng bộ sau khi xóa.</span>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .manage-links-btn {
          width: 100%;
          padding: 16px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: var(--text-main);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
          margin-bottom: 8px;
        }

        .manage-links-btn:hover {
          background: rgba(13, 242, 201, 0.05);
          border-color: var(--primary);
          color: var(--primary);
        }

        /* Manage Links Modal Styles */
        .manage-links-modal {
          max-width: 440px;
          padding: 24px;
        }

        .modal-intro {
          font-size: 13px;
          color: var(--text-muted);
          margin-bottom: 16px;
          padding-left: 2px;
        }

        .links-list-container {
          display: flex;
          flex-direction: column;
          gap: 10px;
          max-height: 380px;
          overflow-y: auto;
          padding-right: 4px;
        }

        .link-item-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 14px;
          border-radius: 16px;
          background: rgba(0, 0, 0, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .link-item-info {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .item-type-icon {
          width: 32px;
          height: 32px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .item-type-icon.vocab {
          background: rgba(13, 242, 201, 0.1);
          color: var(--primary);
        }

        .item-type-icon.game {
          background: rgba(255, 183, 3, 0.1);
          color: #ffb703;
        }

        .item-details {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
        }

        .item-name {
          font-size: 14px;
          font-weight: 700;
          color: var(--text-main);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .item-type-label {
          font-size: 10px;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .link-item-actions {
          display: flex;
          gap: 8px;
        }

        .action-icon-btn {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
          border: 1px solid transparent;
        }

        .action-icon-btn.visit {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-muted);
          text-decoration: none;
        }

        .action-icon-btn.visit:hover {
          background: rgba(255, 255, 255, 0.1);
          color: var(--text-main);
        }

        .action-icon-btn.delete {
          background: rgba(255, 90, 95, 0.1);
          color: #ff5a5f;
          border: none;
        }

        .action-icon-btn.delete:hover {
          background: #ff5a5f;
          color: white;
        }

        .empty-links-state {
          padding: 40px 0;
          text-align: center;
          color: var(--text-muted);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .empty-links-state .empty-icon {
          opacity: 0.15;
        }

        .modal-footer-hint {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 16px;
          font-size: 11px;
          color: var(--text-muted);
          justify-content: center;
          opacity: 0.7;
        }

        .profile-container {
          margin: 16px;
          padding: 24px;
          border-radius: 24px;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 24px;
          overflow-y: auto;
        }

        .profile-header {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .profile-avatar-wrapper {
          position: relative;
        }

        .profile-avatar {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          border: 3px solid var(--primary);
          padding: 3px;
          background: var(--bg-main);
        }

        .profile-avatar-placeholder {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
          border: 2px dashed rgba(255, 255, 255, 0.1);
        }

        .online-badge {
          position: absolute;
          bottom: 4px;
          right: 4px;
          width: 14px;
          height: 14px;
          background: #00e676;
          border: 3px solid var(--bg-main);
          border-radius: 50%;
        }

        .profile-info h2 {
          font-size: 20px;
          margin-bottom: 4px;
          color: var(--text-main);
        }

        .profile-info p {
          font-size: 13px;
          color: var(--text-muted);
        }

        .sync-card {
          padding: 16px;
          border-radius: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(255, 255, 255, 0.03);
          margin-bottom: 16px;
        }

        .sync-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .sync-icon-wrapper {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: var(--primary-glow);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary);
        }

        .sync-text h3 {
          font-size: 15px;
          margin-bottom: 2px;
        }

        .sync-text p {
          font-size: 12px;
          color: var(--text-muted);
        }

        .sync-btn {
          padding: 10px 16px;
          border-radius: 12px;
          background: var(--primary);
          color: #000;
          border: none;
          font-weight: 600;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .sync-btn:active {
          transform: scale(0.95);
        }

        .sync-btn.syncing {
          opacity: 0.7;
          background: var(--text-muted);
        }

        .stats-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 24px;
        }

        .stat-item {
          padding: 16px;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.02);
        }

        .stat-icon {
          color: var(--primary);
          opacity: 0.8;
        }

        .stat-label {
          font-size: 11px;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .stat-value {
          font-weight: 700;
          font-size: 14px;
        }

        .login-prompt {
          text-align: center;
          padding: 40px 0;
        }

        .login-illustration {
          margin-bottom: 20px;
          display: flex;
          justify-content: center;
        }

        .cloud-off-icon {
          color: var(--text-muted);
          opacity: 0.3;
        }

        .login-prompt h3 {
          font-size: 18px;
          margin-bottom: 12px;
        }

        .login-prompt p {
          font-size: 14px;
          color: var(--text-muted);
          margin-bottom: 32px;
          line-height: 1.5;
        }

        .login-btn {
          width: 100%;
          padding: 14px;
          border-radius: 14px;
          background: #fff;
          color: #000;
          border: none;
          font-weight: 700;
          font-size: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .login-btn:hover {
          background: #f0f0f0;
        }

        .logout-btn {
          margin-top: auto;
          width: 100%;
          padding: 12px;
          border-radius: 12px;
          background: rgba(255, 59, 48, 0.1);
          color: #ff3b30;
          border: 1px solid rgba(255, 59, 48, 0.2);
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          cursor: pointer;
        }

        .error-msg {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #ff3b30;
          font-size: 12px;
          background: rgba(255, 59, 48, 0.05);
          padding: 10px;
          border-radius: 10px;
          margin-bottom: 16px;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}} />
    </div>
  );
}
