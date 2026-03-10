'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { ChatMessage, ResumeData, SectionKey, SECTIONS } from '@/type';
import { sendChatMessage } from '@/lib/api';
import { Send } from 'lucide-react';

interface ChatAgentProps {
  resumeData: ResumeData;
  currentSection: SectionKey;
  onResumeDataUpdate: (data: Partial<ResumeData>) => void;
  onSectionSuggest: (section: SectionKey) => void;
}

function TypingIndicator() {
  return (
    <div className="flex gap-1 items-center py-1">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"
          style={{ animationDelay: `${i * 0.2}s` }}
        />
      ))}
    </div>
  );
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "👋 Welcome to **Resume Forge**! I'm your AI resume assistant.\n\nI'll guide you through building a standout resume. Let's start with your **personal information**.\n\nWhat's your full name?",
  timestamp: new Date(),
};

export default function ChatAgent({
  resumeData,
  currentSection,
  onResumeDataUpdate,
  onSectionSuggest,
}: ChatAgentProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = useCallback(async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const allMessages = [...messages, userMsg];
      const response = await sendChatMessage(allMessages, resumeData, currentSection);

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMsg]);

      if (response.updatedResumeData) {
        onResumeDataUpdate(response.updatedResumeData);
      }

      if (
        response.suggestedSection &&
        response.suggestedSection !== 'null' &&
        SECTIONS.some((s) => s.key === response.suggestedSection)
      ) {
        onSectionSuggest(response.suggestedSection as SectionKey);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "Sorry, I couldn't connect to the server. Please check if the backend is running.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages, resumeData, currentSection, onResumeDataUpdate, onSectionSuggest]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const currentSectionInfo = SECTIONS.find((s) => s.key === currentSection);

  return (
    <div className="w-96 min-w-96 flex flex-col bg-card border-l border-border h-full">
      {/* Header */}
      <div className="p-5 border-b border-border bg-muted">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-lg flex-shrink-0">
            🤖
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">
              AI Assistant
            </div>
            <div className="text-xs text-green-600 dark:text-green-400">● Online</div>
          </div>
        </div>
        <div className="px-3 py-2 rounded-lg bg-primary/10 border border-primary/30 text-xs text-primary font-medium">
          Currently helping with:{' '}
          <span className="font-semibold">
            {currentSectionInfo?.icon} {currentSectionInfo?.label}
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2 items-end ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-6 h-6 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-xs flex-shrink-0">
                🤖
              </div>
            )}
            <div
              className={`max-w-[85%] px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-3xl rounded-br-none'
                  : 'bg-muted text-foreground rounded-3xl rounded-bl-none'
              }`}
            >
              {msg.content.replace(/\*\*(.*?)\*\*/g, '$1')}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-2 items-end">
            <div className="w-6 h-6 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-xs flex-shrink-0">
              🤖
            </div>
            <div className="px-3.5 py-3 bg-muted text-foreground text-sm rounded-3xl rounded-bl-none">
              <TypingIndicator />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-4 py-2 flex gap-1.5 overflow-x-auto border-t border-border text-xs whitespace-nowrap">
        {['Help me improve this', 'What should I add?', 'Skip this section'].map((prompt) => (
          <button
            key={prompt}
            onClick={() => setInput(prompt)}
            className="px-2.5 py-1 rounded-full border border-border bg-transparent text-muted-foreground hover:bg-accent/50 transition-colors cursor-pointer flex-shrink-0"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-border flex gap-2 items-end">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your answer..."
          rows={1}
          className="flex-1 px-3.5 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground text-sm outline-none resize-none max-h-24 overflow-y-auto"
        />
        <button
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${
            input.trim() && !isLoading
              ? 'bg-primary text-primary-foreground hover:bg-primary/90'
              : 'bg-muted text-muted-foreground cursor-not-allowed'
          }`}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
