const KEYS = {
  VOCABULARY: 'flashcard_vocab_list', // Legacy key
  DECKS: 'flashcard_vocab_decks',
  ACTIVE_DECK_ID: 'flashcard_active_deck_id',
  SETTINGS: 'flashcard_app_settings',
  QUIZ_HISTORY: 'flashcard_quiz_history',
  DARE_DECKS: 'custom_dare_decks'
};

const DEFAULT_SETTINGS = {
  theme: 'dark',
  ttsRate: 0.8, // Speech speed: slightly slower for better learning
  ttsEnabled: true,
  quizQuestionColumn: 'random', // 'hanzi' | 'pinyin' | 'vietnamese' | 'english' | 'random'
  quizAnswerColumn: 'random',
  quizQuestionCount: 10 // default 10 questions per quiz
};

let onDataChangeCallback = null;

export const storage = {
  /**
   * Register a callback for data changes
   */
  onDataChange(callback) {
    onDataChangeCallback = callback;
  },

  /**
   * Trigger the data change callback
   */
  _triggerChange() {
    if (onDataChangeCallback) {
      onDataChangeCallback();
    }
  },

  /**
   * Get all vocabulary decks
   * @returns {Array<object>}
   */
  getDecks() {
    try {
      // First, check if migration is needed
      const legacyVocab = localStorage.getItem(KEYS.VOCABULARY);
      let decksData = localStorage.getItem(KEYS.DECKS);
      
      if (legacyVocab && !decksData) {
        // Migrate legacy vocabulary to a default deck
        const parsedLegacy = JSON.parse(legacyVocab);
        if (parsedLegacy && parsedLegacy.length > 0) {
          const defaultDeck = {
            id: 'deck_default',
            name: 'Mặc định',
            description: 'Bộ từ vựng cũ của bạn',
            words: parsedLegacy,
            createdAt: new Date().toISOString(),
            color: '#0df2c9'
          };
          const initialDecks = [defaultDeck];
          localStorage.setItem(KEYS.DECKS, JSON.stringify(initialDecks));
          localStorage.setItem(KEYS.ACTIVE_DECK_ID, defaultDeck.id);
          // Don't remove legacy key yet to be safe, but we'll use decks from now on
          return initialDecks;
        }
      }

      return decksData ? JSON.parse(decksData) : [];
    } catch (error) {
      console.error('Lỗi khi đọc danh sách bộ từ vựng:', error);
      return [];
    }
  },

  /**
   * Save all decks
   * @param {Array<object>} decks 
   */
  saveDecks(decks) {
    try {
      localStorage.setItem(KEYS.DECKS, JSON.stringify(decks));
      this._triggerChange();
      return decks;
    } catch (error) {
      console.error('Lỗi khi lưu danh sách bộ từ vựng:', error);
      throw error;
    }
  },

  /**
   * Get active deck ID
   * @returns {string|null}
   */
  getActiveDeckId() {
    return localStorage.getItem(KEYS.ACTIVE_DECK_ID);
  },

  /**
   * Set active deck ID
   * @param {string} id 
   */
  setActiveDeckId(id) {
    localStorage.setItem(KEYS.ACTIVE_DECK_ID, id);
  },

  /**
   * Get all vocabulary items (Legacy support)
   * @returns {Array<object>}
   */
  getVocabulary() {
    // This is now legacy but we'll return words from active deck for compatibility
    const decks = this.getDecks();
    const activeId = this.getActiveDeckId();
    if (!activeId && decks.length > 0) return decks[0].words;
    const activeDeck = decks.find(d => d.id === activeId);
    return activeDeck ? activeDeck.words : [];
  },

  /**
   * Save vocabulary items (Legacy support - will update active deck)
   */
  saveVocabulary(list, append = false) {
    const decks = this.getDecks();
    let activeId = this.getActiveDeckId();
    
    if (decks.length === 0) {
      // Create a default deck if none exists
      const newDeck = {
        id: 'deck_' + Date.now(),
        name: 'Mặc định',
        description: 'Bộ từ vựng của bạn',
        words: list,
        createdAt: new Date().toISOString(),
        color: '#0df2c9'
      };
      this.saveDecks([newDeck]);
      this.setActiveDeckId(newDeck.id);
      return list;
    }

    if (!activeId) activeId = decks[0].id;

    const updatedDecks = decks.map(deck => {
      if (deck.id === activeId) {
        let newList = list;
        if (append) {
          const existingHanzi = new Set(deck.words.map(w => w.hanzi.trim()));
          const uniqueNew = list.filter(w => !existingHanzi.has(w.hanzi.trim()));
          newList = [...deck.words, ...uniqueNew];
        }
        return { ...deck, words: newList };
      }
      return deck;
    });

    this.saveDecks(updatedDecks);
    const activeDeck = updatedDecks.find(d => d.id === activeId);
    return activeDeck.words;
  },

  /**
   * Clear all vocabulary items (Legacy support - clears all decks)
   */
  clearVocabulary() {
    try {
      localStorage.removeItem(KEYS.DECKS);
      localStorage.removeItem(KEYS.ACTIVE_DECK_ID);
      localStorage.removeItem(KEYS.VOCABULARY);
      this._triggerChange();
    } catch (error) {
      console.error('Lỗi khi xóa từ vựng:', error);
    }
  },

  /**
   * Get app settings
   * @returns {object}
   */
  getSettings() {
    try {
      const data = localStorage.getItem(KEYS.SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch (error) {
      return DEFAULT_SETTINGS;
    }
  },

  /**
   * Update app settings
   * @param {object} newSettings 
   */
  saveSettings(newSettings) {
    try {
      const current = this.getSettings();
      const updated = { ...current, ...newSettings };
      localStorage.setItem(KEYS.SETTINGS, JSON.stringify(updated));
      this._triggerChange();
      return updated;
    } catch (error) {
      console.error('Lỗi khi lưu cài đặt:', error);
      return DEFAULT_SETTINGS;
    }
  },

  /**
   * Get quiz history
   * @returns {Array<object>}
   */
  getQuizHistory() {
    try {
      const data = localStorage.getItem(KEYS.QUIZ_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  },

  /**
   * Add a new quiz result to history
   * @param {object} result - { date: string, total: number, correct: number, percentage: number }
   */
  addQuizResult(result) {
    try {
      const history = this.getQuizHistory();
      const newResult = {
        id: `quiz_result_${Date.now()}`,
        date: new Date().toISOString(),
        ...result
      };
      const updatedHistory = [newResult, ...history].slice(0, 50); // Keep last 50 attempts
      localStorage.setItem(KEYS.QUIZ_HISTORY, JSON.stringify(updatedHistory));
      this._triggerChange();
      return updatedHistory;
    } catch (error) {
      console.error('Lỗi khi lưu lịch sử ôn tập:', error);
      return [];
    }
  },

  /**
   * Clear quiz history
   */
  clearQuizHistory() {
    try {
      localStorage.removeItem(KEYS.QUIZ_HISTORY);
    } catch (error) {
      console.error('Lỗi khi xóa lịch sử ôn tập:', error);
    }
  },

  /**
   * Get all custom dare decks (Games)
   * @returns {Array<object>}
   */
  getDareDecks() {
    try {
      const data = localStorage.getItem(KEYS.DARE_DECKS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Lỗi khi đọc danh sách bộ bài trò chơi:', error);
      return [];
    }
  },

  /**
   * Save all custom dare decks
   * @param {Array<object>} decks 
   */
  saveDareDecks(decks) {
    try {
      localStorage.setItem(KEYS.DARE_DECKS, JSON.stringify(decks));
      this._triggerChange();
      return decks;
    } catch (error) {
      console.error('Lỗi khi lưu danh sách bộ bài trò chơi:', error);
      throw error;
    }
  }
};
