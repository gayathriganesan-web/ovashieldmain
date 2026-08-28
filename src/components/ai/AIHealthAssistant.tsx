import React, { useState, useRef, useEffect } from 'react';
import { api } from '../../services/api';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import {
  Sparkles,
  Send,
  Bot,
  User,
  RefreshCw,
  HelpCircle,
  ShieldAlert,
  ArrowRight,
  X,
  Maximize2,
  Minimize2,
} from 'lucide-react';

interface AIHealthAssistantProps {
  isModal?: boolean;
  onClose?: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const AIHealthAssistant: React.FC<AIHealthAssistantProps> = ({ isModal = false, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'assistant',
      text: 'Hello! I am your OvaShield Health Assistant. I can explain PCOS concepts, discuss cycle patterns, and help you prepare questions for your doctor. How can I help you today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = [
    'What are the common clinical signs of PCOS?',
    'How does insulin resistance impact menstrual regularity?',
    'What questions should I ask my gynecologist?',
    'Why do LH and FSH levels get imbalanced?',
    'What lifestyle habits support hormonal health?',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg_u_${Date.now()}`,
      sender: 'user',
      text: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const history = [...messages, userMsg].map(m => ({
        sender: m.sender,
        text: m.text,
      }));

      const res = await api.chatWithAssistant(history);

      const botMsg: ChatMessage = {
        id: `msg_a_${Date.now()}`,
        sender: 'assistant',
        text: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          sender: 'assistant',
          text: 'I apologize, but I encountered an issue retrieving the response. Please try again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      id="ai-health-assistant-container"
      className={`flex flex-col bg-white rounded-3xl border border-purple-200/80 shadow-sm overflow-hidden ${
        isModal ? 'h-[85vh] max-w-2xl w-full' : 'h-[650px] max-w-4xl mx-auto'
      }`}
    >
      {/* Assistant Header */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-purple-700 via-indigo-800 to-purple-900 text-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-purple-200 border border-white/20 shadow-inner">
            <Sparkles size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold font-display">OvaShield AI Health Assistant</h3>
              <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                Active Guardrails
              </span>
            </div>
            <p className="text-[11px] text-purple-200/80">Educational insights & doctor appointment preparation</p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white cursor-pointer"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Safety Notice Strip */}
      <div className="bg-amber-50 px-4 py-2 border-b border-amber-200/60 text-[11px] text-amber-900 flex items-center gap-2">
        <ShieldAlert size={14} className="text-amber-700 shrink-0" />
        <span>Educational assistant only. Not a medical diagnostic system. Consult your physician for medical advice.</span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-slate-50/40">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'assistant' && (
              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                <Bot size={16} />
              </div>
            )}

            <div
              className={`max-w-[82%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-2xs ${
                msg.sender === 'user'
                  ? 'bg-emerald-600 text-white rounded-tr-none font-medium'
                  : 'bg-white border border-slate-200/80 text-slate-800 rounded-tl-none font-normal'
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.text}</div>
              <div
                className={`text-[10px] mt-1.5 text-right font-mono ${
                  msg.sender === 'user' ? 'text-emerald-100/70' : 'text-slate-400'
                }`}
              >
                {msg.timestamp}
              </div>
            </div>

            {msg.sender === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                <User size={16} />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 shadow-2xs">
              <Sparkles size={16} className="animate-spin text-purple-600" />
            </div>
            <div className="bg-white border border-purple-200 rounded-2xl rounded-tl-none p-3.5 text-xs text-purple-900 font-medium flex items-center gap-2">
              <RefreshCw size={14} className="animate-spin text-purple-600" />
              <span>Analyzing endocrine knowledge base & safety guardrails...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Questions */}
      <div className="p-3 bg-white border-t border-slate-100 overflow-x-auto">
        <div className="flex items-center gap-2 whitespace-nowrap text-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider pl-1">Suggested:</span>
          {suggestedQuestions.map((q, i) => (
            <button
              key={i}
              id={`quick-question-${i}`}
              onClick={() => handleSendMessage(q)}
              className="px-3 py-1 rounded-full bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-800 text-xs font-semibold transition cursor-pointer shrink-0"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Input Bar */}
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 sm:p-4 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          placeholder="Ask about PCOS symptoms, lab tests, or questions for your doctor..."
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          disabled={isLoading}
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-900 focus:outline-purple-600 focus:bg-white transition"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="p-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-40 text-white transition shadow-sm cursor-pointer shrink-0"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};
