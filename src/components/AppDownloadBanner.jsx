import React, { useState, useEffect } from 'react';
import { Smartphone, X, Download, Share, Plus } from 'lucide-react';
import { Capacitor } from '@capacitor/core';

export default function AppDownloadBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [platform, setPlatform] = useState(null); // 'android' | 'ios' | null
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    // 1. Kiểm tra nếu đang chạy native (App) thì không hiện
    if (Capacitor.isNativePlatform()) return;

    // 2. Kiểm tra nếu đã bấm tắt (dismiss) trước đó
    const isDismissed = localStorage.getItem('dismissed_download_banner') === 'true';
    if (isDismissed) return;

    // 3. Kiểm tra thiết bị di động
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    let detectedPlatform = null;

    if (/Android/i.test(userAgent)) {
      detectedPlatform = 'android';
    } else if (/iPhone|iPad|iPod/i.test(userAgent)) {
      detectedPlatform = 'ios';
    }

    if (detectedPlatform) {
      setPlatform(detectedPlatform);
      // Hiển thị banner sau 1.5 giây để tăng trải nghiệm người dùng
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('dismissed_download_banner', 'true');
    setIsVisible(false);
  };

  const handleAction = () => {
    if (platform === 'android') {
      const currentVer = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.17';
      const url = `https://flashcardx.freely.id.vn/app/FlashCard_v${currentVer}.apk`;
      window.open(url, '_blank');
      handleDismiss();
    } else if (platform === 'ios') {
      setShowGuide(true);
    }
  };

  if (!isVisible) return null;

  return (
    <div className={`app-download-banner glass-panel animate-slideUp ${showGuide ? 'expanded' : ''}`}>
      {showGuide ? (
        <div className="banner-guide-content">
          <div className="guide-header">
            <h6>Cài đặt ứng dụng trên iOS</h6>
            <button className="banner-close-btn" onClick={() => setShowGuide(false)} aria-label="Quay lại">
              <X size={16} />
            </button>
          </div>
          <div className="guide-steps">
            <div className="guide-step">
              <div className="step-num">1</div>
              <div className="step-text">
                Nhấn biểu tượng <strong>Chia sẻ</strong> <Share size={14} className="inline-icon" /> trên thanh công cụ của Safari.
              </div>
            </div>
            <div className="guide-step">
              <div className="step-num">2</div>
              <div className="step-text">
                Cuộn xuống chọn <strong>Thêm vào MH chính</strong> <Plus size={14} className="inline-icon" /> (Add to Home Screen).
              </div>
            </div>
            <div className="guide-step">
              <div className="step-num">3</div>
              <div className="step-text">
                Nhấn <strong>Thêm</strong> ở góc trên bên phải để cài đặt ứng dụng.
              </div>
            </div>
          </div>
          <button className="btn-primary banner-dl-btn guide-done-btn" onClick={handleDismiss}>
            Đã hiểu
          </button>
        </div>
      ) : (
        <>
          <div className="banner-content">
            <div className="banner-icon-wrapper">
              <Smartphone size={24} className="banner-phone-icon" />
              {platform === 'android' ? (
                <Download size={12} className="banner-arrow-icon" />
              ) : (
                <Share size={12} className="banner-arrow-icon" />
              )}
            </div>
            <div className="banner-text">
              <h6>{platform === 'android' ? 'Tải Ứng Dụng Android' : 'Cài Đặt FlashCardX'}</h6>
              <p>
                {platform === 'android' 
                  ? 'Trải nghiệm mượt mà, học thẻ offline và đồng bộ dữ liệu tốt hơn.' 
                  : 'Thêm vào Màn hình chính để sử dụng mượt mà và toàn màn hình.'}
              </p>
            </div>
          </div>
          
          <div className="banner-actions">
            <button className="btn-primary banner-dl-btn" onClick={handleAction}>
              {platform === 'android' ? 'Tải ngay' : 'Cài đặt'}
            </button>
            <button className="banner-close-btn" onClick={handleDismiss} aria-label="Đóng thông báo">
              <X size={18} />
            </button>
          </div>
        </>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .app-download-banner {
          position: fixed;
          bottom: 96px; /* Nằm trên thanh điều hướng BottomNav của FlashCardX, tránh đè lên */
          left: 50%;
          transform: translateX(-50%);
          width: 92%;
          max-width: 440px;
          padding: 14px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          z-index: 999;
          border: 1px solid var(--border-color);
          background: rgba(10, 28, 27, 0.94);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
          border-radius: var(--card-radius);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .app-download-banner.expanded {
          flex-direction: column;
          align-items: stretch;
          padding: 16px;
        }

        [data-theme="light"] .app-download-banner {
          background: rgba(255, 255, 255, 0.96);
          box-shadow: 0 10px 30px rgba(7, 138, 115, 0.15);
        }

        .banner-content {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
        }

        .banner-icon-wrapper {
          position: relative;
          width: 42px;
          height: 42px;
          background: rgba(13, 242, 201, 0.08);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary);
          flex-shrink: 0;
        }

        .banner-phone-icon {
          animation: float 3s ease-in-out infinite;
        }

        .banner-arrow-icon {
          position: absolute;
          bottom: 8px;
          right: 8px;
          background: var(--bg-app);
          border: 1px solid var(--border-color);
          border-radius: 50%;
          padding: 2px;
          color: var(--primary);
        }

        .banner-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
          text-align: left;
        }

        .banner-text h6 {
          font-family: var(--font-display);
          font-size: 14px;
          font-weight: 800;
          color: var(--text-main);
          margin: 0;
        }

        .banner-text p {
          font-size: 11px;
          color: var(--text-muted);
          line-height: 1.4;
          margin: 0;
        }

        .banner-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .banner-dl-btn {
          padding: 8px 14px !important;
          font-size: 12px !important;
          font-weight: 700 !important;
          height: 36px;
          border-radius: 10px !important;
          white-space: nowrap;
        }

        .banner-close-btn {
          background: none;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: all 0.2s ease;
        }

        .banner-close-btn:hover {
          color: var(--text-main);
          background: rgba(255, 255, 255, 0.05);
        }

        [data-theme="light"] .banner-close-btn:hover {
          background: rgba(0, 0, 0, 0.05);
        }

        /* iOS Guide Styles */
        .banner-guide-content {
          display: flex;
          flex-direction: column;
          gap: 14px;
          text-align: left;
        }

        .guide-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .guide-header h6 {
          font-family: var(--font-display);
          font-size: 14px;
          font-weight: 800;
          color: var(--text-main);
          margin: 0;
        }

        .guide-steps {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .guide-step {
          display: flex;
          align-items: flex-start;
          gap: 10px;
        }

        .step-num {
          width: 20px;
          height: 20px;
          background: rgba(13, 242, 201, 0.15);
          border: 1px solid var(--primary);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
          color: var(--primary);
          flex-shrink: 0;
          margin-top: 1px;
        }

        .step-text {
          font-size: 12px;
          color: var(--text-main);
          line-height: 1.4;
        }

        .inline-icon {
          display: inline-block;
          vertical-align: middle;
          margin: 0 2px;
          color: var(--primary);
        }

        .guide-done-btn {
          width: 100%;
          margin-top: 4px;
        }

        @media (max-width: 400px) {
          .app-download-banner:not(.expanded) {
            flex-direction: column;
            align-items: stretch;
            padding: 12px;
            bottom: 96px;
          }
          .banner-actions {
            justify-content: flex-end;
            margin-top: 4px;
          }
          .banner-dl-btn {
            flex: 1;
          }
        }
      `}} />
    </div>
  );
}
