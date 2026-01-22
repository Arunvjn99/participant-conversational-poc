import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Send, Mic, Download, Copy, CheckCircle, Sparkles } from 'lucide-react';
import { useAiAssistant, AIQueryResult } from '../hooks/useAiAssistant';
import { assistantTokens } from '../styles/assistant-tokens';

interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  result?: AIQueryResult;
}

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

interface AiAssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
  onSimulate?: (data: Record<string, number>) => void;
  onApplyInsight?: (insight: AIQueryResult) => void;
}

export const AiAssistantPanel: React.FC<AiAssistantPanelProps> = ({
  isOpen,
  onClose,
  initialQuery = '',
  onSimulate,
  onApplyInsight,
}) => {
  const [input, setInput] = useState(initialQuery);
  const [conversations, setConversations] = useState<ConversationMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSource, setShowSource] = useState<'all' | 'ai' | 'deterministic'>('all');
  const [isRecording, setIsRecording] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const { queryAssistant, explainAnswer } = useAiAssistant();

  const handleSend = useCallback(async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ConversationMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      text: input.trim(),
      timestamp: new Date(),
    };

    setConversations((prev) => [...prev, userMessage]);
    const queryText = input.trim();
    setInput('');
    setIsLoading(true);

    // Emit analytics
    if (window && (window as any).dataLayer) {
      (window as any).dataLayer.push({
        event: 'ai.query_sent',
        query: queryText,
      });
    } else {
      console.log('Analytics: ai.query_sent', { query: queryText });
    }

    try {
      const result = await queryAssistant(queryText);

      const assistantMessage: ConversationMessage = {
        id: result.id,
        role: 'assistant',
        text: result.answer,
        timestamp: new Date(),
        result,
      };

      setConversations((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('AI query failed:', error);
      const errorMessage: ConversationMessage = {
        id: `error_${Date.now()}`,
        role: 'assistant',
        text: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setConversations((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, queryAssistant]);

  // Load conversations from localStorage
  useEffect(() => {
    if (isOpen) {
      const stored = localStorage.getItem('ai_transcripts_v1');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setConversations(
            parsed.map((msg: any) => ({
              ...msg,
              timestamp: new Date(msg.timestamp),
            }))
          );
        } catch (e) {
          console.error('Failed to load transcripts:', e);
        }
      }

      // Set initial query if provided
      if (initialQuery && initialQuery.trim()) {
        setInput(initialQuery);
      }

      // Focus input when panel opens
      setTimeout(() => {
        inputRef.current?.focus();
        // Auto-submit initial query after a short delay
        if (initialQuery && initialQuery.trim()) {
          setTimeout(() => {
            handleSend();
          }, 300);
        }
      }, 100);
    }
  }, [isOpen, initialQuery, handleSend]);

  // Save conversations to localStorage
  useEffect(() => {
    if (conversations.length > 0) {
      localStorage.setItem('ai_transcripts_v1', JSON.stringify(conversations));
    }
  }, [conversations]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations, isLoading]);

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
        setInput(transcript);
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSimulate = (result: AIQueryResult) => {
    if (result.numbers && onSimulate) {
      onSimulate(result.numbers);

      // Emit analytics
      if (window && (window as any).dataLayer) {
        (window as any).dataLayer.push({
          event: 'ai.simulate_called',
          answerId: result.id,
        });
      } else {
        console.log('Analytics: ai.simulate_called', { answerId: result.id });
      }
    }
  };

  const handleSaveInsight = (result: AIQueryResult) => {
    if (onApplyInsight) {
      onApplyInsight(result);
    }

    // Emit analytics
    if (window && (window as any).dataLayer) {
      (window as any).dataLayer.push({
        event: 'ai.insight_saved',
        answerId: result.id,
      });
    } else {
      console.log('Analytics: ai.insight_saved', { answerId: result.id });
    }
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleDownload = () => {
    const content = conversations
      .map((msg) => {
        const timestamp = msg.timestamp.toLocaleString();
        return `[${timestamp}] ${msg.role === 'user' ? 'You' : 'AI'}: ${msg.text}`;
      })
      .join('\n\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-conversation-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredConversations = conversations.filter((msg) => {
    if (showSource === 'all') return true;
    if (showSource === 'ai') return msg.result?.provenance === 'llm';
    if (showSource === 'deterministic') return msg.result?.provenance === 'deterministic';
    return true;
  });

  const getProvenanceBadge = (provenance?: string) => {
    if (!provenance) return null;

    const colors = {
      deterministic: 'bg-blue-100 text-blue-700 border-blue-200',
      llm: 'bg-purple-100 text-purple-700 border-purple-200',
      hybrid: 'bg-green-100 text-green-700 border-green-200',
    };

    return (
      <span
        className={`text-xs font-medium px-2 py-0.5 rounded-full border ${colors[provenance as keyof typeof colors] || colors.llm}`}
      >
        {provenance === 'deterministic' ? 'Calculated' : provenance === 'llm' ? 'AI Generated' : 'Hybrid'}
      </span>
    );
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[59] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        className="fixed top-0 right-0 h-full w-full md:w-[480px] bg-white/95 backdrop-blur-xl shadow-[0_12px_36px_rgba(11,88,255,0.06)] z-[60] flex flex-col border-l border-gray-200 animate-[slideInRight_280ms_ease]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="assistant-panel-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-[#E9F3FF] to-[#F0FFF4]">
          <div className="flex items-center gap-2">
            <Sparkles className="text-[#0A2B6B]" size={20} />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={showSource}
              onChange={(e) => setShowSource(e.target.value as any)}
              className="text-xs px-2 py-1 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-[#0A2B6B] focus:outline-none"
              aria-label="Filter by source type"
            >
              <option value="all">All</option>
              <option value="ai">AI Only</option>
              <option value="deterministic">Calculated</option>
            </select>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/80 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
              aria-label="Close assistant panel"
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>
        </div>

        {/* Search Input (Top) */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <input
              ref={inputRef as any}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown as any}
              placeholder="Ask about your plan, e.g., 'How much will I have at 65?'"
              className="w-full pl-4 pr-24 py-3 bg-white border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] outline-none text-[#111827] transition-all"
              aria-label="Search input"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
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
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="p-2 bg-[#0A2B6B] text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral/30">
          {filteredConversations.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Sparkles size={48} className="mx-auto mb-4 text-gray-300" />
              <p className="text-sm mb-2">Start a conversation to see responses here.</p>
              <p className="text-xs text-gray-400">Try asking about plan types, contributions, or investment options!</p>
            </div>
          )}

          {filteredConversations.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl p-4 shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-[#0A2B6B] text-white rounded-br-none'
                    : 'bg-white text-gray-900 border border-gray-200 rounded-bl-none'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs opacity-70">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {msg.result && getProvenanceBadge(msg.result.provenance)}
                </div>
                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>

                {msg.result && msg.role === 'assistant' && (
                  <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-200">
                    {msg.result.numbers && (
                      <button
                        onClick={() => handleSimulate(msg.result!)}
                        className="text-xs px-3 py-1.5 bg-[#0A2B6B]/10 text-[#0A2B6B] rounded-lg hover:bg-[#0A2B6B]/20 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                      >
                        Simulate
                      </button>
                    )}
                    <button
                      onClick={() => handleSaveInsight(msg.result!)}
                      className="text-xs px-3 py-1.5 bg-[#00B37E]/10 text-[#00B37E] rounded-lg hover:bg-[#00B37E]/20 transition-colors focus:outline-none focus:ring-2 focus:ring-[#00B37E] focus:ring-offset-2"
                    >
                      Save Insight
                    </button>
                    <button
                      onClick={() => handleCopy(msg.text, msg.id)}
                      className="text-xs px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 flex items-center gap-1"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <CheckCircle size={14} /> Copied
                        </>
                      ) : (
                        <>
                          <Copy size={14} /> Copy
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 rounded-bl-none">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-[#0A2B6B] rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-[#0A2B6B] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-[#0A2B6B] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestions - Show popular questions when no messages, or follow-ups when there are messages */}
        <div className="px-4 py-3 border-t border-gray-200 bg-white">
          {conversations.length === 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-gray-500 mb-2">Popular questions:</p>
              <div className="flex flex-wrap gap-2">
                {[
                  'What is a Roth 401(k)?',
                  'How much should I contribute?',
                  'What are my investment options?',
                  'What is employer match?',
                  'Should I choose Roth or Traditional?',
                ].map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={async () => {
                      setInput(suggestion);
                      // Auto-submit after setting input
                      await new Promise(resolve => setTimeout(resolve, 50));
                      const userMessage: ConversationMessage = {
                        id: `user_${Date.now()}`,
                        role: 'user',
                        text: suggestion,
                        timestamp: new Date(),
                      };
                      setConversations((prev) => [...prev, userMessage]);
                      setIsLoading(true);
                      
                      // Emit analytics
                      if (window && (window as any).dataLayer) {
                        (window as any).dataLayer.push({
                          event: 'ai.query_sent',
                          query: suggestion,
                        });
                      } else {
                        console.log('Analytics: ai.query_sent', { query: suggestion });
                      }

                      try {
                        const result = await queryAssistant(suggestion);
                        const assistantMessage: ConversationMessage = {
                          id: result.id,
                          role: 'assistant',
                          text: result.answer,
                          timestamp: new Date(),
                          result,
                        };
                        setConversations((prev) => [...prev, assistantMessage]);
                      } catch (error) {
                        console.error('AI query failed:', error);
                        const errorMessage: ConversationMessage = {
                          id: `error_${Date.now()}`,
                          role: 'assistant',
                          text: 'Sorry, I encountered an error. Please try again.',
                          timestamp: new Date(),
                        };
                        setConversations((prev) => [...prev, errorMessage]);
                      } finally {
                        setIsLoading(false);
                        setInput('');
                      }
                    }}
                    className="text-xs px-3 py-1.5 rounded-full bg-white border border-gray-200 text-[#0A2B6B] hover:bg-blue-50 hover:border-[#0A2B6B] transition-all focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {['Explain more', 'Compare scenarios', 'What else can you help with?'].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setInput(suggestion)}
                  className="px-3 py-1.5 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 whitespace-nowrap transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer Input */}
        <div className="p-4 border-t border-gray-200 bg-white">
          <div className="relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your question... (Enter to send, Shift+Enter for new line)"
              rows={2}
              className="w-full pl-4 pr-24 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] outline-none text-[#111827] resize-none transition-all"
              aria-label="Message input"
            />
            <div className="absolute right-2 bottom-2 flex items-center gap-1">
              <button
                onClick={handleVoiceInput}
                className={`p-2 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 ${
                  isRecording
                    ? 'bg-red-100 text-red-600 animate-pulse'
                    : 'hover:bg-gray-200 text-gray-600'
                }`}
                aria-label={isRecording ? 'Stop recording' : 'Start voice input'}
              >
                <Mic size={18} />
              </button>
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="p-2 bg-[#0A2B6B] text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
            <button
              onClick={handleDownload}
              className="text-xs text-gray-600 hover:text-gray-900 flex items-center gap-1 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 rounded"
            >
              <Download size={14} />
              Download conversation
            </button>
            <p className="text-xs text-gray-500 italic">
              AI provides educational guidance only — not tax/legal advice.
            </p>
          </div>
        </div>
      </div>

    </>
  );
};

