/**
 * Voice Input Component
 * Voice-first interface with text fallback
 */

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { useAI } from './useAI';

interface VoiceInputProps {
  apiUrl?: string;
  onResponse?: (response: string) => void;
  onError?: (error: Error) => void;
  userContext?: Record<string, any>;
}

type VoiceStatus = 'idle' | 'listening' | 'thinking' | 'speaking';

export const VoiceInput: React.FC<VoiceInputProps> = ({
  apiUrl = 'http://localhost:3001',
  onResponse,
  onError,
  userContext = {},
}) => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const {
    sendMessage,
    isLoading,
    currentResponse,
    nextQuestion,
    conversationHistory,
  } = useAI({
    apiUrl,
    onResponse,
    onError,
  });

  // Initialize speech recognition and synthesis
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

  // Update status based on AI loading state
  useEffect(() => {
    if (isLoading && status === 'idle') {
      setStatus('thinking');
    } else if (!isLoading && status === 'thinking' && currentResponse) {
      // Auto-speak response if not muted
      if (!isMuted && synthesisRef.current) {
        speakText(currentResponse);
      } else {
        setStatus('idle');
      }
    }
  }, [isLoading, currentResponse, isMuted, status]);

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

  const processUserMessage = async (message: string) => {
    await sendMessage(message, userContext);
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
    } else if (status === 'idle' && !isLoading) {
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
            
            {/* Next Question */}
            {nextQuestion && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm font-medium text-gray-500 mb-1">Next Step</p>
                <p className="text-gray-700 italic">{nextQuestion}</p>
              </div>
            )}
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





