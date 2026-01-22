import React from 'react';
import ReactDOM from 'react-dom/client';
import VoiceAssistant from './components/VoiceAssistant';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <VoiceAssistant />
  </React.StrictMode>
);
