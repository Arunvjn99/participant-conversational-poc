/**
 * Voice-First Retirement Assistant Component
 * Zero-UI concept with conversation interface
 */

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Loader2, Sparkles } from 'lucide-react';
import { useRetirementAssistant } from '../hooks/useRetirementAssistant';

interface RetirementAssistantProps {
  onResponse?: (response: string) => void;
  onError?: (error: Error) => void;
}

type VoiceStatus = 'idle' | 'listening' | 'thinking' | 'speaking';

export const RetirementAssistant: React.FC<RetirementAssistantProps> = ({
  onResponse,
  onError,
}) => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [suggestedResponses, setSuggestedResponses] = useState<string[]>([]);

  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const {
    sendMessage,
    isLoading,
    currentResponse,
    nextQuestion,
    conversationHistory,
    clearHistory,
    error,
  } = useRetirementAssistant({
    onResponse,
    onError,
  });

  // Initialize speech recognition and synthesis
  useEffect(() => {
    const hasSpeechRecognition =
      'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
    const hasSpeechSynthesis = 'speechSynthesis' in window;

    setIsSupported(hasSpeechRecognition && hasSpeechSynthesis);

    if (hasSpeechRecognition) {
      const SpeechRecognition =
        (window as any).webkitSpeechRecognition ||
        (window as any).SpeechRecognition;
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

    // Send initial greeting after component mounts
    setTimeout(() => {
      sendInitialGreeting();
    }, 500);
  }, []);

  // Send initial greeting - now uses LLM
  const sendInitialGreeting = async () => {
    try {
      // Use LLM for initial greeting instead of hardcoded message
      await sendMessage("Hello");
    } catch (error) {
      console.error('Error sending initial greeting:', error);
      // Fallback greeting
      const fallbackGreeting = "Hello! I'm your retirement assistant. I can help you with loans, withdrawals, contributions, enrollment, and any other retirement plan questions. What would you like to know?";
      setCurrentResponse(fallbackGreeting);
      if (!isMuted && synthesisRef.current) {
        speakText(fallbackGreeting);
      }
    }
  };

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

  // Extract suggested responses from next question
  useEffect(() => {
    if (nextQuestion) {
      // Try to extract numbers or common responses from the question
      const numbers = nextQuestion.match(/\d+/g);
      if (numbers && numbers.length > 0) {
        setSuggestedResponses(numbers.slice(0, 3));
      } else {
        // Look for common patterns
        const lower = nextQuestion.toLowerCase();
        if (lower.includes('age')) {
          setSuggestedResponses(['25', '30', '35']);
        } else if (lower.includes('contribution') || lower.includes('percent')) {
          setSuggestedResponses(['6%', '10%', '15%']);
        } else {
          setSuggestedResponses([]);
        }
      }
    } else {
      setSuggestedResponses([]);
    }
  }, [nextQuestion]);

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
    await sendMessage(message);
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

  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim() || isLoading) return;

    const message = textInput.trim();
    setTextInput('');
    setStatus('thinking');
    await processUserMessage(message);
  };

  const handleSuggestedResponseClick = async (response: string) => {
    setStatus('thinking');
    await processUserMessage(response);
  };

  // Check for API key error
  const hasApiKeyError = error?.message?.includes('API key');

  if (!isSupported) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gray-50">
        <p className="text-gray-600 mb-4">
          Voice mode requires a browser with speech recognition support.
        </p>
        <p className="text-sm text-gray-500">
          Please use Chrome, Edge, or Safari.
        </p>
      </div>
    );
  }

  // Check for connection errors
  const hasConnectionError = error?.message?.includes('Connection failed') || error?.message?.includes('Failed to fetch') || error?.message?.includes('Unable to reach server');

  if (hasConnectionError) {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gray-50">
        <div className="max-w-md bg-white rounded-lg shadow-lg p-6 border border-red-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Connection Failed
          </h2>
          <p className="text-gray-600 mb-4">
            Unable to connect to the backend server. Please make sure:
          </p>
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700 mb-4">
            <li>The backend server is running on port 3001</li>
            <li>Run: <code className="bg-gray-100 px-1 rounded">cd server && npm run dev</code></li>
            <li>Check that the server shows: <code className="bg-gray-100 px-1 rounded">🚀 Retirement AI Server running on port 3001</code></li>
            <li>Verify the API URL: <code className="bg-gray-100 px-1 rounded">{apiUrl}</code></li>
          </ol>
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-xs text-yellow-800">
              <strong>Error:</strong> {error?.message || 'Connection failed'}
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (hasApiKeyError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gray-50">
        <div className="max-w-md bg-white rounded-lg shadow-lg p-6 border border-red-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Configuration Required
          </h2>
          <p className="text-gray-600 mb-4">
            OpenAI API key not found. Please set up your API key:
          </p>
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700 mb-4">
            <li>Create a <code className="bg-gray-100 px-1 rounded">.env</code> file in the <code className="bg-gray-100 px-1 rounded">server</code> directory</li>
            <li>Add: <code className="bg-gray-100 px-1 rounded">OPENAI_API_KEY=sk-your-key-here</code></li>
            <li>Get your key from: <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">platform.openai.com</a></li>
            <li>Restart the backend server</li>
          </ol>
          <p className="text-xs text-gray-500">
            See README_RETIREMENT_ASSISTANT.md for more details.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 overflow-y-auto">
        {/* AI Visual Representation - Centered at top */}
        <div className="mb-12 mt-8">
          <div
            className={`
              w-32 h-32 rounded-full
              bg-gradient-to-br from-purple-400 via-pink-400 to-blue-400
              blur-2xl opacity-70
              transition-all duration-500
              ${
                status === 'listening'
                  ? 'scale-125 animate-pulse'
                  : status === 'speaking'
                  ? 'scale-110'
                  : status === 'thinking'
                  ? 'scale-105 animate-pulse'
                  : ''
              }
            `}
          />
        </div>

        {/* Conversation Display */}
        <div className="w-full max-w-3xl mb-8 space-y-8 flex-1 flex flex-col justify-center">
          {/* Current AI Message */}
          {currentResponse && (
            <div className="text-center px-4">
              <p className="text-3xl font-medium text-gray-900 leading-relaxed">
                {currentResponse}
              </p>
            </div>
          )}

          {/* Suggested Response Buttons */}
          {suggestedResponses.length > 0 && (
            <div className="flex flex-wrap justify-center gap-3 px-4">
              {suggestedResponses.map((response, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestedResponseClick(response)}
                  disabled={isLoading}
                  className="
                    px-8 py-3 rounded-full
                    bg-white border-2 border-gray-200
                    text-gray-700 font-medium text-lg
                    hover:border-blue-400 hover:bg-blue-50
                    transition-all duration-200
                    disabled:opacity-50 disabled:cursor-not-allowed
                    shadow-sm hover:shadow-md
                  "
                >
                  {response}
                </button>
              ))}
            </div>
          )}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex justify-center">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
          )}
        </div>

        {/* Conversation History (Scrollable) */}
        {conversationHistory.length > 1 && (
          <div className="w-full max-w-3xl mt-8 max-h-64 overflow-y-auto space-y-3 px-4">
            {conversationHistory.slice(1).map((msg, idx) => (
              <div
                key={idx}
                className={`
                  p-4 rounded-lg
                  ${
                    msg.role === 'user'
                      ? 'bg-blue-50 text-blue-900 ml-auto max-w-[80%] text-right'
                      : 'bg-white text-gray-800 mr-auto max-w-[80%] border border-gray-200'
                  }
                `}
              >
                <p className="text-sm">{msg.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Input Area (Bottom) - Fixed at bottom */}
      <div className="w-full max-w-4xl mx-auto px-4 pb-8 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-3 bg-white rounded-full shadow-lg border border-gray-200 p-2">
          {/* Voice Input Button */}
          <button
            onClick={handleVoiceButtonClick}
            disabled={status === 'thinking'}
            className={`
              w-12 h-12 rounded-full flex items-center justify-center
              transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-blue-500/50
              ${
                status === 'listening'
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : status === 'speaking'
                  ? 'bg-blue-500 hover:bg-blue-600 text-white'
                  : status === 'thinking'
                  ? 'bg-yellow-500 cursor-wait text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }
              disabled:opacity-50 disabled:cursor-not-allowed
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
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : status === 'listening' ? (
              <MicOff className="w-5 h-5" />
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </button>

          {/* Text Input */}
          <form onSubmit={handleTextSubmit} className="flex-1">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Type your question or press Enter"
              disabled={isLoading}
              className="
                w-full px-4 py-2
                text-gray-900 placeholder-gray-400
                bg-transparent border-none outline-none
                disabled:opacity-50
              "
            />
          </form>

          {/* Send Button */}
          <button
            onClick={handleTextSubmit}
            disabled={!textInput.trim() || isLoading}
            className="
              px-4 py-2 rounded-full
              bg-blue-600 text-white font-medium
              hover:bg-blue-700
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors
            "
          >
            Send
          </button>

          {/* Mute/Unmute Button */}
          <button
            onClick={toggleMute}
            className={`
              w-10 h-10 rounded-full flex items-center justify-center
              transition-colors
              ${
                isMuted
                  ? 'bg-gray-200 text-gray-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
            `}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>

          {/* Settings/Actions Button */}
          <button
            onClick={clearHistory}
            className="
              w-10 h-10 rounded-full flex items-center justify-center
              bg-gray-100 text-gray-700 hover:bg-gray-200
              transition-colors
            "
            aria-label="Clear conversation"
          >
            <Sparkles className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};





