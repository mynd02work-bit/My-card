import React, { useState, useEffect } from 'react';
import { Download, RefreshCw, X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { FileOpener } from '@capacitor-community/file-opener';

export default function AppUpdateModal({ updateInfo, onClose }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadStatus, setDownloadStatus] = useState(''); // 'downloading' | 'completed' | 'error'
  const currentVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';

  if (!updateInfo) return null;

  // Xử lý cập nhật
  const handleUpdate = async () => {
    if (isDownloading) return;

    const isNative = Capacitor.isNativePlatform();

    if (!isNative) {
      // Trên Web: Mở trực tiếp liên kết tải về trong tab mới
      window.open(updateInfo.download_url, '_blank');
      if (!updateInfo.force_update) {
        onClose();
      }
      return;
    }

    // Trên thiết bị di động (Android)
    try {
      setIsDownloading(true);
      setDownloadStatus('downloading');
      setDownloadProgress(10);

      // Tạo một tiến trình giả lập tăng dần để người dùng có phản hồi trực quan mượt mà
      // Đảm bảo không bị đơ giao diện nếu server tải lâu
      const progressInterval = setInterval(() => {
        setDownloadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 5;
        });
      }, 300);

      const fileName = `FlashCard_v${updateInfo.version}.apk`;

      // 1. Thực hiện tải file thông qua Capacitor Filesystem
      const downloadResult = await Filesystem.downloadFile({
        url: updateInfo.download_url,
        path: fileName,
        directory: Directory.Data, // Lưu vào thư mục Data nội bộ của ứng dụng
        progress: true
      });

      clearInterval(progressInterval);
      setDownloadProgress(100);
      setDownloadStatus('completed');

      // 2. Sử dụng FileOpener để yêu cầu hệ điều hành Android cài đặt APK
      await FileOpener.open({
        filePath: downloadResult.path,
        contentType: 'application/vnd.android.package-archive',
      });

      setIsDownloading(false);
    } catch (error) {
      console.error('Lỗi khi tải hoặc cài đặt APK:', error);
      setDownloadStatus('error');
      setIsDownloading(false);
      alert('Không thể tải bản cập nhật tự động. Vui lòng thử lại hoặc tải thủ công từ trình duyệt.');
    }
  };

  return (
    <div className="modal-overlay update-modal-overlay">
      <div className="modal-content update-modal-content glass-panel animate-scaleUp">
        {/* Nút đóng (Chỉ hiện nếu không bắt buộc cập nhật và không trong quá trình tải) */}
        {!updateInfo.force_update && !isDownloading && (
          <button className="close-btn update-close-btn" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        )}

        <div className="update-modal-body">
          {/* Icon đầu trang */}
          <div className={`update-icon-wrapper ${isDownloading ? 'downloading' : ''}`}>
            {isDownloading ? (
              <Download size={32} className="animate-bounce" />
            ) : (
              <RefreshCw size={32} />
            )}
          </div>

          {/* Tiêu đề */}
          <h3 className="update-title">
            {isDownloading ? 'Đang tải bản cập nhật...' : 'Đã có phiên bản mới!'}
          </h3>

          {/* Subtitle mô tả */}
          <p className="update-subtitle-text">
            {isDownloading
              ? 'Vui lòng giữ ứng dụng mở cho đến khi quá trình tải về hoàn tất.'
              : `Bản cập nhật v${updateInfo.version} đã sẵn sàng.`}
          </p>

          {/* Chi tiết bản cập nhật */}
          {!isDownloading && (
            <>
              {/* So sánh phiên bản */}
              <div className="version-compare-row">
                <div className="version-box">
                  <span className="version-label">Hiện tại</span>
                  <span className="version-num">v{currentVersion}</span>
                </div>
                <div className="version-arrow">➔</div>
                <div className="version-box highlight">
                  <span className="version-label">Mới nhất</span>
                  <span className="version-num">v{updateInfo.version}</span>
                </div>
              </div>

              {/* Nhật ký cập nhật (Release Notes) */}
              <div className="release-notes-container">
                <span className="release-notes-title">Tính năng & cải tiến mới:</span>
                <div className="release-notes-content">
                  {updateInfo.release_notes ? (
                    updateInfo.release_notes.split('\n').map((line, idx) => (
                      <p key={idx} className="release-note-line">{line}</p>
                    ))
                  ) : (
                    <p className="release-note-line">• Tối ưu hóa hiệu năng và sửa lỗi hệ thống.</p>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Thanh tiến trình tải xuống */}
          {isDownloading && (
            <div className="download-progress-container">
              <div className="download-progress-bar-bg">
                <div
                  className="download-progress-bar-fill"
                  style={{ width: `${downloadProgress}%` }}
                />
              </div>
              <div className="download-progress-percentage">
                {downloadProgress}% {downloadProgress === 100 ? '(Đang cài đặt...)' : ''}
              </div>
            </div>
          )}

          {/* Hộp cảnh báo cập nhật bắt buộc */}
          {updateInfo.force_update && !isDownloading && (
            <div className="force-update-warning">
              <AlertTriangle size={16} />
              <span>Đây là bản cập nhật bắt buộc để tiếp tục sử dụng ứng dụng.</span>
            </div>
          )}

          {/* Nhóm nút hành động */}
          {!isDownloading && (
            <div className="update-actions-group">
              <button className="btn-primary update-btn" onClick={handleUpdate}>
                <Download size={18} />
                Cập nhật ngay
              </button>

              {!updateInfo.force_update && (
                <button className="btn-secondary skip-btn" onClick={onClose}>
                  Để sau
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .update-modal-overlay {
          z-index: 400; /* Nằm trên tất cả các modal khác */
        }

        .update-modal-content {
          max-width: 360px;
          width: 90%;
          padding: 30px 24px;
          text-align: center;
          position: relative;
        }

        .update-close-btn {
          position: absolute;
          top: 16px;
          right: 16px;
        }

        .update-modal-body {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }

        .update-icon-wrapper {
          width: 64px;
          height: 64px;
          background: rgba(13, 242, 201, 0.08);
          border: 1px solid var(--border-color);
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary);
          box-shadow: 0 0 20px var(--primary-glow);
          transition: all 0.3s ease;
        }

        .update-icon-wrapper.downloading {
          background: rgba(46, 196, 182, 0.08);
          color: var(--success);
          box-shadow: 0 0 20px var(--success-glow);
        }

        .update-title {
          font-family: var(--font-display);
          font-size: 20px;
          font-weight: 800;
          color: var(--text-main);
          letter-spacing: -0.4px;
        }

        .update-subtitle-text {
          font-size: 13px;
          color: var(--text-muted);
          line-height: 1.4;
        }

        /* Version Compare Layout */
        .version-compare-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          width: 100%;
          margin: 4px 0;
        }

        .version-box {
          flex: 1;
          background: rgba(0, 0, 0, 0.15);
          border: 1px solid var(--border-color);
          border-radius: var(--btn-radius);
          padding: 8px 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
        }

        [data-theme="light"] .version-box {
          background: rgba(255, 255, 255, 0.5);
        }

        .version-box.highlight {
          border-color: var(--primary);
          background: rgba(13, 242, 201, 0.03);
          box-shadow: 0 0 10px rgba(13, 242, 201, 0.05);
        }

        .version-label {
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--text-muted);
          font-weight: 700;
        }

        .version-num {
          font-size: 14px;
          font-weight: 700;
          color: var(--text-main);
        }

        .version-arrow {
          font-size: 14px;
          color: var(--text-muted);
        }

        /* Release notes */
        .release-notes-container {
          width: 100%;
          text-align: left;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: var(--btn-radius);
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        [data-theme="light"] .release-notes-container {
          background: rgba(255, 255, 255, 0.3);
        }

        .release-notes-title {
          font-size: 11px;
          font-weight: 800;
          color: var(--primary);
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }

        .release-notes-content {
          max-height: 90px;
          overflow-y: auto;
          font-size: 12px;
          color: var(--text-main);
          line-height: 1.5;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .release-note-line {
          margin: 0;
        }

        /* Progress Bar */
        .download-progress-container {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          margin: 10px 0;
        }

        .download-progress-bar-bg {
          width: 100%;
          height: 8px;
          background: rgba(0, 0, 0, 0.2);
          border-radius: 4px;
          overflow: hidden;
        }

        .download-progress-bar-fill {
          height: 100%;
          background: var(--success);
          box-shadow: 0 0 10px var(--success-glow);
          transition: width 0.3s ease-out;
        }

        .download-progress-percentage {
          font-size: 12px;
          font-weight: 700;
          color: var(--success);
        }

        /* Warning box */
        .force-update-warning {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 183, 3, 0.1);
          border: 1px solid rgba(255, 183, 3, 0.2);
          border-radius: 10px;
          padding: 8px 12px;
          font-size: 11px;
          color: var(--warning);
          text-align: left;
          line-height: 1.4;
        }

        /* Action buttons */
        .update-actions-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
          width: 100%;
          margin-top: 6px;
        }

        .update-btn {
          width: 100%;
          height: 48px;
        }

        .skip-btn {
          width: 100%;
          height: 44px;
        }

        /* Bounce animation */
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .animate-bounce {
          animation: bounce 1s ease-in-out infinite;
        }
      `}} />
    </div>
  );
}
