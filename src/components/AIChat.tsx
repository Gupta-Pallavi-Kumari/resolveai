import React, { useState } from 'react';
import { TransactionException, PolicySettings, ChatMessage } from '../types';
import { processAIChatQuery, generateWhyFlagged, generateAutoResolveEligibilityExplanation } from '../services/aiExplanationEngine';
import { Bot, Send, User, Sparkles, HelpCircle } from 'lucide-react';

interface AIChatProps {
  exception: TransactionException;
  settings: PolicySettings;
}

export const AIChat: React.FC<AIChatProps> = ({ exception, settings }) => {
  const initialMessages: ChatMessage[] = [
    {
      id: 'init-1',
      sender: 'reviewer',
      text: 'Why was this transaction flagged?',
      timestamp: '10:42 AM',
    },
    {
      id: 'init-2',
      sender: 'ai',
      text: generateWhyFlagged(exception),
      timestamp: '10:42 AM',
    },
    {
      id: 'init-3',
      sender: 'reviewer',
      text: 'Can this be auto-resolved?',
      timestamp: '10:43 AM',
    },
    {
      id: 'init-4',
      sender: 'ai',
      text: generateAutoResolveEligibilityExplanation(exception, settings),
      timestamp: '10:43 AM',
    },
  ];

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [inputText, setInputText] = useState('');

  const handleSendMessage = (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'reviewer',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const aiResponse = processAIChatQuery(query, exception, settings);

    setMessages((prev) => [...prev, userMsg, aiResponse]);
    if (!textToSend) setInputText('');
  };

  const quickPrompts = [
    'Why was this transaction flagged?',
    'Can this be auto-resolved?',
    'What is the recommended action?',
    'Show variance breakdown',
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col h-[520px]">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 rounded-t-xl">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-xs">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">AI Investigation Assistant</h3>
            <p className="text-[11px] text-slate-500">Grounded in transaction #{exception.transactionId}</p>
          </div>
        </div>
        <span className="text-[10px] uppercase font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-300">
          Zero Hallucination
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
        {messages.map((msg) => {
          const isAI = msg.sender === 'ai';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isAI ? 'justify-start' : 'justify-end'}`}
            >
              {isAI && (
                <div className="w-7 h-7 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 shrink-0 mt-0.5">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-lg p-3 space-y-1.5 shadow-2xs ${
                  isAI
                    ? 'bg-slate-50 border border-slate-200 text-slate-800'
                    : 'bg-indigo-600 text-white font-medium'
                }`}
              >
                <div className="flex items-center justify-between gap-4 text-[10px] opacity-75 font-mono">
                  <span>{isAI ? 'ResolveAI Assistant' : 'Reviewer'}</span>
                  <span>{msg.timestamp}</span>
                </div>
                <div className="whitespace-pre-line leading-relaxed font-sans text-xs">
                  {msg.text}
                </div>
              </div>
              {!isAI && (
                <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-slate-700 shrink-0 mt-0.5 font-bold text-[10px]">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick Prompts */}
      <div className="px-4 py-2 bg-slate-50/50 border-t border-slate-100 flex flex-wrap gap-1.5">
        <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
          <HelpCircle className="w-3 h-3" /> Quick:
        </span>
        {quickPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(prompt)}
            className="text-[11px] bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-300 px-2 py-0.5 rounded-md transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 border-t border-slate-200 flex items-center gap-2 bg-white rounded-b-xl"
      >
        <input
          type="text"
          placeholder="Ask AI about evidence, policy, or variance..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
        />
        <button
          type="submit"
          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
