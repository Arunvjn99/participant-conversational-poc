import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Sparkles, Search, Mic, X, ChevronDown, ChevronUp, Settings } from 'lucide-react';
import { useAiAssistant } from '../hooks/useAiAssistant';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { assistantTokens } from '../styles/assistant-tokens';
import { AIQueryResult } from '../hooks/useAiAssistant';

// Extend Window interface for Speech Recognition
declare global {
  interface Window {
    webkitSpeechRecognition: any;
  }
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: (event: any) => void;
  onerror: (event: any) => void;
  onend: () => void;
}

interface CentralAiSearchProps {
  onSimulate?: (data: Record<string, number>) => void;
  onApplyInsight?: (insight: AIQueryResult) => void;
}

type ViewMode = 'pill' | 'searchBar' | 'panel';

export const CentralAiSearch: React.FC<CentralAiSearchProps> = ({
  onSimulate,
  onApplyInsight,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('pill');
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const [isRecording, setIsRecording] = useState(false);
  const [preference, setPreference] = useState<'panel' | 'searchBar'>('searchBar');
  const [showSettings, setShowSettings] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const { getSuggestions } = useAiAssistant();

  // Load preference from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('ai_search_preference');
    if (stored === 'searchBar') {
      setPreference(stored);
    }
    // Force searchBar if panel was previously selected
    if (stored === 'panel') {
      setPreference('searchBar');
      localStorage.setItem('ai_search_preference', 'searchBar');
    }
  }, []);

  // Save preference to localStorage
  useEffect(() => {
    localStorage.setItem('ai_search_preference', preference);
  }, [preference]);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setQuery(transcript);
        setIsRecording(false);
      };

      recognitionRef.current.onerror = () => {
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onOpen: () => {
      if (viewMode === 'pill') {
        setViewMode('searchBar');
        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 100);
      }
    },
    onClose: () => {
      if (viewMode !== 'pill') {
        setViewMode('pill');
        setQuery('');
        setShowSuggestions(false);
      }
    },
    isOpen: viewMode !== 'pill',
    enabled: true,
  });

  // Focus search input when searchBar opens
  useEffect(() => {
    if (viewMode === 'searchBar') {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [viewMode]);

  // Debounced suggestions fetch
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (query.trim() && viewMode === 'searchBar') {
      debounceTimerRef.current = setTimeout(async () => {
        const results = await getSuggestions(query);
        setSuggestions(results);
        setShowSuggestions(true);
        setSelectedSuggestionIndex(-1);
      }, 300);
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [query, viewMode, getSuggestions]);

  const handlePillClick = () => {
    setViewMode('searchBar');

    // Emit analytics
    if (window && (window as any).dataLayer) {
      (window as any).dataLayer.push({
        event: 'ai.open',
        source: 'pill',
        mode: 'searchBar',
      });
    } else {
      console.log('Analytics: ai.open', { source: 'pill', mode: 'searchBar' });
    }

    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
  };

  const handleSearchBarClick = () => {
    // No longer needed - panel mode removed
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSuggestionIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSuggestionIndex((prev) => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedSuggestionIndex >= 0 && suggestions[selectedSuggestionIndex]) {
        handleSuggestionSelect(suggestions[selectedSuggestionIndex]);
      } else if (query.trim()) {
        handleQuerySubmit();
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      if (viewMode === 'searchBar') {
        setViewMode('pill');
        setQuery('');
      }
    }
  };

  const handleSuggestionSelect = (suggestion: string) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    // Keep searchBar open instead of switching to panel

    // Emit analytics
    if (window && (window as any).dataLayer) {
      (window as any).dataLayer.push({
        event: 'ai.suggestion_click',
        suggestion,
      });
    } else {
      console.log('Analytics: ai.suggestion_click', { suggestion });
    }
  };

  const handleQuerySubmit = () => {
    if (query.trim()) {
      // Keep searchBar open instead of switching to panel
      setShowSuggestions(false);
    }
  };

  const handleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert('Voice input is not supported in your browser.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setIsRecording(true);
      recognitionRef.current.start();
    }
  };

  const handleClose = () => {
    setViewMode('pill');
    setQuery('');
    setShowSuggestions(false);
  };

  // Scroll selected suggestion into view
  useEffect(() => {
    if (selectedSuggestionIndex >= 0 && suggestionsRef.current) {
      const selectedElement = suggestionsRef.current.children[selectedSuggestionIndex] as HTMLElement;
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [selectedSuggestionIndex]);

  return (
    <>
      {/* Floating Pill */}
      {viewMode === 'pill' && (
        <button
          onClick={handlePillClick}
          className="fixed bottom-8 right-8 w-12 h-12 bg-white/95 backdrop-blur-sm rounded-full shadow-[0_4px_16px_rgba(11,88,255,0.12)] flex items-center justify-center text-[#0A2B6B] hover:shadow-[0_8px_24px_rgba(11,88,255,0.18)] hover:-translate-y-0.5 transition-all duration-200 z-[50] focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
          aria-label="Open Assistant"
        >
          <Sparkles size={24} />
        </button>
      )}

      {/* Expanded Search Bar */}
      {viewMode === 'searchBar' && (
        <div
          className="fixed top-4 left-1/2 -translate-x-1/2 w-full max-w-[880px] z-[40] px-4"
          role="search"
          aria-label="Assistant Search"
        >
          <div
            className="bg-white/95 backdrop-blur-sm rounded-xl shadow-[0_12px_36px_rgba(11,88,255,0.06)] border border-gray-200 p-2"
            style={{
              background: assistantTokens.colors.background,
            }}
          >
            <div className="relative flex items-center">
              <Search className="absolute left-4 text-gray-400" size={20} />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={handleInputChange}
                onKeyDown={handleInputKeyDown}
                onFocus={() => setShowSuggestions(suggestions.length > 0)}
                onClick={handleSearchBarClick}
                placeholder="Ask about your plan, e.g., 'How much will I have at 65?'"
                className="w-full pl-12 pr-32 py-3 bg-transparent border-none outline-none text-[#111827] placeholder:text-gray-400"
                aria-autocomplete="list"
                aria-expanded={showSuggestions}
                aria-controls="suggestions-list"
              />
              <div className="absolute right-2 flex items-center gap-1">
                <button
                  onClick={handleVoiceInput}
                  className={`p-2 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 ${
                    isRecording
                      ? 'bg-red-100 text-red-600 animate-pulse'
                      : 'hover:bg-gray-100 text-gray-600'
                  }`}
                  aria-label={isRecording ? 'Stop recording' : 'Start voice input'}
                >
                  <Mic size={18} />
                  {isRecording && (
                    <span className="absolute inset-0 rounded-lg border-2 border-red-500 animate-ping opacity-75"></span>
                  )}
                </button>
                <div className="relative">
                  <button
                    onClick={() => setShowSettings(!showSettings)}
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                    aria-label="Settings"
                    aria-expanded={showSettings}
                  >
                    <Settings size={18} />
                  </button>
                  {showSettings && (
                    <div className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 p-2 z-10">
                      <button
                        onClick={() => {
                          setPreference('searchBar');
                          setShowSettings(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                          preference === 'searchBar'
                            ? 'bg-blue-50 text-[#0A2B6B]'
                            : 'hover:bg-gray-50 text-gray-700'
                        }`}
                      >
                        Expand top-bar
                      </button>
                    </div>
                  )}
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                  aria-label="Close search"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div
                ref={suggestionsRef}
                id="suggestions-list"
                className="mt-2 max-h-64 overflow-y-auto border-t border-gray-200"
                role="listbox"
                aria-label="Search suggestions"
              >
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionSelect(suggestion)}
                    className={`w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-inset ${
                      index === selectedSuggestionIndex ? 'bg-blue-50' : ''
                    }`}
                    role="option"
                    aria-selected={index === selectedSuggestionIndex}
                  >
                    <div className="flex items-center gap-2">
                      <Search size={16} className="text-gray-400" />
                      <span className="text-sm text-gray-900">{suggestion}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Assistant Panel - Removed */}
    </>
  );
};

