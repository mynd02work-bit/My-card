import { db, auth } from './firebase';
import { doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';
import { storage } from './storage';

const COLLECTION_NAME = 'users';

export const syncService = {
  /**
   * Push local data to Firestore
   * @param {string} userId 
   */
  async uploadData(userId) {
    if (!userId) return;

    try {
      const data = {
        decks: storage.getDecks() || [],
        dareDecks: storage.getDareDecks() || [],
        settings: storage.getSettings() || {},
        quizHistory: storage.getQuizHistory() || [],
        updatedAt: new Date().toISOString(),
        platform: 'web/mobile'
      };

      const docRef = doc(db, COLLECTION_NAME, userId);
      await setDoc(docRef, data); 
      console.log('Sync: Data uploaded to cloud successfully');
    } catch (error) {
      console.error('Sync: Error uploading data:', error);
      throw error;
    }
  },

  /**
   * Pull data from Firestore to local
   * @param {string} userId 
   */
  async downloadData(userId) {
    if (!userId) return null;

    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const cloudData = docSnap.data();
        
        // Sync to local storage
        if (cloudData.decks) storage.saveDecks(cloudData.decks);
        if (cloudData.dareDecks) storage.saveDareDecks(cloudData.dareDecks);
        if (cloudData.settings) storage.saveSettings(cloudData.settings);
        // For history, we might want to merge, but for now simple overwrite is safer for consistency
        if (cloudData.quizHistory) {
           localStorage.setItem('flashcard_quiz_history', JSON.stringify(cloudData.quizHistory));
        }
        
        console.log('Sync: Data downloaded from cloud successfully');
        return cloudData;
      }
      return null;
    } catch (error) {
      console.error('Sync: Error downloading data:', error);
      throw error;
    }
  },

  /**
   * Listen for real-time updates from Firestore (Optional)
   * @param {string} userId 
   * @param {Function} onUpdate 
   */
  subscribeToCloudChanges(userId, onUpdate) {
    if (!userId) return null;
    
    return onSnapshot(doc(db, COLLECTION_NAME, userId), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        onUpdate(data);
      }
    });
  }
};
