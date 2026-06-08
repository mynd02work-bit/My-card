import React, { createContext, useContext, useState, useCallback } from 'react';
import Notification from '../components/Notification';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [notification, setNotification] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setNotification({ message, type, isModal: false });
  }, []);

  const showAlert = useCallback((message, type = 'info') => {
    setNotification({ message, type, isModal: true });
  }, []);

  const showConfirm = useCallback((message, onConfirm, confirmText, cancelText) => {
    setNotification({ 
      message, 
      type: 'confirm', 
      isModal: true, 
      onConfirm, 
      confirmText, 
      cancelText 
    });
  }, []);

  const closeNotification = useCallback(() => {
    setNotification(null);
  }, []);

  return (
    <NotificationContext.Provider value={{ showToast, showAlert, showConfirm }}>
      {children}
      {notification && (
        <Notification 
          {...notification} 
          onClose={closeNotification} 
        />
      )}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}
