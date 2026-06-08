import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X, HelpCircle } from 'lucide-react';

export default function Notification({ 
  type = 'info', 
  message, 
  onClose, 
  onConfirm, 
  confirmText = 'Đồng ý', 
  cancelText = 'Hủy',
  isModal = false 
}) {
  useEffect(() => {
    if (!isModal && onClose) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isModal, onClose]);

  const icons = {
    success: <CheckCircle2 className="notif-icon success" size={24} />,
    error: <AlertCircle className="notif-icon error" size={24} />,
    info: <Info className="notif-icon info" size={24} />,
    confirm: <HelpCircle className="notif-icon confirm" size={24} />
  };

  if (isModal) {
    return (
      <div className="modal-overlay notif-modal-overlay">
        <div className="modal-content glass-panel animate-scaleUp notif-modal">
          <div className="notif-modal-body">
            <div className="notif-modal-icon-wrapper">
              {icons[type] || icons.confirm}
            </div>
            <div className="notif-modal-text">
              <h3>{type === 'confirm' ? 'Xác nhận' : 'Thông báo'}</h3>
              <p>{message}</p>
            </div>
          </div>
          <div className="notif-modal-actions">
            {onConfirm ? (
              <>
                <button className="btn-secondary" onClick={onClose}>{cancelText}</button>
                <button className="btn-primary" onClick={() => { onConfirm(); onClose(); }}>{confirmText}</button>
              </>
            ) : (
              <button className="btn-primary" onClick={onClose}>Đã hiểu</button>
            )}
          </div>
        </div>
        <style dangerouslySetInnerHTML={{ __html: `
          .notif-modal-overlay { z-index: 2000; }
          .notif-modal { max-width: 340px; padding: 24px; text-align: center; }
          .notif-modal-icon-wrapper { margin-bottom: 16px; display: flex; justify-content: center; }
          .notif-modal-icon-wrapper svg { width: 48px; height: 48px; }
          .notif-modal-text h3 { font-size: 18px; margin-bottom: 8px; color: var(--text-main); }
          .notif-modal-text p { font-size: 14px; color: var(--text-muted); line-height: 1.5; }
          .notif-modal-actions { display: flex; gap: 12px; margin-top: 24px; }
          .notif-modal-actions button { flex: 1; height: 44px; }
        `}} />
      </div>
    );
  }

  return (
    <div className={`notif-toast glass-panel animate-slideInRight ${type}`}>
      <div className="notif-toast-content">
        {icons[type]}
        <span className="notif-message">{message}</span>
      </div>
      <button className="notif-close-btn" onClick={onClose}><X size={16} /></button>
      <style dangerouslySetInnerHTML={{ __html: `
        .notif-toast {
          position: fixed;
          top: 24px;
          right: 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          min-width: 280px;
          max-width: 90vw;
          z-index: 3000;
          border-left: 4px solid var(--primary);
          background: rgba(10, 28, 27, 0.9);
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        .notif-toast.success { border-left-color: var(--success); }
        .notif-toast.error { border-left-color: var(--danger); }
        .notif-toast-content { display: flex; align-items: center; gap: 12px; }
        .notif-message { font-size: 13.5px; font-weight: 500; color: var(--text-main); }
        .notif-icon.success { color: var(--success); }
        .notif-icon.error { color: var(--danger); }
        .notif-icon.info { color: var(--primary); }
        .notif-close-btn { background: none; border: none; color: var(--text-muted); cursor: pointer; padding: 4px; margin-left: 8px; opacity: 0.6; transition: 0.2s; }
        .notif-close-btn:hover { opacity: 1; color: var(--text-main); }
        
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-slideInRight { animation: slideInRight 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
      `}} />
    </div>
  );
}
