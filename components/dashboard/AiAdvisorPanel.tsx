import React, { useState } from 'react';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';

interface Message {
  id: string;
  type: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

interface AiAdvisorPanelProps {
  onSimulate?: (prompt: string) => void;
}

export const AiAdvisorPanel: React.FC<AiAdvisorPanelProps> = ({ onSimulate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');

  const quickPrompts = [
    'Simulate +2% contribution',
    'Explain my portfolio',
    'Suggest contributions',
  ];

  const getAIResponse = (userMessage: string): string => {
    const lower = userMessage.toLowerCase();
    if (lower.includes('simulate') || lower.includes('contribution')) {
      return "Based on your current balance and age, increasing your contribution by 2% could add approximately $45,000 to your retirement balance. This assumes a 6% annual return and 33 years until retirement.";
    }
    if (lower.includes('portfolio') || lower.includes('explain')) {
      return "Your portfolio is currently allocated with a moderate risk profile. You have 60% in equities and 40% in bonds, which is appropriate for your age and retirement timeline. Consider rebalancing if your allocation drifts more than 5% from target.";
    }
    if (lower.includes('suggest') || lower.includes('contribution')) {
      return "I recommend increasing your contribution to at least 8% to maximize your employer match. If you can afford it, aim for 10-15% for optimal retirement readiness. Consider using auto-increase features to gradually build up your contribution rate.";
    }
    return "I can help you understand your retirement plan, simulate different scenarios, and provide personalized recommendations. Try asking about your portfolio, contribution rates, or retirement projections.";
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      text: input,
      timestamp: new Date(),
    };

    const aiResponse: Message = {
      id: (Date.now() + 1).toString(),
      type: 'ai',
      text: getAIResponse(input),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage, aiResponse]);
    setInput('');

    if (onSimulate && input.toLowerCase().includes('simulate')) {
      onSimulate(input);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt);
    setTimeout(() => handleSend(), 100);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-[#0A2B6B] text-white rounded-full shadow-lg hover:bg-[#0A4FD9] transition-colors flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
          aria-label="Open AI advisor"
        >
          <MessageSquare size={24} />
        </button>
      )}

      {isOpen && (
        <div className="w-96 h-[600px] bg-white rounded-xl shadow-2xl border border-[#E6E9EE] flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-[#E6E9EE]">
            <div className="flex items-center gap-2">
              <Sparkles className="text-[#0A2B6B]" size={20} />
              <h3 className="font-semibold text-gray-900">AI Advisor</h3>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Close AI advisor"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-sm text-[#6B7280] py-8">
                <p className="mb-4">Ask me anything about your retirement plan!</p>
                <div className="space-y-2">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => handleQuickPrompt(prompt)}
                      className="block w-full text-left px-3 py-2 text-sm bg-[#F6F8FA] hover:bg-[#E6E9EE] rounded-lg transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.type === 'user'
                      ? 'bg-[#0A2B6B] text-white'
                      : 'bg-[#F6F8FA] text-gray-900'
                  }`}
                >
                  <p className="text-sm">{message.text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-[#E6E9EE]">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSend();
                  }
                }}
                placeholder="Ask a question..."
                className="flex-1 px-4 py-2 border border-[#E6E9EE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A2B6B]"
                aria-label="AI advisor input"
              />
              <Button
                variant="primary"
                size="sm"
                onClick={handleSend}
                ariaLabel="Send message"
              >
                <Send size={16} />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

