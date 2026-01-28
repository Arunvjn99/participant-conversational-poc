import React, { useState, useRef, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";
import {
  createInitialEnrollmentState,
  getEnrollmentResponse,
  EnrollmentState,
} from "../agents/planEnrollmentAgent";
import {
  EnrollmentDecisionBlock,
  EnrollmentReviewSummaryCard,
  ENROLLMENT_FRAMING,
} from "./EnrollmentDecisionUI";
import { ManualInvestmentBlock, MANUAL_FRAMING } from "./ManualInvestmentUI";
import {
  createInitialLoanState,
  getLoanResponse,
  LoanState,
} from "../agents/loanApplicationAgent";
import {
  createInitialWithdrawalState,
  getWithdrawalResponse,
  WithdrawalState,
} from "../agents/withdrawalInfoAgent";
import {
  createInitialVestingState,
  getVestingResponse,
  VestingState,
} from "../agents/vestingInfoAgent";

// Type declarations for Speech Recognition API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

/**
 * Resolve SpeechRecognition constructor. Use window.SpeechRecognition || window.webkitSpeechRecognition.
 * Not initialized on mount—only used inside startVoiceInput() on explicit user click.
 */
const getSpeechRecognition = (): typeof window.SpeechRecognition | null => {
  if (typeof window === 'undefined') return null;
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  return Ctor || null;
};

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

/**
 * Active Mode Type
 * 
 * Determines which mode the assistant is currently in:
 * - NONE: No active scripted flow, can use Gemini for general questions
 * - LOAN: Active loan application flow (deterministic, no Gemini)
 * - ENROLLMENT: Active enrollment flow (deterministic, no Gemini)
 * - WITHDRAWAL: Active withdrawal-info flow (deterministic, informational only, no Gemini)
 * 
 * Why scripted flows must remain deterministic:
 * - Enrollment and loan flows have strict regulatory requirements
 * - Must collect specific information in a fixed order
 * - Cannot allow AI to skip steps or modify workflow
 * - Ensures compliance and data accuracy
 */
type ActiveMode = 'NONE' | 'LOAN' | 'ENROLLMENT' | 'WITHDRAWAL' | 'VESTING';

export default function VoiceAssistant() {
  const [listening, setListening] = useState(false);
  const [userText, setUserText] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hi, I'm your retirement assistant. How can I help you?",
      timestamp: new Date()
    }
  ]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Suggested questions (reduced to 4)
  const suggestedQuestions = [
    "I want to enroll",
    "I want to apply for a loan",
    "How much can I withdraw?",
    "What is my vested balance?"
  ];

  /** Current SpeechRecognition instance. Created only in startVoiceInput (user click), never on mount. */
  const recognitionRef = useRef<any>(null);
  const hasSpokenGreetingRef = useRef(false);
  
  // Enrollment agent state
  const [enrollmentState, setEnrollmentState] = useState<EnrollmentState | null>(null);
  const [isEnrolling, setIsEnrolling] = useState(false);
  
  // Loan application agent state
  const [loanState, setLoanState] = useState<LoanState | null>(null);
  const [isApplyingForLoan, setIsApplyingForLoan] = useState(false);
  const [pendingLoanConfirmation, setPendingLoanConfirmation] = useState(false);
  
  // Withdrawal info agent state (informational only; no amounts or advice)
  const [withdrawalState, setWithdrawalState] = useState<WithdrawalState | null>(null);

  // Vesting info agent state (guided educational script)
  const [vestingState, setVestingState] = useState<VestingState | null>(null);
  
  /**
   * Active Mode State
   * 
   * Tracks which deterministic flow is active (if any).
   * This ensures scripted flows always take priority over Gemini.
   * 
   * Why Gemini is fallback-only:
   * - Scripted flows (enrollment, loan) must remain deterministic
   * - Gemini cannot modify application state or skip steps
   * - Only use Gemini when no scripted flow is active
   */
  const getActiveMode = (): ActiveMode => {
    if (isApplyingForLoan) return 'LOAN';
    if (isEnrolling) return 'ENROLLMENT';
    if (withdrawalState) return 'WITHDRAWAL';
    if (vestingState) return 'VESTING';
    return 'NONE';
  };

  /** Start the guided vesting script from the quick-action chip. */
  const startVestedBalanceFlow = () => {
    // Optional plan data hook (placeholder: wire real plan data when available)
    const planData = undefined;
    const initial = createInitialVestingState(planData);
    const response = getVestingResponse(initial, "start");
    setVestingState(response.nextState);

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: response.message,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, assistantMessage]);
    setTimeout(() => speak(response.message), 400);
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const speak = (text: string) => {
    console.log('🔊 speak() called with text:', text);
    
    if (!('speechSynthesis' in window)) {
      console.warn('❌ Speech synthesis not supported');
      return;
    }

    if (!text || text.trim().length === 0) {
      console.warn('⚠️ Empty text provided to speak function');
      return;
    }

    try {
      console.log('🛑 Canceling any ongoing speech...');
      // Cancel any ongoing speech to prevent overlap
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      
      // Small delay to ensure cancellation is processed
      setTimeout(() => {
        try {
          console.log('⏳ Calling speakWithDelay...');
          speakWithDelay(text);
        } catch (error) {
          console.error('❌ Error in delayed speak:', error);
        }
      }, 100);
    } catch (error) {
      console.error('❌ Error canceling speech:', error);
    }
  };

  const speakWithDelay = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0; // Normal speed
    utterance.pitch = 1.1; // Slightly higher pitch for female voice
    utterance.volume = 1;
    utterance.lang = "en-US";
    
    // Function to set voice and speak
    const speakWithVoice = () => {
      try {
        const voices = window.speechSynthesis.getVoices();
      
      if (voices.length === 0) {
        // Wait for voices to load
        window.speechSynthesis.addEventListener('voiceschanged', speakWithVoice, { once: true });
        return;
      }
      
      // Prioritized list of female voice names (common across platforms)
      const femaleVoiceNames = [
        'samantha', 'karen', 'susan', 'victoria', 'zira', 'samantha premium',
        'karen premium', 'susan premium', 'victoria premium', 'zira premium',
        'samantha enhanced', 'karen enhanced', 'susan enhanced', 'victoria enhanced',
        'samantha (enhanced)', 'karen (enhanced)', 'susan (enhanced)', 'victoria (enhanced)',
        'samantha (premium)', 'karen (premium)', 'susan (premium)', 'victoria (premium)',
        'female', 'woman', 'alex', 'fiona', 'tessa', 'veena', 'nicole', 'linda'
      ];
      
      // Try to find a female voice with multiple strategies
      let femaleVoice = voices.find(voice => 
        femaleVoiceNames.some(name => voice.name.toLowerCase().includes(name.toLowerCase()))
      );
      
      // Fallback: check for gender property if available
      if (!femaleVoice) {
        femaleVoice = voices.find(voice => 
          voice.lang.startsWith('en') && 
          ((voice as any).gender === 'female' || (voice as any).gender === 'Female')
        );
      }
      
      // Fallback: try to find English voices that sound more feminine
      // (typically voices with higher index numbers or specific names)
      if (!femaleVoice) {
        const englishVoices = voices.filter(voice => voice.lang.startsWith('en'));
        // Try voices that are not the first/default one (often default is male)
        if (englishVoices.length > 1) {
          femaleVoice = englishVoices[1]; // Second voice is often female
        } else if (englishVoices.length > 0) {
          femaleVoice = englishVoices[0];
        }
      }
      
      if (femaleVoice) {
        utterance.voice = femaleVoice;
        console.log('Using female voice:', femaleVoice.name);
      } else {
        console.warn('No female voice found, using default');
      }
      
      // Error handling
      utterance.onerror = (event: any) => {
        console.error('Speech synthesis error:', event);
        setIsSpeaking(false);
        
        // Try to recover from common errors
        if (event.error === 'interrupted' || event.error === 'canceled') {
          console.log('Speech was interrupted or canceled, this is normal');
        } else if (event.error === 'synthesis-failed') {
          console.warn('Speech synthesis failed, but continuing...');
        } else {
          console.warn('Speech synthesis error:', event.error, '- continuing without voice');
        }
      };
      
      utterance.onstart = () => {
        setIsSpeaking(true);
        console.log('Speech started successfully');
      };
      
      utterance.onend = () => {
        console.log('Speech ended successfully');
        setIsSpeaking(false);
      };
      
      try {
        console.log('🎤 Calling window.speechSynthesis.speak()...');
        console.log('Utterance text:', utterance.text);
        console.log('Utterance voice:', utterance.voice?.name || 'default');
        window.speechSynthesis.speak(utterance);
        console.log('✅ speak() called successfully');
      } catch (error) {
        console.error('❌ Failed to start speech synthesis:', error);
        setIsSpeaking(false);
      }
    } catch (error) {
      console.error('Error in speakWithVoice:', error);
      setIsSpeaking(false);
    }
    };
    
    // Start speaking
    speakWithVoice();
  };

  // Keep messages in view (no scrolling, just ensure visibility)
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages]);

  // Check if user wants to start enrollment
  const checkEnrollmentIntent = (input: string): boolean => {
    const text = input.toLowerCase();
    return /enroll|start enrollment|begin enrollment|sign up|join the plan|new enrollment/i.test(text);
  };

  // Check if user wants withdrawal info ("How much can I withdraw?"). Informational only; no amounts or advice.
  const checkWithdrawalIntent = (input: string): boolean => {
    const text = input.toLowerCase().trim();
    return (
      /how much can i withdraw/i.test(text) ||
      /withdraw from (my )?401k?/i.test(text) ||
      /withdrawal (info|rules|options)/i.test(text) ||
      /(can i |may i )?withdraw/i.test(text) ||
      /(what are|tell me about) (the )?withdrawal/i.test(text)
    );
  };

  // Check if user wants to start loan application (direct or indirect).
  // Indirect phrases (e.g. "access my 401k money") still require explicit confirmation
  // Check if user wants to start loan application
  // Returns { isDirect: true } for explicit intents (can start immediately)
  // Returns { isIndirect: true } for indirect phrases (requires confirmation)
  // Indirect phrases like "borrow from my retirement" require explicit confirmation
  // before starting the loan flow to ensure user intent is clear.
  const checkLoanIntent = (input: string): { isDirect: boolean; isIndirect: boolean } => {
    const text = input.toLowerCase();
    const direct = /apply for loan|start loan|loan application|want to borrow|need a loan|get a loan|i want a loan|i need a loan|i want to apply for a loan/i;
    const indirect = /borrow from my retirement|access my 401k|access my 401k money|need cash urgently|borrow from 401k|get money from 401k|get money from my 401k|take money from my 401k|use my 401k|access retirement|borrow from retirement/i;
    return {
      isDirect: direct.test(text),
      isIndirect: indirect.test(text),
    };
  };

  /**
   * Call Gemini API - Fallback Only
   * 
   * This function is ONLY called when activeMode === 'NONE'.
   * It provides informational responses for general retirement questions.
   * 
   * Why Gemini is fallback-only:
   * - Scripted flows (enrollment, loan) must remain deterministic
   * - Gemini cannot modify application state or interfere with workflows
   * - Only use Gemini when no scripted flow is active
   * 
   * System prompt restrictions:
   * - No financial advice
   * - No transaction guidance
   * - Only high-level informational questions
   */
  const callGeminiAPI = async (input: string, conversationHistory: Message[]): Promise<string> => {
    // Use provided Gemini API key, with fallback to environment variable
    const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || 'AIzaSyD1DwNBYcgL8Yxw2_iV4LLX2WaURuXZiws';
    
    console.log('🤖 Calling Gemini API (fallback mode)');
    console.log('🔑 API key exists:', !!apiKey);
    
    // If no API key, use fallback
    if (!apiKey) {
      console.warn('⚠️ API key not found. Using fallback responses.');
      const fallback = fallbackRetirementBrain(input, conversationHistory);
      console.log('📝 Fallback response:', fallback);
      return fallback;
    }

    try {
      // Initialize Gemini AI
      const ai = new GoogleGenAI({ apiKey });
      const model = (import.meta as any).env?.VITE_GEMINI_MODEL || 'gemini-2.0-flash-exp';

      // Build conversation history for Gemini
      const history = conversationHistory.slice(-6).map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      }));

      // Strict system prompt - informational only, no advice or transactions
      const chat = ai.chats.create({
        model: model,
        config: {
          systemInstruction: `You are a retirement information assistant for a US 401(k) participant portal.

CRITICAL RESTRICTIONS:
- Do NOT provide financial advice
- Do NOT guide transactions or applications
- Answer ONLY high-level informational questions
- Do NOT modify application state
- Do NOT suggest skipping steps in any process

ALLOWED:
- Explain retirement concepts (401(k), Roth, vesting, etc.)
- Provide general information about IRS rules and limits
- Answer "what is" or "how does" questions
- Explain terminology

NOT ALLOWED:
- Financial advice ("should I", "is it good", "recommend")
- Transaction guidance ("apply now", "skip this step")
- Modifying workflows or processes
- Suggesting alternatives to required steps

Keep responses SHORT and CRISP: Maximum 2-3 sentences (under 50 words).
Focus ONLY on US retirement topics.`
        },
        history: history
      });

      // Send message and get response
      const result = await chat.sendMessage({ message: input });
      let aiResponse = result.text?.trim();
      
      // Ensure response is short and crisp (max 3 sentences, ~50 words)
      if (aiResponse) {
        const sentences = aiResponse.split(/[.!?]+/).filter(s => s.trim().length > 0);
        if (sentences.length > 3) {
          aiResponse = sentences.slice(0, 3).join('. ').trim() + '.';
        }
        // Limit to ~50 words
        const words = aiResponse.split(/\s+/);
        if (words.length > 50) {
          aiResponse = words.slice(0, 50).join(' ') + '...';
        }
      }

      if (aiResponse) {
        console.log('✅ Gemini API response received:', aiResponse);
        console.log('📏 Response length:', aiResponse.length, 'words:', aiResponse.split(/\s+/).length);
        return aiResponse;
      } else {
        throw new Error('No response from Gemini');
      }
    } catch (error: any) {
      console.error('❌ Error calling Gemini API:', error);
      console.log('🔄 Falling back to hardcoded responses');
      const fallback = fallbackRetirementBrain(input, conversationHistory);
      console.log('📝 Fallback response:', fallback);
      return fallback;
    }
  };

  /**
   * Get AI Response - Main Routing Function
   * 
   * Enforced Routing Priority:
   * a) Active loan flow → loan agent ONLY (no Gemini)
   * b) Active enrollment flow → enrollment agent ONLY (no Gemini)
   * c) No active flow → Gemini fallback
   * 
   * Why loan flows must be deterministic:
   * - Financial transactions require regulatory compliance
   * - Must collect specific information in a fixed order
   * - Cannot allow AI to skip steps or modify workflow
   * - Ensures data accuracy and auditability
   * 
   * Why Gemini is sandboxed as read-only fallback:
   * - Gemini responses are non-deterministic (same input ≠ same output)
   * - Cannot modify application state or interfere with workflows
   * - Only used when no scripted flow is active (activeMode === 'NONE')
   * - Provides informational answers only, never transactional guidance
   * 
   * State Safety:
   * - Gemini responses never modify application state
   * - Scripted flows always take priority over Gemini
   * - Unrelated questions during active flows handled by agents (not Gemini)
   */
  const getAIResponse = async (input: string, conversationHistory: Message[]): Promise<string> => {
    const activeMode = getActiveMode();
    
    console.log('🤖 getAIResponse called for:', input);
    console.log('📋 Active mode:', activeMode);
    
    // ROUTING PRIORITY a): Active loan flow → loan agent ONLY
    // Do NOT call Gemini during active flows - scripted flows take priority
    // Loan agent handles: financial advice refusals, unrelated questions, cancel/exit
    if (activeMode === 'LOAN' && loanState) {
      console.log('💵 Routing to loan application agent (scripted flow active)');
      const response = getLoanResponse(loanState, input);
      
      // Handle cancellation: clear loan state and mode
      if (response.isCancelled) {
        setIsApplyingForLoan(false);
        setLoanState(null);
        setPendingLoanConfirmation(false);
        return response.message;
      }
      
      setLoanState(response.nextState);
      
      // Check if loan application is complete
      if (response.isComplete) {
        setIsApplyingForLoan(false);
        setLoanState(null);
      }
      
      // Ensure Gemini responses never modify state - only agent responses do
      return response.message;
    }
    
    // ROUTING PRIORITY b): Active enrollment flow → enrollment agent ONLY
    if (activeMode === 'ENROLLMENT' && enrollmentState) {
      console.log('📝 Routing to enrollment agent (scripted flow active)');
      const response = getEnrollmentResponse(enrollmentState, input);
      setEnrollmentState(response.nextState);
      
      // Check if enrollment is complete
      if (response.isComplete) {
        setIsEnrolling(false);
        setEnrollmentState(null);
      }
      
      // Use short framing text for decision steps (plan/contribution/investment + manual flow + review)
      const decisionSteps = ['PLAN_SELECTION', 'CONTRIBUTION', 'INVESTMENT', 'MANUAL_RISK', 'MANUAL_FUNDS', 'MANUAL_ALLOCATION', 'REVIEW'];
      const framing = decisionSteps.includes(response.nextState.step)
        ? (ENROLLMENT_FRAMING[response.nextState.step] ?? MANUAL_FRAMING[response.nextState.step])
        : null;
      if (framing) return framing;
      return response.message;
    }
    
    // ROUTING PRIORITY c): Active withdrawal-info flow → withdrawal agent ONLY (informational, no amounts/advice)
    if (activeMode === 'WITHDRAWAL' && withdrawalState) {
      console.log('📋 Routing to withdrawal info agent (scripted flow active)');
      const response = getWithdrawalResponse(withdrawalState, input);
      setWithdrawalState(response.nextState);
      if (response.isComplete) {
        setWithdrawalState(null);
      }
      return response.message;
    }

    // ROUTING PRIORITY c2): Active vesting flow → vesting agent ONLY (guided, deterministic)
    if (activeMode === 'VESTING' && vestingState) {
      const response = getVestingResponse(vestingState, input);
      setVestingState(response.nextState);
      if (response.isComplete) setVestingState(null);
      return response.message;
    }
    
    // ROUTING PRIORITY d): Handle pending loan confirmation (indirect intent requires explicit confirmation)
    // This happens when user said something like "borrow from my retirement" and we asked for confirmation
    // We're waiting for "yes" or "no" before starting the loan flow
    if (pendingLoanConfirmation) {
      const normalizedInput = input.toLowerCase().trim();
      // Check for positive confirmation
      if (/^(yes|yeah|yep|sure|okay|ok|start|begin|go ahead|proceed|continue|let's do it|i want to|i'd like to)/i.test(normalizedInput)) {
        setPendingLoanConfirmation(false);
        console.log('🎯 User confirmed loan intent, starting loan application flow');
        const initialState = createInitialLoanState();
        const response = getLoanResponse(initialState, "yes");
        setIsApplyingForLoan(true);
        setLoanState(response.nextState);
        return response.message;
      }
      // Check for negative response
      if (/^(no|nope|not|don't|can't|cannot|never mind|forget it|not interested|change my mind)/i.test(normalizedInput)) {
        setPendingLoanConfirmation(false);
        return "No problem. If you change your mind, just say 'I want to apply for a loan' to get started.";
      }
      // Unclear response - ask again
      return "Would you like to start a loan application? Say 'yes' to continue or 'no' to cancel.";
    }
    
    // ROUTING PRIORITY e): Check if user wants to start a scripted flow
    // Only check when activeMode === 'NONE' and not pending confirmation
    if (activeMode === 'NONE') {
      // Check loan intent (direct vs indirect)
      const loanIntent = checkLoanIntent(input);
      
      // Direct intent: start loan flow immediately
      if (loanIntent.isDirect) {
        console.log('🎯 Starting loan application flow (direct intent)');
        const initialState = createInitialLoanState();
        const response = getLoanResponse(initialState, "yes");
        setIsApplyingForLoan(true);
        setLoanState(response.nextState);
        return response.message;
      }
      
      // Indirect intent: require explicit confirmation
      if (loanIntent.isIndirect) {
        console.log('🎯 Indirect loan intent detected, requesting confirmation');
        setPendingLoanConfirmation(true);
        return "It sounds like you might want to borrow from your 401(k). Would you like to start a loan application? Say 'yes' to continue or 'no' to cancel.";
      }
      
      // Check if user wants to start enrollment
      if (checkEnrollmentIntent(input)) {
        console.log('🎯 Starting enrollment flow (scripted)');
        const initialState = createInitialEnrollmentState();
        const response = getEnrollmentResponse(initialState, "first time");
        setIsEnrolling(true);
        setEnrollmentState(response.nextState);
        return response.message;
      }
      
      // Check if user wants withdrawal info (informational only; no amounts or advice)
      if (checkWithdrawalIntent(input)) {
        console.log('🎯 Starting withdrawal info flow (scripted)');
        const initialState = createInitialWithdrawalState();
        const response = getWithdrawalResponse(initialState, input);
        setWithdrawalState(response.nextState);
        if (response.isComplete) setWithdrawalState(null);
        return response.message;
      }

      // Quick intent: vesting / vested balance (guided script)
      if (input.toLowerCase().includes('vested balance') || input.toLowerCase().includes('vesting schedule')) {
        const initial = createInitialVestingState(undefined);
        const response = getVestingResponse(initial, input);
        setVestingState(response.nextState);
        return response.message;
      }
      
      // ROUTING PRIORITY f): No scripted flow active → use Gemini as fallback
      // Gemini is read-only - never modifies state, only provides information
      // Why Gemini is sandboxed as read-only fallback:
      // - Gemini responses are non-deterministic (same input ≠ same output)
      // - Cannot modify application state or interfere with workflows
      // - Only used when no scripted flow is active (activeMode === 'NONE')
      // - Provides informational answers only, never transactional guidance
      console.log('🤖 No scripted flow active, using Gemini API (fallback)');
      return await callGeminiAPI(input, conversationHistory);
    }
    
    // This should never happen, but provide fallback
    console.warn('⚠️ Unexpected routing state');
    return "I'm not sure what you mean. How can I help you today?";
  };

  // Fallback retirement brain - returns short, crisp responses with suggestions when API fails
  const fallbackRetirementBrain = (input: string, conversationHistory: Message[]): string => {
    const text = input.toLowerCase();
    const lastMessage = conversationHistory[conversationHistory.length - 1];

    // Loan-related queries
    if (text.includes("loan")) {
      return "You can borrow up to 50% of your vested balance, max $50,000. Suggestion: Check your vested balance first, then apply through your plan portal.";
    }

    // Withdrawal-related queries
    if (text.includes("withdraw") || text.includes("withdrawal") || text.includes("take out")) {
      return "Withdraw penalty-free at 59½. Before that, 10% penalty plus taxes. Suggestion: Consider a loan instead—you pay it back with interest to yourself.";
    }

    // Contribution-related queries
    if (text.includes("contribution") || text.includes("contribute") || text.includes("contribute more") || text.includes("increase contribution")) {
      return "2024 limit is $23,000. If you're 50+, add $7,500 catch-up. Suggestion: Start with 6% to get full employer match, then increase 1% each quarter.";
    }

    // Enrollment-related queries
    if (text.includes("enroll") || text.includes("enrollment") || text.includes("sign up") || text.includes("join")) {
      return "Start with 6% to get full employer match. Suggestion: Enroll today and set up automatic increases each year.";
    }

    // Age-related queries
    if (text.includes("age") || text.match(/\b(25|30|35|40|45|50|55|60|65)\b/)) {
      const ageMatch = text.match(/\b(\d+)\b/);
      const age = ageMatch ? parseInt(ageMatch[1]) : null;
      
      if (age) {
        if (age < 30) {
          return `At ${age}, start with 6% to get full employer match. Suggestion: Increase to 10-15% over the next 2-3 years.`;
        } else if (age < 50) {
          return `At ${age}, aim for 10-15% total (including match). Suggestion: Review your investment mix and consider increasing contributions annually.`;
        } else if (age < 60) {
          return `At ${age}, maximize contributions ($23,000/year). Suggestion: Add catch-up contributions if eligible, and plan for penalty-free withdrawals at 59½.`;
        } else {
          return `At ${age}, you can withdraw penalty-free. Suggestion: Plan withdrawals to minimize taxes and ensure RMDs start at 73.`;
        }
      }
      return "Your age helps me recommend the best contribution rate. Suggestion: Share your age for personalized advice.";
    }

    // Balance-related queries
    if (text.includes("balance") || text.includes("how much") || text.includes("account balance")) {
      return "For loans, you can borrow up to 50% of your vested balance, max $50,000. Suggestion: Log into your account to check your exact vested balance.";
    }

    // Employer match queries
    if (text.includes("match") || text.includes("employer match") || text.includes("company match")) {
      return "Most plans match 50% up to 6% of salary. Contribute 6%, they add 3%—that's free money. Suggestion: Ensure you're contributing at least 6% to maximize the match.";
    }

    // Retirement age queries
    if (text.includes("retirement age") || text.includes("when can i retire") || text.includes("retire")) {
      return "Withdraw penalty-free at 59½. Many work longer to maximize savings. Suggestion: Use a retirement calculator to estimate your savings goal and timeline.";
    }

    // Tax-related queries
    if (text.includes("tax") || text.includes("taxes") || text.includes("taxable")) {
      return "Traditional 401(k): pay taxes when you withdraw. Roth 401(k): pay taxes now, withdraw tax-free after 59½. Suggestion: Consider splitting contributions between Traditional and Roth for tax flexibility.";
    }

    // Rollover queries
    if (text.includes("rollover") || text.includes("roll over") || text.includes("transfer")) {
      return "Rollovers move your 401(k) to an IRA or new employer's plan. Direct rollovers avoid taxes. Suggestion: Contact your plan administrator to initiate a direct rollover and avoid penalties.";
    }

    // Vesting queries
    if (text.includes("vest") || text.includes("vesting") || text.includes("vested")) {
      return "Your contributions are always 100% vested. Employer match typically vests over 3-6 years. Suggestion: Check your vesting schedule in your plan documents to see when you'll be fully vested.";
    }

    // General greeting or unclear query
    if (text.includes("hello") || text.includes("hi") || text.includes("help") || text.length < 5) {
      return "I can help with loans, withdrawals, contributions, and more. Suggestion: Ask about loans, withdrawals, or how to increase your contributions.";
    }

    // Default response for unrecognized queries
    return "I can help with US retirement topics: loans, withdrawals, contributions, rollovers, and more. Suggestion: Try asking about loans, contributions, or withdrawals.";
  };

  /**
   * Handle enrollment decision made via UI (plan card, contribution slider, investment button).
   * Updates state, appends user + assistant messages, speaks confirmation. No typing required.
   * Uses short confirmations when the next step is a visual decision (plan/contribution/investment).
   */
  const handleEnrollmentChoice = (agentInput: string, userLabel?: string) => {
    if (!enrollmentState) return;
    const response = getEnrollmentResponse(enrollmentState, agentInput);
    setEnrollmentState(response.nextState);
    if (response.isComplete) {
      setIsEnrolling(false);
      setEnrollmentState(null);
    }
    const label = userLabel ?? agentInput;
    const nextIsDecision = ['PLAN_SELECTION', 'CONTRIBUTION', 'INVESTMENT', 'MANUAL_RISK', 'MANUAL_FUNDS', 'MANUAL_ALLOCATION'].includes(response.nextState.step);
    const displayMessage = nextIsDecision ? `Got it, ${label}.` : response.message;
    const uid = Date.now().toString();
    const aid = (Date.now() + 1).toString();
    setMessages((prev) => [
      ...prev,
      { id: uid, role: 'user' as const, content: label, timestamp: new Date() },
      { id: aid, role: 'assistant' as const, content: displayMessage, timestamp: new Date() },
    ]);
    setTimeout(() => speak(displayMessage), 400);
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleSubmit = async (text?: string) => {
    const input = text || userText.trim();
    
    console.log('handleSubmit called with input:', input);
    
    if (!input) {
      console.warn('handleSubmit: Empty input, returning');
      return;
    }

    console.log('Processing user message:', input);

    // Add user message (this will show what the user said)
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    console.log('User message created:', userMessage);

    // Add user message to UI immediately
    setMessages(prev => [...prev, userMessage]);
    setUserText("");

    // Get AI response from OpenAI API (with fallback)
    try {
      const aiResponse = await getAIResponse(input, [...messages, userMessage]);
      
      console.log('AI response generated:', aiResponse);
      
      // Add assistant message
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date()
      };

      console.log('Adding assistant message to state');
      setMessages(prev => {
        const newMessages = [...prev, assistantMessage];
        console.log('New messages:', newMessages);
        return newMessages;
      });
      
      // Always speak the response automatically
      // Small delay to ensure UI updates first
      setTimeout(() => {
        console.log('Speaking response:', aiResponse);
        speak(aiResponse);
      }, 800);
    } catch (error) {
      console.error('Error getting AI response:', error);
      // Use fallback response
      const fallbackResponse = fallbackRetirementBrain(input, [...messages, userMessage]);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fallbackResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      setTimeout(() => {
        speak(fallbackResponse);
      }, 800);
    }
  };

  // Initial greeting (TTS only). No microphone or speech recognition here.
  // Mic access must be user-initiated: browsers require a gesture (e.g. button click) for getUserMedia.
  // Auto-start of recognition is blocked: without a user gesture, permission is denied or silently fails.
  useEffect(() => {
    // Speak initial greeting only once - wait for voices to load
    if (!hasSpokenGreetingRef.current && 'speechSynthesis' in window) {
      const initialGreeting = "Hi, I'm your retirement assistant. How can I help you?";
      
      console.log('🔊 Setting up initial greeting...');
      console.log('Speech synthesis available:', 'speechSynthesis' in window);
      console.log('Page visible:', document.visibilityState === 'visible');
      
      const speakGreeting = () => {
        console.log('🔊 speakGreeting called');
        const voices = window.speechSynthesis.getVoices();
        console.log('Available voices:', voices.length);
        
        if (voices.length === 0) {
          console.log('⏳ Waiting for voices to load...');
          window.speechSynthesis.addEventListener('voiceschanged', () => {
            console.log('✅ Voices loaded, speaking greeting...');
            speakGreeting();
          }, { once: true });
          return;
        }
        
        // Cancel any ongoing speech before speaking
        window.speechSynthesis.cancel();
        
        if (!hasSpokenGreetingRef.current) {
          console.log('🎤 Speaking initial greeting:', initialGreeting);
          hasSpokenGreetingRef.current = true;
          speak(initialGreeting);
        } else {
          console.log('⚠️ Greeting already spoken, skipping');
        }
      };
      
      // Try multiple times to ensure it works
      const trySpeakGreeting = () => {
        if (!hasSpokenGreetingRef.current) {
          speakGreeting();
        }
      };
      
      // Immediate attempt
      if (document.visibilityState === 'visible') {
        console.log('📢 Page visible, scheduling greeting...');
        setTimeout(trySpeakGreeting, 500);
        setTimeout(trySpeakGreeting, 1500);
        setTimeout(trySpeakGreeting, 3000);
      } else {
        console.log('⏸️ Page not visible, waiting...');
        const handleVisibilityChange = () => {
          if (document.visibilityState === 'visible' && !hasSpokenGreetingRef.current) {
            console.log('👁️ Page became visible, speaking greeting...');
            setTimeout(trySpeakGreeting, 500);
            setTimeout(trySpeakGreeting, 1500);
          }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange, { once: true });
      }
      
      // Force speak after delays
      setTimeout(() => {
        if (!hasSpokenGreetingRef.current) {
          console.log('🔄 Fallback 1: Forcing greeting speech');
          trySpeakGreeting();
        }
      }, 2000);
      
      setTimeout(() => {
        if (!hasSpokenGreetingRef.current) {
          console.log('🔄 Fallback 2: Forcing greeting speech');
          const voices = window.speechSynthesis.getVoices();
          console.log('Voices at fallback:', voices.length);
          window.speechSynthesis.cancel();
          speak(initialGreeting);
          hasSpokenGreetingRef.current = true;
        }
      }, 5000);
    } else {
      console.warn('⚠️ Speech synthesis not available or greeting already spoken');
    }
    
  }, []);

  /** Stop current speech recognition. Only runs when we have an active instance and are listening. */
  const stopListening = () => {
    if (recognitionRef.current && listening) {
      try {
        recognitionRef.current.stop();
      } catch {
        /* already stopped */
      }
      recognitionRef.current = null;
      setListening(false);
    }
  };

  /**
   * Start voice input. Must be called only from explicit user interaction (e.g. mic button click).
   * Mic access must be user-initiated: browsers require a gesture for getUserMedia; otherwise
   * permission is denied or fails silently. Auto-start on load is blocked by this policy.
   */
  const startVoiceInput = async () => {
    if (listening) {
      stopListening();
      return;
    }

    const SpeechRecognitionClass = getSpeechRecognition();
    if (!SpeechRecognitionClass) {
      alert('Voice input is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      alert('Microphone access is not available. Use a secure context (HTTPS) and a supported browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
    } catch (err: any) {
      const denied = err?.name === 'NotAllowedError' || /permission|denied/i.test(err?.message || '');
      if (denied) {
        alert(
          'Microphone access was denied. Voice input needs microphone permission. ' +
            'Please allow microphone access in your browser settings (or the site prompt) and try again.'
        );
      } else {
        alert('Could not access microphone. Check your device and browser settings, then try again.');
      }
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setListening(true);

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const t = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalTranscript += t + ' ';
          else interimTranscript += t;
        }
        if (interimTranscript) setUserText(interimTranscript);
        if (finalTranscript) {
          const transcript = finalTranscript.trim();
          if (transcript) {
            setUserText(transcript);
            setListening(false);
            recognitionRef.current = null;
            setTimeout(() => handleSubmit(transcript), 300);
          }
        }
      };

      recognition.onerror = (event: any) => {
        setListening(false);
        recognitionRef.current = null;
        if (event.error === 'not-allowed') {
          alert(
            'Microphone access was denied. Voice input needs microphone permission. ' +
              'Please allow microphone access in your browser settings and try again.'
          );
        } else if (event.error === 'no-speech') {
          /* user said nothing; no alert */
        } else if (event.error === 'network') {
          alert('A network error occurred. Check your connection and try again.');
        } else if (event.error === 'audio-capture') {
          alert('No microphone found. Connect a microphone and try again.');
        }
      };

      recognition.onend = () => {
        setListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      setListening(false);
      recognitionRef.current = null;
      const msg = err?.message || String(err);
      if (/not-allowed|permission|denied/i.test(msg)) {
        alert(
          'Microphone access was denied. Voice input needs microphone permission. ' +
            'Please allow microphone access in your browser settings and try again.'
        );
      } else {
        alert('Voice input could not be started. Please try again.');
      }
    }
  };

  /** Mic button click: start or stop voice input. Recognition runs only after explicit user click. */
  const handleVoiceClick = () => {
    if (listening) {
      stopListening();
    } else {
      startVoiceInput();
    }
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Handle file attachment
      console.log('File selected:', file.name);
      // You can add file handling logic here
      // For now, just show an alert
      alert(`File "${file.name}" selected. File attachment feature can be implemented here.`);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Apply dark mode class to body and remove any default borders/outlines
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    // Remove any default borders/outlines that might create visible lines
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.border = 'none';
    document.body.style.outline = 'none';
    document.documentElement.style.margin = '0';
    document.documentElement.style.padding = '0';
    document.documentElement.style.border = 'none';
    document.documentElement.style.outline = 'none';
  }, [isDarkMode]);

  return (
    <div
      className={`
        min-h-screen flex flex-col w-full items-center p-2 sm:p-4 md:p-6 lg:p-8
        transition-colors duration-300 relative justify-start
        ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}
      `}
    >
      {/* Animated Gradient Orbs for Depth - Responsive */}
      {!isDarkMode && (
        <>
          <div className="absolute top-[-20%] left-[-10%] w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] md:w-[500px] md:h-[500px] bg-gradient-to-br from-purple-200 to-indigo-200 rounded-full blur-3xl opacity-40 animate-pulse"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] md:w-[500px] md:h-[500px] bg-gradient-to-br from-blue-200 to-purple-200 rounded-full blur-3xl opacity-40 animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] sm:w-[500px] sm:h-[500px] md:w-[600px] md:h-[600px] bg-gradient-to-br from-indigo-100 to-blue-100 rounded-full blur-3xl opacity-30"></div>
        </>
      )}
      
      {isDarkMode && (
        <>
          <div className="absolute top-[-20%] left-[-10%] w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] md:w-[500px] md:h-[500px] bg-gradient-to-br from-purple-900 to-blue-900 rounded-full blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] md:w-[500px] md:h-[500px] bg-gradient-to-br from-blue-900 to-purple-900 rounded-full blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
        </>
      )}
      
      {/* Glass Overlay (page-level wrapper provides gradient; this adds subtle tint + blur) */}
      <div
        className={`absolute inset-0 backdrop-blur-2xl ${isDarkMode ? 'bg-black/25' : 'bg-white/18'}`}
        style={{ 
        backdropFilter: 'blur(40px) saturate(180%)',
        WebkitBackdropFilter: 'blur(40px) saturate(180%)',
      }}></div>
      
      {/* Enrollment Mode Indicator */}
      {isEnrolling && enrollmentState && (
        <div className="fixed top-2 left-2 sm:top-4 sm:left-4 md:top-6 md:left-6 z-50">
          <div className={`
            px-3 py-2 rounded-full backdrop-blur-md text-sm font-medium
            ${isDarkMode 
              ? 'bg-blue-600/80 text-white border border-blue-500/30' 
              : 'bg-blue-600/80 text-white border border-blue-500/30'
            }
          `} style={{
            backdropFilter: 'blur(10px) saturate(180%)',
            WebkitBackdropFilter: 'blur(10px) saturate(180%)',
          }}>
            📋 Enrollment: {enrollmentState.step.replace('_', ' ')}
          </div>
        </div>
      )}

      {/* Withdrawal Info Mode Indicator */}
      {withdrawalState && (
        <div className="fixed top-2 left-2 sm:top-4 sm:left-4 md:top-6 md:left-6 z-50">
          <div className={`
            px-3 py-2 rounded-full backdrop-blur-md text-sm font-medium
            ${isDarkMode 
              ? 'bg-amber-600/80 text-white border border-amber-500/30' 
              : 'bg-amber-600/80 text-white border border-amber-500/30'
            }
          `} style={{
            backdropFilter: 'blur(10px) saturate(180%)',
            WebkitBackdropFilter: 'blur(10px) saturate(180%)',
          }}>
            📋 Withdrawal info: {withdrawalState.step.replace('_', ' ')}
          </div>
        </div>
      )}

      {/* Loan Application Mode Indicator */}
      {isApplyingForLoan && loanState && (
        <div className="fixed top-2 left-2 sm:top-4 sm:left-4 md:top-6 md:left-6 z-50">
          <div className={`
            px-3 py-2 rounded-full backdrop-blur-md text-sm font-medium
            ${isDarkMode 
              ? 'bg-green-600/80 text-white border border-green-500/30' 
              : 'bg-green-600/80 text-white border border-green-500/30'
            }
          `} style={{
            backdropFilter: 'blur(10px) saturate(180%)',
            WebkitBackdropFilter: 'blur(10px) saturate(180%)',
          }}>
            💰 Loan: {loanState.step.replace('_', ' ')}
          </div>
        </div>
      )}

      {/* Top Bar - Close Button and Theme Toggle with Glass Effect */}
      <div className="fixed top-2 right-2 sm:top-4 sm:right-4 md:top-6 md:right-6 flex items-center gap-2 z-50">
        {/* Theme Toggle */}
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`
            w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center
            transition-all duration-200 backdrop-blur-md
            ${isDarkMode 
              ? 'bg-gray-800/40 text-yellow-400 hover:bg-gray-700/50 border border-gray-700/30' 
              : 'bg-white/30 text-gray-700 hover:bg-white/40 border border-white/40'
            }
          `}
          style={{
            backdropFilter: 'blur(10px) saturate(180%)',
            WebkitBackdropFilter: 'blur(10px) saturate(180%)',
          }}
          aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDarkMode ? (
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>

        {/* Close Button */}
        <button
          onClick={() => {
            setMessages([{
              id: '1',
              role: 'assistant',
              content: "Hi, I'm your retirement assistant. How can I help you?",
              timestamp: new Date()
            }]);
            setUserText("");
            setIsEnrolling(false);
            setEnrollmentState(null);
            setIsApplyingForLoan(false);
            setLoanState(null);
            setPendingLoanConfirmation(false);
            setWithdrawalState(null);
            window.speechSynthesis.cancel();
          }}
          className={`
            w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center
            transition-all duration-200 backdrop-blur-md
            ${isDarkMode 
              ? 'bg-gray-800/40 text-gray-300 hover:bg-gray-700/50 border border-gray-700/30' 
              : 'bg-white/30 text-gray-700 hover:bg-white/40 border border-white/40'
            }
          `}
          style={{
            backdropFilter: 'blur(10px) saturate(180%)',
            WebkitBackdropFilter: 'blur(10px) saturate(180%)',
          }}
          aria-label="Close"
        >
          <svg
            className="w-4 h-4 sm:w-5 sm:h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      {/* Initial Screen - Show greeting with orb when only one message */}
      {messages.length === 1 ? (
        <div className="flex flex-col items-center justify-center min-h-[70vh] w-full relative z-10 px-2 sm:px-4 pb-44 sm:pb-48">
          {/* AI Visual Representation */}
          <div className="mb-4 sm:mb-6 md:mb-8 lg:mb-12 mt-8 sm:mt-12 md:mt-16 lg:mt-20">
            <div
              className={`
                w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-32 lg:h-32 rounded-full
                bg-gradient-to-br from-purple-400 via-indigo-400 to-blue-400
                blur-2xl opacity-70
                transition-all duration-500
                ${
                  listening
                    ? "scale-125 animate-pulse"
                    : isSpeaking
                    ? "scale-115 animate-pulse"
                    : "scale-110"
                }
              `}
            />
            {isSpeaking && (
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 mt-2 sm:mt-4">
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            )}
          </div>

          {/* Greeting Text */}
          <div className="max-w-[95%] sm:max-w-3xl mb-4 sm:mb-6 md:mb-8 px-2 sm:px-4 text-center">
            <p className={`text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-semibold leading-relaxed tracking-tight ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}`}>
              {messages[0].content}
            </p>
          </div>

        </div>
      ) : (
        /* Chat Conversation - grows naturally; page scrolls */
        <div className="w-full max-w-4xl mx-auto px-2 sm:px-4 pb-44 sm:pb-48 pt-8 sm:pt-12 md:pt-16 lg:pt-20 flex flex-col relative z-10">
          <div className="space-y-2 sm:space-y-3 md:space-y-4 flex flex-col">
            <div className="px-1">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} mb-2 sm:mb-3`}
                >
                  <div
                    className={`
                      max-w-[85%] sm:max-w-[80%] md:max-w-[75%] lg:max-w-[70%] rounded-2xl px-2.5 py-1.5 sm:px-3 sm:py-2 md:px-4 md:py-3 backdrop-blur-md
                      ${message.role === 'user'
                        ? isDarkMode
                          ? 'bg-blue-600/80 text-white rounded-br-md border border-blue-500/30'
                          : 'bg-blue-600/80 text-white rounded-br-md border border-blue-500/30'
                        : isDarkMode
                          ? 'bg-gray-800/40 text-gray-300 rounded-bl-md border border-gray-700/30'
                          : 'bg-white/40 text-gray-700 rounded-bl-md border border-white/50'
                      }
                    `}
                    style={{
                      backdropFilter: 'blur(10px) saturate(180%)',
                      WebkitBackdropFilter: 'blur(10px) saturate(180%)',
                    }}
                  >
                    <p className="text-sm sm:text-base md:text-lg font-semibold leading-relaxed tracking-tight break-words">{message.content}</p>
                  </div>
                </div>
              ))}
              {/* Enrollment decision UI: cards/slider/buttons instead of typing */}
              {isEnrolling && enrollmentState && ['PLAN_SELECTION', 'CONTRIBUTION', 'INVESTMENT'].includes(enrollmentState.step) && (
                <EnrollmentDecisionBlock
                  step={enrollmentState.step}
                  isDarkMode={isDarkMode}
                  hideFraming
                  onPlanSelect={(v) => handleEnrollmentChoice(v, v === 'traditional' ? 'Traditional 401(k)' : 'Roth 401(k)')}
                  onContributionSelect={(v) => handleEnrollmentChoice(v.includes('%') ? v : v, (v.includes('%') ? v : `${v}%`))}
                  onInvestmentSelect={(v) => handleEnrollmentChoice(v, v.charAt(0).toUpperCase() + v.slice(1))}
                />
              )}
              {/* Manual investment UI: Risk → Fund selection → Allocation (must total 100%) */}
              {isEnrolling && enrollmentState && ['MANUAL_RISK', 'MANUAL_FUNDS', 'MANUAL_ALLOCATION'].includes(enrollmentState.step) && (
                <ManualInvestmentBlock
                  step={enrollmentState.step}
                  isDarkMode={isDarkMode}
                  manualRiskLevel={enrollmentState.manualRiskLevel}
                  manualSelectedFundIds={enrollmentState.manualSelectedFundIds}
                  manualAllocations={enrollmentState.manualAllocations}
                  hideFraming
                  onRiskSelect={(v) => handleEnrollmentChoice(v, v.charAt(0).toUpperCase() + v.slice(1))}
                  onFundsContinue={(ids) => handleEnrollmentChoice('funds:' + ids.join(','), `Selected ${ids.length} funds`)}
                  onAllocationContinue={(alloc) => {
                    const s = 'alloc:' + Object.entries(alloc).map(([k, v]) => `${k}:${Math.round(v)}`).join(',');
                    handleEnrollmentChoice(s, 'Allocation set to 100%');
                  }}
                />
              )}
              {/* Unified Review Summary card for Default, Manual, and Advisor (replaces text-only summary) */}
              {isEnrolling && enrollmentState && enrollmentState.step === 'REVIEW' && (
                <EnrollmentReviewSummaryCard
                  enrollmentState={enrollmentState}
                  isDarkMode={isDarkMode}
                  onConfirm={() => handleEnrollmentChoice('yes', 'Confirm')}
                  onEdit={() => {
                    const input = enrollmentState.investmentStrategy === 'MANUAL' ? 'edit allocation' : 'edit investment';
                    handleEnrollmentChoice(input, 'Edit selection');
                  }}
                />
              )}

              {/* Vesting guided flow: next actions as chips/buttons */}
              {vestingState && (
                <div
                  className={isDarkMode ? "mt-3 flex flex-wrap gap-2" : "mt-3 flex flex-wrap gap-2"}
                  role="group"
                  aria-label="Vesting next actions"
                >
                  <button
                    type="button"
                    onClick={() => handleSubmit("View vesting schedule")}
                    className={isDarkMode
                      ? "px-4 py-2 rounded-lg text-sm font-medium bg-gray-700 text-gray-200 hover:bg-gray-600 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      : "px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-800 hover:bg-gray-200 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"}
                  >
                    View vesting schedule
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmit("How does vesting affect withdrawals?")}
                    className={isDarkMode
                      ? "px-4 py-2 rounded-lg text-sm font-medium bg-gray-700 text-gray-200 hover:bg-gray-600 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      : "px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-800 hover:bg-gray-200 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"}
                  >
                    How does vesting affect withdrawals?
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVestingState(null);
                      handleSubmit("I want to enroll");
                    }}
                    className={isDarkMode
                      ? "px-4 py-2 rounded-lg text-sm font-medium bg-gray-800/60 text-gray-200 hover:bg-gray-700/60 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      : "px-4 py-2 rounded-lg text-sm font-medium bg-white/80 text-gray-800 hover:bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"}
                  >
                    Go back to enrollment
                  </button>
                </div>
              )}
            </div>
            <div ref={messagesEndRef} />
          </div>
        </div>
      )}

      {/* Fixed footer: suggested questions + input bar - always at bottom of viewport while page scrolls */}
      <div
        className={`
          fixed bottom-0 left-0 right-0 z-20 w-full pt-2 pb-2 sm:pb-3 md:pb-4
          ${isDarkMode
            ? 'bg-gradient-to-t from-gray-900 via-gray-900/98 to-gray-900/70'
            : 'bg-gradient-to-t from-indigo-50/95 via-blue-50/85 to-transparent'}
          backdrop-blur-xl
        `}
      >
        {/* Suggested Questions - above input bar */}
        {!userText && (
          <div className="w-full max-w-4xl mx-auto px-2 sm:px-3 md:px-4 pb-2">
            <div className="max-w-4xl w-full mx-auto">
              <p className={`text-xs sm:text-sm mb-1 sm:mb-1.5 md:mb-2 text-center ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Try asking:
              </p>
              <div className="flex flex-wrap justify-center gap-1 xs:gap-1.5 sm:gap-2">
                {suggestedQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      if (question.toLowerCase().includes("vested balance")) {
                        startVestedBalanceFlow();
                      } else {
                        handleSubmit(question);
                      }
                    }}
                    className={`
                      px-2.5 py-1 xs:px-3 xs:py-1.5 sm:px-3.5 sm:py-2 text-[10px] xs:text-xs sm:text-sm rounded-full backdrop-blur-md
                      transition-all duration-200 touch-manipulation
                      ${isDarkMode
                        ? 'bg-gray-800/40 text-gray-200 border border-gray-700/30 hover:bg-gray-700/50 hover:border-gray-600/50 active:bg-gray-700/60'
                        : 'bg-white/40 text-gray-700 border border-white/50 hover:bg-white/60 hover:border-white/70 shadow-lg active:bg-white/70'
                      }
                    `}
                    style={{
                      backdropFilter: 'blur(10px) saturate(180%)',
                      WebkitBackdropFilter: 'blur(10px) saturate(180%)',
                      minHeight: '28px',
                    }}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Input Area - Compact Chat Bar with Glass Effect */}
        <div className="w-full max-w-4xl mx-auto px-2 sm:px-3 md:px-4 pb-2 sm:pb-3 md:pb-4">
        <div className={`
          flex items-center gap-1 sm:gap-1.5 md:gap-2 rounded-full shadow-2xl p-1.5 sm:p-2
          ${isDarkMode 
            ? 'bg-gray-800/40 backdrop-blur-xl border border-gray-700/30' 
            : 'bg-white/30 backdrop-blur-xl border border-white/40'
          }
        `} style={{ 
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          boxShadow: isDarkMode 
            ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)' 
            : '0 8px 32px 0 rgba(31, 38, 135, 0.37)'
        }}>
          {/* Voice Input Button. Mic runs only on click; no auto-start (browsers block that). */}
          <button
            onClick={handleVoiceClick}
            disabled={typeof window === 'undefined' || !getSpeechRecognition()}
            className={`
              w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center
              transition-all duration-200 flex-shrink-0 touch-manipulation
              ${
                listening
                  ? "bg-red-500 hover:bg-red-600 active:bg-red-700 text-white animate-pulse ring-2 ring-red-300 ring-offset-2"
                  : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white"
              }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
            aria-label={listening ? "Stop listening" : "Start voice input"}
            title={listening ? "Click to stop listening" : "Click to start voice input (microphone permission required)"}
          >
            {listening ? (
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            ) : (
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            )}
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={userText}
            onChange={(e) => setUserText(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                handleSubmit();
              }
            }}
            placeholder="Say or type your question..."
            className={`
              flex-1 px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 text-sm sm:text-base md:text-lg
              bg-transparent border-none outline-none
              ${isDarkMode 
                ? 'text-gray-100 placeholder-gray-400' 
                : 'text-gray-900 placeholder-gray-400'
              }
            `}
          />

          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*,.pdf,.doc,.docx"
            className="hidden"
            aria-label="Attach file"
          />

          {/* Attach File/Image Button */}
          <button
            onClick={handleAttachClick}
            className={`
              w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center
              transition-all duration-200 flex-shrink-0 touch-manipulation
              ${isDarkMode
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600 active:bg-gray-500'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 active:bg-gray-300'
              }
            `}
            aria-label="Attach file or image"
            title="Attach file or image"
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
              />
            </svg>
          </button>

          {/* Send Button */}
          <button
            onClick={() => handleSubmit()}
            disabled={!userText.trim()}
            className="px-3 sm:px-4 md:px-5 py-1.5 sm:py-2 md:py-2.5 text-sm sm:text-base md:text-lg rounded-full bg-blue-600 text-white font-medium hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0 touch-manipulation min-w-[44px]"
            aria-label="Send message"
            title="Send message"
          >
            Send
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}

