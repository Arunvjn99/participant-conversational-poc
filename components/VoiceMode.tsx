/**
 * Voice Mode Component
 * Production-grade voice-first interface for zero-UI participant portal
 * 
 * Features:
 * - Voice input (Web Speech API)
 * - Voice output (Web Speech Synthesis)
 * - Streaming text fallback
 * - Status handling (listening, thinking, speaking)
 * - Agentic AI integration
 */

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Loader2 } from 'lucide-react';

interface VoiceModeProps {
  apiUrl?: string;
  onResponse?: (response: string) => void;
  onError?: (error: Error) => void;
}

type VoiceStatus = 'idle' | 'listening' | 'thinking' | 'speaking';

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const VoiceMode: React.FC<VoiceModeProps> = ({
  apiUrl = 'http://localhost:3001',
  onResponse,
  onError,
}) => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<ConversationMessage[]>([]);
  const [currentResponse, setCurrentResponse] = useState('');
  const [isSupported, setIsSupported] = useState(false);

  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Check browser support
  useEffect(() => {
    const hasSpeechRecognition = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
    const hasSpeechSynthesis = 'speechSynthesis' in window;
    
    setIsSupported(hasSpeechRecognition && hasSpeechSynthesis);
    
    if (hasSpeechRecognition) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';
      
      recognitionRef.current.onresult = handleSpeechResult;
      recognitionRef.current.onerror = handleSpeechError;
      recognitionRef.current.onend = handleSpeechEnd;
    }
    
    if (hasSpeechSynthesis) {
      synthesisRef.current = window.speechSynthesis;
    }
  }, []);

  const handleSpeechResult = (event: any) => {
    const transcript = event.results[0][0].transcript;
    setStatus('thinking');
    processUserMessage(transcript);
  };

  const handleSpeechError = (event: any) => {
    console.error('Speech recognition error:', event.error);
    setStatus('idle');
    if (onError) {
      onError(new Error(`Speech recognition error: ${event.error}`));
    }
  };

  const handleSpeechEnd = () => {
    if (status === 'listening') {
      setStatus('idle');
    }
  };

  const startListening = () => {
    if (!recognitionRef.current) {
      if (onError) {
        onError(new Error('Speech recognition not supported'));
      }
      return;
    }

    try {
      recognitionRef.current.start();
      setStatus('listening');
    } catch (error) {
      console.error('Error starting recognition:', error);
      setStatus('idle');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setStatus('idle');
  };

  const processUserMessage = async (message: string) => {
    // Add user message to history
    const userMessage: ConversationMessage = {
      role: 'user',
      content: message,
      timestamp: new Date(),
    };
    
    setConversationHistory(prev => [...prev, userMessage]);

    try {
      // Call agentic AI API
      const response = await fetch(`${apiUrl}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          conversationHistory: conversationHistory.map(msg => ({
            role: msg.role,
            content: msg.content,
          })),
          userContext: {}, // Can be populated from app state
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      const aiResponse = data.response;

      // Add AI response to history
      const assistantMessage: ConversationMessage = {
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date(),
      };
      
      setConversationHistory(prev => [...prev, assistantMessage]);
      setCurrentResponse(aiResponse);

      // Speak the response
      if (!isMuted && synthesisRef.current) {
        speakText(aiResponse);
      } else {
        setStatus('idle');
      }

      if (onResponse) {
        onResponse(aiResponse);
      }
    } catch (error) {
      console.error('Error processing message:', error);
      setStatus('idle');
      
      // Fallback response - never fail silently
      const fallbackResponse = "I understand you're asking about your retirement plan. Based on standard 401(k) rules, I can help guide you through this. Could you repeat your question?";
      setCurrentResponse(fallbackResponse);
      
      if (!isMuted && synthesisRef.current) {
        speakText(fallbackResponse);
      } else {
        setStatus('idle');
      }
      
      if (onError) {
        onError(error as Error);
      }
    }
  };

  const speakText = (text: string) => {
    if (!synthesisRef.current || isMuted) {
      setStatus('idle');
      return;
    }

    // Stop any current speech
    synthesisRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9; // Slightly slower for clarity
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    utterance.lang = 'en-US';

    utterance.onstart = () => {
      setStatus('speaking');
    };

    utterance.onend = () => {
      setStatus('idle');
      currentUtteranceRef.current = null;
    };

    utterance.onerror = (error) => {
      console.error('Speech synthesis error:', error);
      setStatus('idle');
    };

    currentUtteranceRef.current = utterance;
    synthesisRef.current.speak(utterance);
  };

  const stopSpeaking = () => {
    if (synthesisRef.current) {
      synthesisRef.current.cancel();
    }
    setStatus('idle');
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (!isMuted) {
      stopSpeaking();
    }
  };

  const handleVoiceButtonClick = () => {
    if (status === 'listening') {
      stopListening();
    } else if (status === 'speaking') {
      stopSpeaking();
    } else if (status === 'idle') {
      startListening();
    }
  };

  if (!isSupported) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-lg">
        <p className="text-gray-600 mb-4">Voice mode requires a browser with speech recognition support.</p>
        <p className="text-sm text-gray-500">Please use Chrome, Edge, or Safari.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
      {/* Voice Orb */}
      <div className="relative mb-8">
        <button
          onClick={handleVoiceButtonClick}
          disabled={status === 'thinking'}
          className={`
            w-32 h-32 rounded-full flex items-center justify-center
            transition-all duration-300 transform
            focus:outline-none focus:ring-4 focus:ring-blue-500/50
            ${
              status === 'listening'
                ? 'bg-red-500 hover:bg-red-600 scale-110 animate-pulse'
                : status === 'speaking'
                ? 'bg-blue-500 hover:bg-blue-600 scale-105'
                : status === 'thinking'
                ? 'bg-yellow-500 cursor-wait'
                : 'bg-blue-600 hover:bg-blue-700 scale-100'
            }
            ${status === 'thinking' ? 'cursor-wait' : 'cursor-pointer'}
          `}
          aria-label={
            status === 'listening'
              ? 'Stop listening'
              : status === 'speaking'
              ? 'Stop speaking'
              : 'Start voice input'
          }
        >
          {status === 'thinking' ? (
            <Loader2 className="w-16 h-16 text-white animate-spin" />
          ) : status === 'listening' ? (
            <MicOff className="w-16 h-16 text-white" />
          ) : (
            <Mic className="w-16 h-16 text-white" />
          )}
        </button>

        {/* Pulsing ring when listening */}
        {status === 'listening' && (
          <div className="absolute inset-0 rounded-full border-4 border-red-400 animate-ping opacity-75"></div>
        )}
      </div>

      {/* Status Text */}
      <div className="text-center mb-6">
        <p className="text-lg font-semibold text-gray-800 mb-2">
          {status === 'idle' && 'Tap to speak'}
          {status === 'listening' && 'Listening...'}
          {status === 'thinking' && 'Thinking...'}
          {status === 'speaking' && 'Speaking...'}
        </p>
        {status === 'listening' && (
          <p className="text-sm text-gray-500">Say your question about your retirement plan</p>
        )}
      </div>

      {/* Current Response (Text Fallback) */}
      {currentResponse && (
        <div className="w-full max-w-2xl mb-6">
          <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Volume2 className="w-4 h-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500 mb-1">AI Response</p>
                <p className="text-gray-800 leading-relaxed">{currentResponse}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleMute}
          className={`
            p-3 rounded-full transition-colors
            ${isMuted ? 'bg-gray-200 text-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}
          `}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      {/* Conversation History (Collapsible) */}
      {conversationHistory.length > 0 && (
        <div className="w-full max-w-2xl mt-8">
          <details className="bg-gray-50 rounded-lg p-4">
            <summary className="cursor-pointer text-sm font-medium text-gray-700 mb-2">
              Conversation History ({conversationHistory.length} messages)
            </summary>
            <div className="space-y-3 mt-3">
              {conversationHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded ${
                    msg.role === 'user'
                      ? 'bg-blue-50 text-blue-900 ml-8'
                      : 'bg-white text-gray-800 mr-8 border border-gray-200'
                  }`}
                >
                  <p className="text-sm font-medium mb-1">
                    {msg.role === 'user' ? 'You' : 'AI'}
                  </p>
                  <p className="text-sm">{msg.content}</p>
                </div>
              ))}
            </div>
          </details>
        </div>
      )}
    </div>
  );
};





