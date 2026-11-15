import { createContext, useState, useCallback } from 'react';

export const MessageContext = createContext();

export function MessageProvider({ children }) {
  const [messages, setMessages] = useState([]);

  const addMessage = useCallback((type, message) => {
    const id = Date.now();
    setMessages(prev => [...prev, { id, type, message }]);
    return id;
  }, []);

  const removeMessage = useCallback((id) => {
    setMessages(prev => prev.filter(msg => msg.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setMessages([]);
  }, []);

  const setSuccess = useCallback((message) => {
    return addMessage('success', message);
  }, [addMessage]);

  const setError = useCallback((message) => {
    return addMessage('error', message);
  }, [addMessage]);

  const value = {
    messages,
    setSuccess,
    setError,
    removeMessage,
    clearAll
  };

  return (
    <MessageContext.Provider value={value}>
      {children}
    </MessageContext.Provider>
  );
}
