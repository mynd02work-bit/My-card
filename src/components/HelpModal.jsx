import React, { useState } from 'react';
import { X, FileSpreadsheet, Share2, RefreshCw, Layers, HelpCircle, GraduationCap } from 'lucide-react';

export default function HelpModal({ isOpen, onClose, currentView, activeGame }) {
  if (!isOpen) return null;

  const getHelpContent = () => {
    switch (currentView) {
      case 'list':
        return (
          <div className="help-tab-content animate-slideUp">
            <div className="feature-guide-box">
              <h5>1. Chuẩn bị Google Sheet</h5>
              <p className="tab-desc">Các cột trong Google Sheet nên có tiêu đề sau (có thể dùng Tiếng Việt hoặc Tiếng Anh):</p>
              <div className="sheet-columns-guide">
                <div className="column-guide-item">
                  <span className="col-badge col-primary">Từ vựng</span>
                  <span className="col-desc">Chứa từ cần học (ví dụ: 你, 好).</span>
                </div>
                <div className="column-guide-item">
                  <span className="col-badge col-accent">Phiên âm</span>
                  <span className="col-desc">Chứa Pinyin (ví dụ: nǐ, hǎo).</span>
                </div>
                <div className="column-guide-item">
                  <span className="col-badge col-success">Nghĩa</span>
                  <span className="col-desc">Giải nghĩa Tiếng Việt của từ.</span>
                </div>
              </div>
            </div>

            <div className="feature-guide-box" style={{marginTop: '16px'}}>
              <h5>2. Thêm bộ từ vựng</h5>
              <div className="steps-container">
                <div className="step-row">
                  <div className="step-num">1</div>
                  <div className="step-text">Tại Google Sheet: <strong>Chia sẻ</strong> {'>'} <strong>Bất kỳ ai có liên kết</strong> {'>'} <strong>Người xem</strong>.</div>
                </div>
                <div className="step-row">
                  <div className="step-num">2</div>
                  <div className="step-text">Copy link, vào App nhấn <strong>+ Thêm bộ</strong> và dán link vào ô nhập.</div>
                </div>
              </div>
            </div>

            <div className="feature-guide-box" style={{marginTop: '16px'}}>
              <h5>3. Quản lý danh sách</h5>
              <ul>
                <li><strong>Chuyển đổi:</strong> Chạm vào tên bộ từ vựng ở trên cùng để chọn bộ khác.</li>
                <li><strong>Làm mới:</strong> Nhấn nút xoay tròn để cập nhật dữ liệu nếu bạn vừa sửa file Sheet.</li>
                <li><strong>Tìm kiếm:</strong> Thanh tìm kiếm hỗ trợ tìm theo cả chữ Hán, Pinyin và Nghĩa.</li>
              </ul>
            </div>
          </div>
        );
      case 'study':
        return (
          <div className="help-tab-content animate-slideUp">
            <div className="feature-guide-box">
              <h5>Thao tác Học Thẻ (Flashcard)</h5>
              <ul>
                <li><strong>Lật thẻ:</strong> Chạm vào giữa thẻ để xem mặt sau (nghĩa & phiên âm).</li>
                <li><strong>Tiếp theo/Quay lại:</strong> Vuốt thẻ sang trái/phải hoặc dùng nút mũi tên.</li>
                <li><strong>Ngẫu nhiên:</strong> Nhấn nút xáo trộn trên header để đổi thứ tự thẻ.</li>
                <li><strong>Nghe đọc:</strong> Chạm vào chữ Hán để nghe phát âm (nếu máy có hỗ trợ).</li>
              </ul>
            </div>
            <div className="feature-guide-box" style={{marginTop: '16px'}}>
              <h5>Mẹo nhớ lâu</h5>
              <p className="tab-desc">Hãy nhìn mặt chữ Hán, cố gắng đọc to và nhớ nghĩa trước khi lật thẻ. Việc này kích thích não bộ ghi nhớ tốt hơn 3 lần.</p>
            </div>
          </div>
        );
      case 'quiz':
        return (
          <div className="help-tab-content animate-slideUp">
            <div className="feature-guide-box">
              <h5>Các hình thức kiểm tra</h5>
              <ul>
                <li><strong>Trắc nghiệm:</strong> Chọn đáp án đúng nhất từ 4 lựa chọn.</li>
                <li><strong>Tự luận:</strong> Tự gõ đáp án chính xác từ bàn phím.</li>
                <li><strong>Hỗn hợp:</strong> Trộn cả 2 loại để kiểm tra trí nhớ toàn diện.</li>
              </ul>
            </div>
            <div className="feature-guide-box" style={{marginTop: '16px'}}>
              <h5>Cài đặt lượt làm bài</h5>
              <ul>
                <li><strong>Cột câu hỏi:</strong> Bạn có thể chọn hiện Nghĩa để tìm Từ vựng, hoặc ngược lại.</li>
                <li><strong>Số lượng:</strong> Tùy chọn 5, 10, 20 hoặc toàn bộ từ trong bộ.</li>
              </ul>
            </div>
            <div className="feature-guide-box" style={{marginTop: '16px'}}>
              <h5>Lịch sử tiến độ</h5>
              <p className="tab-desc">Mỗi lượt hoàn thành sẽ được lưu lại với tỷ lệ % chính xác để bạn thấy sự tiến bộ mỗi ngày.</p>
            </div>
          </div>
        );
      case 'game':
        if (!activeGame) {
          return (
            <div className="help-tab-content animate-slideUp">
              <div className="feature-guide-box">
                <h5>Sảnh Trò Chơi</h5>
                <p className="tab-desc">Chào mừng bạn đến với khu vực giải trí! Hãy chọn một trò chơi bên dưới:</p>
                <ul>
                  <li><strong>Thẻ bài:</strong> Rút thẻ thực hiện thử thách, xáo trộn ngẫu nhiên.</li>
                  <li><strong>Vòng quay:</strong> Quay ngẫu nhiên các lựa chọn (Ăn gì, Ai trả tiền...).</li>
                  <li><strong>Xúc sắc:</strong> Lắc xúc sắc với luật chơi có sẵn hoặc tự tạo.</li>
                </ul>
              </div>
              <div className="feature-guide-box" style={{marginTop: '16px'}}>
                <h5>Âm thanh & Rung</h5>
                <p className="tab-desc">Bạn có thể bật/tắt âm thanh bằng icon Loa trên Header. App cũng hỗ trợ rung phản hồi nhẹ khi thao tác.</p>
              </div>
            </div>
          );
        }
        if (activeGame === 'drink_or_dare') {
          return (
            <div className="help-tab-content animate-slideUp">
              <div className="feature-guide-box">
                <h5>1. Chuẩn bị Google Sheet</h5>
                <p className="tab-desc">Sheet của bạn chỉ cần 1 hoặc 2 cột với nội dung sau:</p>
                <div className="sheet-columns-guide">
                  <div className="column-guide-item">
                    <span className="col-badge col-primary">Cột 1: Nội dung chính</span>
                    <span className="col-desc">Câu hỏi hoặc thử thách chính (ví dụ: "Uống 1 ly").</span>
                  </div>
                  <div className="column-guide-item">
                    <span className="col-badge col-secondary">Cột 2: Thử thách phụ</span>
                    <span className="col-desc">Tùy chọn. Nếu có, thẻ sẽ hiện 2 lựa chọn "Thật" hoặc "Thách".</span>
                  </div>
                </div>
              </div>

              <div className="feature-guide-box" style={{marginTop: '16px'}}>
                <h5>2. Cách thêm bộ bài riêng</h5>
                <div className="steps-container">
                  <div className="step-row">
                    <div className="step-num">1</div>
                    <div className="step-text">Tại Sheet: <strong>Chia sẻ</strong> {'>'} <strong>Bất kỳ ai có liên kết</strong> {'>'} <strong>Người xem</strong>.</div>
                  </div>
                  <div className="step-row">
                    <div className="step-num">2</div>
                    <div className="step-text">Trong game nhấn <strong>+ Thêm bộ</strong> và dán link vào.</div>
                  </div>
                </div>
              </div>

              <div className="feature-guide-box" style={{marginTop: '16px'}}>
                <h5>3. Quy tắc trò chơi</h5>
                <ul>
                  <li><strong>Xáo trộn:</strong> Thẻ luôn được trộn mới hoàn toàn mỗi khi vào game hoặc xáo lại.</li>
                  <li><strong>Rút thẻ không lặp lại:</strong> Thẻ đã rút sẽ bị loại bỏ cho đến khi hết bộ. Xem "Số thẻ còn lại" ở phía trên.</li>
                </ul>
              </div>
            </div>
          );
        }
        if (activeGame === 'wheel') {
          return (
            <div className="help-tab-content animate-slideUp">
              <div className="feature-guide-box">
                <h5>Vòng quay May mắn</h5>
                <ul>
                  <li><strong>Quay:</strong> Nhấn "QUAY NGAY" và đợi vòng quay dừng lại.</li>
                  <li><strong>Đồng bộ 100%:</strong> Kết quả chữ hiển thị luôn khớp tuyệt đối với vị trí mũi tên chỉ vào.</li>
                  <li><strong>Cấu hình:</strong> Sang tab "Cấu hình" để thêm/xóa ô (tối đa 12 ô).</li>
                  <li><strong>Lưu mẫu:</strong> Bạn có thể đặt tên và lưu lại vòng quay vừa tạo để mở nhanh lần sau.</li>
                </ul>
              </div>
            </div>
          );
        }
        if (activeGame === 'dice_roller') {
          return (
            <div className="help-tab-content animate-slideUp">
              <div className="feature-guide-box">
                <h5>Lắc Xúc sắc</h5>
                <ul>
                  <li><strong>Số lượng:</strong> Chọn lắc 1, 2 hoặc 3 viên cùng lúc.</li>
                  <li><strong>Luật chơi:</strong> Nhấn "Xem luật chơi" để biết mỗi mặt xúc sắc tương ứng với hình phạt gì.</li>
                  <li><strong>Tùy biến luật:</strong> Bạn có thể sửa trực tiếp nội dung luật chơi ngay trong bảng luật.</li>
                </ul>
              </div>
            </div>
          );
        }
        return null;
      case 'profile':
        return (
          <div className="help-tab-content animate-slideUp">
            <div className="feature-guide-box">
              <h5>Đăng nhập Google</h5>
              <p className="tab-desc">Giúp bảo vệ dữ liệu của bạn an toàn. Khi đổi điện thoại hoặc dùng trên web, chỉ cần đăng nhập là toàn bộ từ vựng sẽ quay trở lại.</p>
            </div>
            <div className="feature-guide-box" style={{marginTop: '16px'}}>
              <h5>Đồng bộ Đám mây</h5>
              <ul>
                <li><strong>Tự động:</strong> App tự động lưu lên mạng mỗi khi bạn thêm/xóa từ vựng (chỉ mất 1 giây).</li>
                <li><strong>Thủ công:</strong> Nút "Đồng bộ ngay" sẽ tải dữ liệu mới nhất từ các máy khác về máy hiện tại.</li>
              </ul>
            </div>
            <div className="feature-guide-box" style={{marginTop: '16px'}}>
              <h5>Quản lý Liên kết</h5>
              <ul>
                <li><strong>Quản lý:</strong> Nút này cho bạn thấy tất cả file Google Sheet mà tài khoản đang kết nối.</li>
                <li><strong>Truy cập nhanh:</strong> Bấm vào icon liên kết để mở thẳng file Sheet trên trình duyệt để sửa từ vựng.</li>
                <li><strong>Xóa link:</strong> Khi xóa link, bộ từ vựng tương ứng cũng sẽ bị xóa khỏi tài khoản của bạn.</li>
              </ul>
            </div>
          </div>
        );
      default:
        return <p className="tab-desc">Vui lòng chọn một chức năng để xem hướng dẫn.</p>;
    }
  };

  const getTitle = () => {
    switch (currentView) {
      case 'list': return 'Hướng dẫn Từ vựng';
      case 'study': return 'Cách Học Thẻ Lật';
      case 'quiz': return 'Hướng dẫn Ôn tập';
      case 'game': 
        if (activeGame === 'drink_or_dare') return 'Hướng dẫn Thẻ bài';
        if (activeGame === 'wheel') return 'Hướng dẫn Vòng quay';
        if (activeGame === 'dice_roller') return 'Hướng dẫn Xúc sắc';
        return 'Hướng dẫn Trò chơi';
      case 'profile': return 'Cá nhân & Đồng bộ';
      default: return 'Hướng dẫn sử dụng';
    }
  };

  return (
    <div className="modal-overlay help-modal-overlay">
      <div className="modal-content help-modal-content glass-panel animate-scaleUp">
        <div className="modal-header">
          <h3 className="help-modal-title">
            <HelpCircle className="title-icon" size={22} />
            <span>{getTitle()}</span>
          </h3>
          <button className="close-btn" onClick={onClose} aria-label="Đóng">
            <X size={20} />
          </button>
        </div>

        <div className="help-tab-body">
          {getHelpContent()}
        </div>

        <div className="help-modal-footer">
          <button className="btn-primary close-footer-btn" onClick={onClose}>
            Đã hiểu, cảm ơn!
          </button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .help-modal-overlay {
          z-index: 300; /* Hiển thị phía trên cả modal import */
        }

        .help-modal-content {
          max-width: 440px;
          width: 90%;
          max-height: 85vh;
          display: flex;
          flex-direction: column;
          padding: 24px;
        }

        .help-modal-title {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--primary);
        }

        .title-icon {
          color: var(--primary);
        }

        /* Tabs Navigation */
        .help-tabs-nav {
          display: flex;
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid var(--border-color);
          border-radius: var(--btn-radius);
          padding: 4px;
          margin: 18px 0;
          gap: 4px;
        }

        [data-theme="light"] .help-tabs-nav {
          background: rgba(255, 255, 255, 0.5);
        }

        .tab-nav-item {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          background: none;
          border: none;
          color: var(--text-muted);
          padding: 8px 4px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          border-radius: 10px;
          transition: all 0.25s ease;
        }

        .tab-nav-item.active {
          background: var(--primary);
          color: var(--text-inverse);
          box-shadow: 0 4px 12px var(--primary-glow);
        }

        /* Tab Body */
        .help-tab-body {
          flex: 1;
          overflow-y: auto;
          padding-right: 4px;
          margin-bottom: 16px;
          min-height: 0;
        }

        .help-tab-content h4 {
          font-size: 15px;
          font-weight: 700;
          margin-bottom: 10px;
          color: var(--text-main);
        }

        .help-tab-content h4:not(:first-child) {
          margin-top: 20px;
        }

        .tab-desc {
          font-size: 13px;
          color: var(--text-muted);
          line-height: 1.4;
          margin-bottom: 12px;
        }

        /* Sheet Columns Guide */
        .sheet-columns-guide {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
        }

        .column-guide-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 12px 16px;
          background: rgba(13, 242, 201, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 14px;
          box-shadow: inset 0 0 15px rgba(0, 0, 0, 0.1);
        }

        [data-theme="light"] .column-guide-item {
          background: rgba(7, 138, 115, 0.04);
          border-color: rgba(0, 0, 0, 0.05);
        }

        .col-badge {
          font-size: 10px;
          font-weight: 800;
          padding: 3px 8px;
          border-radius: 6px;
          width: fit-content;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .col-primary {
          background: rgba(13, 242, 201, 0.15);
          color: var(--primary);
        }

        .col-accent {
          background: rgba(0, 180, 216, 0.15);
          color: var(--accent-blue);
        }

        .col-secondary {
          background: rgba(157, 78, 221, 0.15);
          color: var(--accent-purple);
        }

        .col-success {
          background: rgba(46, 196, 182, 0.15);
          color: var(--success);
        }

        .col-muted {
          background: rgba(255, 255, 255, 0.08);
          color: var(--text-muted);
        }

        .col-desc {
          font-size: 12px;
          color: var(--text-muted);
        }

        /* Steps list */
        .steps-container {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .step-row {
          display: flex;
          gap: 14px;
          align-items: flex-start;
          padding: 4px 0;
        }

        .step-num {
          background: rgba(13, 242, 201, 0.1);
          color: var(--primary);
          border: 1px solid rgba(13, 242, 201, 0.3);
          width: 26px;
          height: 26px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 800;
          flex-shrink: 0;
          margin-top: -2px;
          box-shadow: 0 0 10px rgba(13, 242, 201, 0.1);
        }

        .step-num-icon {
          background: rgba(255, 255, 255, 0.04);
          color: var(--primary);
          border: 1px solid var(--border-color);
          width: 32px;
          height: 32px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .step-text {
          font-size: 13px;
          color: var(--text-main);
          line-height: 1.4;
        }

        .step-subtext {
          font-size: 12px;
          color: var(--text-muted);
          line-height: 1.4;
          margin-top: 4px;
        }

        .step-row h5 {
          font-size: 13px;
          font-weight: 700;
          color: var(--text-main);
        }

        /* Feature Guides */
        .features-guide-grid {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .feature-guide-box {
          padding: 14px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: 14px;
        }

        [data-theme="light"] .feature-guide-box {
          background: rgba(255, 255, 255, 0.3);
        }

        .feature-guide-box h5 {
          font-size: 13.5px;
          font-weight: 700;
          color: var(--primary);
          margin-bottom: 8px;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }

        .feature-guide-box ul {
          padding-left: 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .feature-guide-box li {
          font-size: 12.5px;
          color: var(--text-main);
          line-height: 1.4;
        }

        .feature-guide-box strong {
          color: var(--text-main);
        }

        .help-modal-footer {
          margin-top: 14px;
          display: flex;
          justify-content: flex-end;
        }

        .close-footer-btn {
          width: 100%;
          height: 44px;
        }
      `}} />
    </div>
  );
}
