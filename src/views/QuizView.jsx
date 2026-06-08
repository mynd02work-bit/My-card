import React, { useState, useEffect } from 'react';
import { HelpCircle, Play, CheckCircle2, AlertCircle, RefreshCw, Award, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { storage } from '../services/storage';

function renderEmptyStyles() {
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
    `}} />
  );
}

const COLUMNS = [
  { id: 'hanzi', label: 'Từ vựng' },
  { id: 'pinyin', label: 'Phiên âm Pinyin' },
  { id: 'vietnamese', label: 'Nghĩa tiếng Việt' },
  { id: 'english', label: 'Nghĩa tiếng Anh' }
];

export default function QuizView({ vocabulary }) {
  // Quiz states: 'setup' | 'active' | 'completed'
  const [gameState, setGameState] = useState('setup');
  
  // Setup config states
  const [quizType, setQuizType] = useState('choice'); // 'choice' | 'written'
  const [questionCount, setQuestionCount] = useState(10);
  const [selectedQuestionCol, setSelectedQuestionCol] = useState('random');
  const [selectedAnswerCol, setSelectedAnswerCol] = useState('random');

  // Active quiz states
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null); // Selected option index (choice)
  const [writtenAnswer, setWrittenAnswer] = useState(''); // Text input value (written)
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [quizHistory, setQuizHistory] = useState([]);
  const [confetti, setConfetti] = useState([]);

  // Load history on mount
  useEffect(() => {
    setQuizHistory(storage.getQuizHistory());
  }, []);

  // Confetti generator
  const triggerConfetti = () => {
    const colors = ['#0df2c9', '#00b4d8', '#2ec4b6', '#ffb703', '#ffffff'];
    const newConfetti = Array.from({ length: 80 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100, // percentage width
      y: -10 - Math.random() * 20, // starting above screen
      size: 5 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 2,
      duration: 2 + Math.random() * 2,
      rotation: Math.random() * 360
    }));
    setConfetti(newConfetti);
    
    // Clear confetti after 4 seconds
    setTimeout(() => {
      setConfetti([]);
    }, 4500);
  };

  if (vocabulary.length === 0) {
    return (
      <div className="view-container animate-slideUp">
        <div className="view-header">
          <h2 className="view-title">
            <HelpCircle className="header-icon" size={26} /> Ôn Tập
          </h2>
        </div>
        
        <div className="empty-state-container glass-panel animate-scaleUp">
          <div className="empty-illustration">
            <div className="sparkle-decoration s1"><Sparkles size={16} /></div>
            <div className="sparkle-decoration s2"><Sparkles size={12} /></div>
            <div className="empty-icon-ring">
              <HelpCircle size={48} className="empty-icon-main animate-float" />
            </div>
          </div>
          <div className="empty-text-content">
            <h3>Chưa có dữ liệu ôn tập</h3>
            <p>Bộ từ vựng bạn chọn đang trống hoặc chưa có bộ nào. Hãy nạp từ vựng từ Google Sheet để bắt đầu luyện tập trắc nghiệm nhé!</p>
          </div>
        </div>
        {renderEmptyStyles()}
      </div>
    );
  }

  // Generate the quiz session
  const startQuiz = () => {
    if (navigator.vibrate) navigator.vibrate(25);
    
    // Shuffle and slice vocabulary to get target words
    const shuffledVocab = [...vocabulary].sort(() => Math.random() - 0.5);
    const limit = Math.min(questionCount, shuffledVocab.length);
    const quizWords = shuffledVocab.slice(0, limit);

    const generatedQuestions = quizWords.map((word) => {
      // 1. Determine Question Column
      let qCol = selectedQuestionCol;
      if (qCol === 'random') {
        const cols = ['hanzi', 'pinyin', 'vietnamese', 'english'];
        qCol = cols[Math.floor(Math.random() * cols.length)];
      }

      // 2. Determine Answer Column
      let aCol = selectedAnswerCol;
      if (aCol === 'random' || aCol === qCol) {
        const remainingCols = ['hanzi', 'pinyin', 'vietnamese', 'english'].filter(c => c !== qCol);
        aCol = remainingCols[Math.floor(Math.random() * remainingCols.length)];
      }

      const questionLabel = COLUMNS.find(c => c.id === qCol).label;
      const answerLabel = COLUMNS.find(c => c.id === aCol).label;
      const questionText = word[qCol];
      const correctAnswerText = word[aCol];

      // 2.5. Determine dynamic mode for this question if quizType is 'random'
      const qMode = quizType === 'random' ? (Math.random() > 0.5 ? 'choice' : 'written') : quizType;

      // 3. Generate Multiple Choice Options if needed
      let options = [];
      if (qMode === 'choice') {
        const distractors = vocabulary
          .filter(w => w.id !== word.id && w[aCol])
          .map(w => w[aCol]);
        
        // Remove duplicates from distractors
        const uniqueDistractors = [...new Set(distractors)];
        
        // Shuffle distractors and pick 3
        const selectedDistractors = uniqueDistractors
          .sort(() => Math.random() - 0.5)
          .slice(0, 3);
        
        // Combine correct answer and distractors, then shuffle
        options = [correctAnswerText, ...selectedDistractors]
          .sort(() => Math.random() - 0.5);
      }

      return {
        word,
        qCol,
        aCol,
        questionLabel,
        answerLabel,
        questionText,
        correctAnswerText,
        options,
        qMode
      };
    });

    setQuestions(generatedQuestions);
    setCurrentIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setWrittenAnswer('');
    setIsAnswered(false);
    setGameState('active');
  };

  const handleChoiceSelect = (optionIndex, optionText) => {
    if (isAnswered) return;
    
    setSelectedAnswer(optionIndex);
    const currentQ = questions[currentIndex];
    const correct = optionText === currentQ.correctAnswerText;
    
    setIsCorrect(correct);
    setIsAnswered(true);
    
    if (correct) {
      setScore(prev => prev + 1);
      if (navigator.vibrate) navigator.vibrate([20]);
    } else {
      if (navigator.vibrate) navigator.vibrate([50, 50]);
    }
  };

  const handleWrittenSubmit = (e) => {
    e.preventDefault();
    if (isAnswered || !writtenAnswer.trim()) return;

    const currentQ = questions[currentIndex];
    const userInput = writtenAnswer.toLowerCase().trim();
    const correctInput = currentQ.correctAnswerText.toLowerCase().trim();

    // Smart comparison: check exact or if it contains key words, ignoring simple markers
    const cleanStr = (s) => s.replace(/[(),.?;]/g, '').trim();
    const correct = cleanStr(userInput) === cleanStr(correctInput);

    setIsCorrect(correct);
    setIsAnswered(true);

    if (correct) {
      setScore(prev => prev + 1);
      if (navigator.vibrate) navigator.vibrate([20]);
    } else {
      if (navigator.vibrate) navigator.vibrate([50, 50]);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setWrittenAnswer('');
      setIsAnswered(false);
    } else {
      // Quiz Completed!
      const finalPercentage = Math.round((score / questions.length) * 100);
      storage.addQuizResult({
        total: questions.length,
        correct: score,
        percentage: finalPercentage
      });
      setQuizHistory(storage.getQuizHistory());
      setGameState('completed');
      
      // If score is high, trigger confetti!
      if (finalPercentage >= 80) {
        triggerConfetti();
      }
    }
  };

  return (
    <div className="view-container animate-slideUp">
      {/* Confetti container */}
      {confetti.length > 0 && (
        <div className="confetti-container">
          {confetti.map((c) => (
            <div
              key={c.id}
              className="confetti-piece"
              style={{
                left: `${c.x}%`,
                top: `${c.y}%`,
                width: `${c.size}px`,
                height: `${c.size * 1.5}px`,
                backgroundColor: c.color,
                animationDelay: `${c.delay}s`,
                animationDuration: `${c.duration}s`,
                transform: `rotate(${c.rotation}deg)`
              }}
            />
          ))}
        </div>
      )}

      {/* SETUP STATE */}
      {gameState === 'setup' && (
        <div className="quiz-setup-panel">
          <div className="view-header">
            <h2 className="view-title">
              <HelpCircle className="header-icon" size={26} /> Ôn Tập
            </h2>
            <p className="view-subtitle">Thiết lập bài kiểm tra nhanh</p>
          </div>

          <div className="setup-options glass-panel animate-scaleUp">
            
            {/* Quiz Type Selection */}
            <div className="setup-group">
              <span className="setup-label">Chế độ kiểm tra</span>
              <div className="segmented-control">
                <button
                  className={quizType === 'choice' ? 'active' : ''}
                  onClick={() => setQuizType('choice')}
                >
                  Trắc nghiệm
                </button>
                <button
                  className={quizType === 'written' ? 'active' : ''}
                  onClick={() => setQuizType('written')}
                >
                  Tự luận
                </button>
                <button
                  className={quizType === 'random' ? 'active' : ''}
                  onClick={() => setQuizType('random')}
                >
                  Ngẫu nhiên
                </button>
              </div>
            </div>

            {/* Question count */}
            <div className="setup-group">
              <span className="setup-label">Số lượng câu hỏi</span>
              <div className="option-grid">
                {[5, 10, 20, Math.min(50, vocabulary.length)].map((count) => {
                  if (count > vocabulary.length) return null;
                  return (
                    <button
                      key={count}
                      className={`option-btn ${questionCount === count ? 'active' : ''}`}
                      onClick={() => setQuestionCount(count)}
                    >
                      {count === vocabulary.length ? 'Tất cả' : `${count} câu`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question Column */}
            <div className="setup-group">
              <span className="setup-label">Cột đề bài (Câu hỏi)</span>
              <select
                className="glass-input setup-select"
                value={selectedQuestionCol}
                onChange={(e) => setSelectedQuestionCol(e.target.value)}
              >
                <option value="random">Ngẫu nhiên (1 trong 4 cột)</option>
                {COLUMNS.map(col => (
                  <option key={col.id} value={col.id}>{col.label}</option>
                ))}
              </select>
            </div>

            {/* Answer Column */}
            <div className="setup-group">
              <span className="setup-label">Cột đáp án</span>
              <select
                className="glass-input setup-select"
                value={selectedAnswerCol}
                disabled={selectedQuestionCol === 'random'}
                onChange={(e) => setSelectedAnswerCol(e.target.value)}
              >
                <option value="random">Ngẫu nhiên (Khác cột đề bài)</option>
                {COLUMNS.map(col => {
                  // Hide selected question column to prevent matching question to answer
                  if (col.id === selectedQuestionCol) return null;
                  return <option key={col.id} value={col.id}>{col.label}</option>;
                })}
              </select>
            </div>

            {/* Start Button */}
            <button className="btn-primary start-quiz-btn" onClick={startQuiz}>
              <Play size={18} /> Bắt đầu ôn tập
            </button>
          </div>

          {/* History Section */}
          {quizHistory.length > 0 && (
            <div className="quiz-history-section animate-slideUp">
              <h3>Lịch sử lần làm gần đây:</h3>
              <div className="history-list">
                {quizHistory.slice(0, 3).map((item, idx) => (
                  <div key={item.id || idx} className="history-item glass-panel">
                    <div className="history-left">
                      <span className="history-date">
                        {new Date(item.date).toLocaleDateString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="history-details">{item.correct} / {item.total} câu đúng</span>
                    </div>
                    <div className={`history-pct ${item.percentage >= 80 ? 'high' : item.percentage >= 50 ? 'medium' : 'low'}`}>
                      {item.percentage}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ACTIVE QUIZ STATE */}
      {gameState === 'active' && questions.length > 0 && (
        <div className="active-quiz-panel">
          {/* Header indicator */}
          <div className="quiz-status-header">
            <span className="quiz-indicator">Câu hỏi {currentIndex + 1} / {questions.length}</span>
            <span className="quiz-score">Đúng: {score}</span>
          </div>

          <div className="progress-bar-track">
            <div 
              className="progress-bar-fill"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>

          {/* Question card */}
          <div className="question-display-card glass-panel animate-scaleUp">
            <span className="question-hint">Hỏi về: {questions[currentIndex].questionLabel}</span>
            <h3 className="question-text">{questions[currentIndex].questionText}</h3>
            <span className="question-target-hint">
              Yêu cầu: {questions[currentIndex].qMode === 'written' ? 'Nhập' : 'Chọn'} {questions[currentIndex].answerLabel}
            </span>
          </div>

          {/* Answer input */}
          <div className="answer-section">
            
            {/* 1. Multiple Choice */}
            {questions[currentIndex].qMode === 'choice' && (
              <div className="choice-options-grid">
                {questions[currentIndex].options.map((option, index) => {
                  let btnClass = 'choice-option-btn glass-panel';
                  if (isAnswered) {
                    const isCorrectOption = option === questions[currentIndex].correctAnswerText;
                    const isSelected = selectedAnswer === index;
                    if (isCorrectOption) {
                      btnClass += ' correct animate-scaleUp';
                    } else if (isSelected) {
                      btnClass += ' incorrect animate-shake';
                    } else {
                      btnClass += ' disabled';
                    }
                  }
                  
                  return (
                    <button
                      key={index}
                      className={btnClass}
                      onClick={() => handleChoiceSelect(index, option)}
                      disabled={isAnswered}
                    >
                      <span className="option-text">{option}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 2. Written Input */}
            {questions[currentIndex].qMode === 'written' && (
              <form onSubmit={handleWrittenSubmit} className="written-form">
                <input
                  type="text"
                  className={`glass-input written-input ${isAnswered ? (isCorrect ? 'correct' : 'incorrect animate-shake') : ''}`}
                  placeholder="Gõ đáp án của bạn..."
                  value={writtenAnswer}
                  onChange={(e) => !isAnswered && setWrittenAnswer(e.target.value)}
                  disabled={isAnswered}
                  autoFocus
                />
                
                {!isAnswered ? (
                  <button
                    type="submit"
                    className="btn-primary submit-btn"
                    disabled={!writtenAnswer.trim()}
                  >
                    Gửi đáp án
                  </button>
                ) : (
                  <div className="answer-feedback-banner glass-panel animate-scaleUp">
                    {isCorrect ? (
                      <div className="feedback-content correct">
                        <CheckCircle2 size={20} />
                        <span>Chính xác!</span>
                      </div>
                    ) : (
                      <div className="feedback-content incorrect">
                        <AlertCircle size={20} />
                        <div>
                          <p className="feedback-title">Chưa chính xác</p>
                          <p className="feedback-desc">Đáp án đúng: <strong>{questions[currentIndex].correctAnswerText}</strong></p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </form>
            )}

          </div>

          {/* Bottom Action */}
          {isAnswered && (
            <button className="btn-primary next-question-btn animate-scaleUp" onClick={handleNextQuestion}>
              {currentIndex < questions.length - 1 ? 'Câu tiếp theo' : 'Hoàn thành bài ôn'} <ArrowRight size={18} />
            </button>
          )}
        </div>
      )}

      {/* COMPLETED STATE */}
      {gameState === 'completed' && (
        <div className="quiz-completed-panel text-center animate-scaleUp">
          <div className="completed-card glass-panel">
            <div className="award-icon-wrapper animate-float">
              <Award size={48} className="award-icon" />
            </div>
            
            <h2>Hoàn Thành Ôn Tập!</h2>
            <p className="completed-subtitle">Bài học vừa hoàn tất</p>

            <div className="score-summary-grid">
              <div className="summary-block">
                <span className="block-label">Điểm số</span>
                <span className="block-val">{score} / {questions.length}</span>
              </div>
              <div className="summary-block">
                <span className="block-label">Độ chính xác</span>
                <span className="block-val accent-val">{Math.round((score / questions.length) * 100)}%</span>
              </div>
            </div>

            <div className="completion-message">
              {score === questions.length ? (
                <span className="excellent-message">Tuyệt vời! Bạn đã trả lời đúng 100% câu hỏi! 🎉</span>
              ) : score >= questions.length * 0.8 ? (
                <span>Rất tốt! Bạn ghi nhớ khá kỹ từ vựng đấy. 👍</span>
              ) : (
                <span>Hãy tiếp tục cố gắng học thêm để đạt điểm cao nhé! 💪</span>
              )}
            </div>

            <div className="completed-actions">
              <button 
                className="btn-secondary"
                onClick={() => setGameState('setup')}
              >
                <ArrowLeft size={16} /> Quay lại trang cài đặt
              </button>
              <button 
                className="btn-primary"
                onClick={startQuiz}
              >
                <RefreshCw size={16} /> Luyện tập lại
              </button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        /* Setup Style */
        .quiz-setup-panel,
        .quiz-active-container,
        .quiz-completed-panel {
          display: flex;
          flex-direction: column;
          gap: 20px;
          overflow-y: auto;
          flex: 1;
          padding-bottom: 120px;
          -webkit-overflow-scrolling: touch;
          min-height: 0;
        }

        .setup-options {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .setup-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .setup-label {
          font-size: 13px;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        /* Segmented Control */
        .segmented-control {
          display: flex;
          background: rgba(0, 0, 0, 0.25);
          padding: 4px;
          border-radius: var(--btn-radius);
          border: 1px solid var(--border-color);
        }

        [data-theme="light"] .segmented-control {
          background: rgba(255, 255, 255, 0.6);
        }

        .segmented-control button {
          flex: 1;
          background: none;
          border: none;
          color: var(--text-muted);
          padding: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          border-radius: 10px;
          transition: all 0.2s ease;
        }

        .segmented-control button.active {
          background: var(--primary);
          color: var(--text-inverse);
          box-shadow: 0 4px 10px var(--primary-glow);
        }

        /* Option Grid */
        .option-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
        }

        .option-btn {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-color);
          color: var(--text-main);
          border-radius: 10px;
          padding: 10px 0;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .option-btn.active {
          background: var(--primary-glow);
          border-color: var(--primary);
          color: var(--primary);
        }

        .setup-select {
          appearance: none;
          background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2383aba8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          background-size: 18px;
          padding-right: 40px;
        }

        .start-quiz-btn {
          margin-top: 10px;
          width: 100%;
        }

        /* History */
        .quiz-history-section {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 10px;
        }

        .quiz-history-section h3 {
          font-size: 14px;
          font-weight: 700;
          color: var(--text-main);
        }

        .history-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .history-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          border-radius: 14px;
          border-color: rgba(13, 242, 201, 0.08);
        }

        .history-left {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .history-date {
          font-size: 11px;
          color: var(--text-muted);
        }

        .history-details {
          font-size: 13px;
          font-weight: 600;
        }

        .history-pct {
          font-size: 16px;
          font-weight: 800;
        }

        .history-pct.high { color: var(--success); }
        .history-pct.medium { color: var(--warning); }
        .history-pct.low { color: var(--danger); }

        /* Active Quiz Style */
        .active-quiz-panel {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .quiz-status-header {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          font-weight: 700;
          color: var(--text-muted);
        }

        .question-display-card {
          padding: 28px 24px;
          text-align: center;
          display: flex;
          flex-direction: column;
          gap: 12px;
          border-color: rgba(13, 242, 201, 0.2);
          margin-top: 5px;
        }

        .question-hint {
          font-size: 12px;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 1.5px;
          font-weight: 600;
        }

        .question-text {
          font-family: var(--font-chinese);
          font-size: 44px;
          font-weight: 700;
          color: var(--text-main);
          text-shadow: 0 0 10px rgba(13, 242, 201, 0.15);
        }

        .question-target-hint {
          font-size: 13px;
          color: var(--primary);
          font-weight: 600;
        }

        /* Answer Grid Choice */
        .choice-options-grid {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .choice-option-btn {
          width: 100%;
          text-align: left;
          padding: 16px 20px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.03);
          border-color: rgba(255, 255, 255, 0.08);
          color: var(--text-main);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .choice-option-btn:hover:not(:disabled) {
          border-color: var(--primary-glow);
          background: rgba(13, 242, 201, 0.02);
        }

        .choice-option-btn.correct {
          background: rgba(46, 196, 182, 0.15);
          border-color: var(--success);
          color: var(--success);
          font-weight: 700;
          box-shadow: 0 0 15px var(--success-glow);
        }

        .choice-option-btn.incorrect {
          background: rgba(255, 90, 95, 0.15);
          border-color: var(--danger);
          color: var(--danger);
          font-weight: 700;
          box-shadow: 0 0 15px var(--danger-glow);
        }

        .choice-option-btn.disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .option-text {
          font-size: 15px;
          line-height: 1.4;
        }

        /* Written style */
        .written-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .written-input {
          height: 52px;
          font-size: 16px;
          border-radius: var(--btn-radius);
          text-align: center;
          font-weight: 600;
        }

        .written-input.correct {
          border-color: var(--success);
          box-shadow: 0 0 12px var(--success-glow);
          color: var(--success);
        }

        .written-input.incorrect {
          border-color: var(--danger);
          box-shadow: 0 0 12px var(--danger-glow);
          color: var(--danger);
        }

        .submit-btn {
          height: 52px;
        }

        .answer-feedback-banner {
          padding: 16px 20px;
          border-radius: 14px;
        }

        .feedback-content {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 15px;
          line-height: 1.5;
        }

        .feedback-content.correct {
          color: var(--success);
          font-weight: 700;
        }

        .feedback-content.incorrect {
          color: var(--danger);
        }

        .feedback-title {
          font-weight: 700;
          margin-bottom: 2px;
        }

        .feedback-desc {
          color: var(--text-main);
          font-size: 14px;
        }

        .next-question-btn {
          margin-top: 10px;
          width: 100%;
          height: 52px;
        }

        /* Completed Summary styling */
        .completed-card {
          padding: 36px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          border-color: rgba(13, 242, 201, 0.3);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
        }

        .award-icon-wrapper {
          width: 86px;
          height: 86px;
          border-radius: 50%;
          background: rgba(13, 242, 201, 0.1);
          border: 2px solid var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 20px var(--primary-glow);
        }

        .award-icon {
          color: var(--primary);
        }

        .completed-card h2 {
          font-family: var(--font-display);
          font-size: 24px;
          font-weight: 800;
        }

        .completed-subtitle {
          font-size: 14px;
          color: var(--text-muted);
          margin-top: -10px;
        }

        .score-summary-grid {
          display: flex;
          width: 100%;
          gap: 16px;
          margin: 10px 0;
        }

        .summary-block {
          flex: 1;
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 16px 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }

        [data-theme="light"] .summary-block {
          background: rgba(255, 255, 255, 0.5);
        }

        .block-label {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .block-val {
          font-family: var(--font-display);
          font-size: 24px;
          font-weight: 800;
          color: var(--text-main);
        }

        .block-val.accent-val {
          color: var(--primary);
          text-shadow: 0 0 10px var(--primary-glow);
        }

        .completion-message {
          font-size: 14px;
          color: var(--text-muted);
          line-height: 1.5;
          text-align: center;
          min-height: 40px;
        }

        .excellent-message {
          color: var(--primary-light);
          font-weight: 600;
        }

        .completed-actions {
          display: flex;
          flex-direction: column;
          width: 100%;
          gap: 12px;
          margin-top: 10px;
        }

        .completed-actions button {
          width: 100%;
          height: 50px;
        }

        /* Confetti pieces CSS anim */
        .confetti-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 999;
          overflow: hidden;
        }

        .confetti-piece {
          position: absolute;
          border-radius: 2px;
          animation: fall linear forwards;
        }

        @keyframes fall {
          to {
            transform: translateY(110vh) rotate(720deg);
          }
        }
      `}} />
    </div>
  );
}
