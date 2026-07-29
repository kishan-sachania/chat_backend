import React from 'react';
import { ChatProvider, useChat } from './context/ChatContext';
import { ChatLayout } from './components/ChatLayout';
import { AuthScreen } from './components/Auth/AuthScreen';

const AppContent: React.FC = () => {
  const { isAuthenticated } = useChat();
  return isAuthenticated ? <ChatLayout /> : <AuthScreen />;
};

export const App: React.FC = () => {
  return (
    <ChatProvider>
      <AppContent />
    </ChatProvider>
  );
};

export default App;
