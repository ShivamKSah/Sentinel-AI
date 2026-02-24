import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, User, Sparkles, MessageCircle } from 'lucide-react';
import { sendChatMessage, getChatSuggestions, type ChatMessage } from '../services/gemini';

interface ChatBotProps {
    isOpen: boolean;
    onClose: () => void;
    context?: {
        riskScore?: number;
        riskLevel?: string;
        soapNote?: string;
    };
}

export const ChatBot: React.FC<ChatBotProps> = ({ isOpen, onClose, context }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            role: 'assistant',
            content: context
                ? `Hello! I'm your Sentinel Health AI assistant. I see you've completed a voice analysis with a ${context.riskLevel} risk level. I'm here to help answer any questions about your results or general health information. How can I assist you today?`
                : "Hello! I'm your Sentinel Health AI assistant. I can help answer questions about voice biomarkers, health screening, and general medical information. How can I assist you today?",
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
        }
    }, [isOpen]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: ChatMessage = {
            role: 'user',
            content: input.trim(),
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await sendChatMessage(input.trim(), messages, context);

            const assistantMessage: ChatMessage = {
                role: 'assistant',
                content: response,
                timestamp: new Date()
            };

            setMessages(prev => [...prev, assistantMessage]);
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [
                ...prev,
                {
                    role: 'assistant',
                    content: "I apologize, but I'm having trouble responding right now. Please try again or consult with a healthcare professional for immediate assistance.",
                    timestamp: new Date()
                }
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSuggestionClick = (suggestion: string) => {
        setInput(suggestion);
        inputRef.current?.focus();
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    if (!isOpen) return null;

    const suggestions = getChatSuggestions(context);

    return (
        <div className="fixed bottom-24 right-6 w-96 h-[600px] glass-high border border-sentinel-cyan/30 rounded-2xl shadow-2xl shadow-sentinel-cyan/20 flex flex-col z-50 animate-slide-up">
            {/* Header */}
            <div className="bg-gradient-to-r from-sentinel-cyan to-sentinel-green p-4 rounded-t-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                        <Bot className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h3 className="text-white font-bold">Health AI Assistant</h3>
                        <p className="text-white/80 text-xs">Powered by Gemini AI</p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all"
                >
                    <X className="w-5 h-5 text-white" />
                </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message, index) => (
                    <div
                        key={index}
                        className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                    >
                        {/* Avatar */}
                        <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${message.role === 'user'
                                ? 'bg-sentinel-cyan'
                                : 'bg-gradient-to-br from-sentinel-cyan/20 to-sentinel-green/20 border border-sentinel-cyan/30'
                                }`}
                        >
                            {message.role === 'user' ? (
                                <User className="w-5 h-5 text-sentinel-dark" />
                            ) : (
                                <Sparkles className="w-5 h-5 text-sentinel-cyan" />
                            )}
                        </div>

                        {/* Message Bubble */}
                        <div
                            className={`max-w-[80%] rounded-2xl p-3 ${message.role === 'user'
                                ? 'bg-sentinel-cyan text-sentinel-dark'
                                : 'bg-white/5 border border-white/10 text-white'
                                }`}
                        >
                            <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
                            <span className={`text-xs mt-1 block ${message.role === 'user' ? 'text-sentinel-dark/60' : 'text-sentinel-muted'
                                }`}>
                                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    </div>
                ))}

                {/* Loading Indicator */}
                {isLoading && (
                    <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sentinel-cyan/20 to-sentinel-green/20 border border-sentinel-cyan/30 flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-sentinel-cyan" />
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
                            <div className="flex gap-1">
                                <div className="w-2 h-2 rounded-full bg-sentinel-cyan animate-bounce" style={{ animationDelay: '0ms' }} />
                                <div className="w-2 h-2 rounded-full bg-sentinel-cyan animate-bounce" style={{ animationDelay: '150ms' }} />
                                <div className="w-2 h-2 rounded-full bg-sentinel-cyan animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Suggestions (shown when no messages from user yet) */}
            {messages.length === 1 && !isLoading && (
                <div className="px-4 pb-3">
                    <p className="text-xs text-sentinel-muted mb-2">Suggested questions:</p>
                    <div className="flex flex-wrap gap-2">
                        {suggestions.slice(0, 3).map((suggestion, index) => (
                            <button
                                key={index}
                                onClick={() => handleSuggestionClick(suggestion)}
                                className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-3 py-1.5 text-sentinel-cyan transition-all"
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Input Area */}
            <div className="p-4 border-t border-white/10">
                <div className="flex gap-2">
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Ask a question..."
                        className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-sentinel-muted focus:outline-none focus:border-sentinel-cyan/50 transition-all"
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className="w-10 h-10 rounded-lg bg-gradient-to-r from-sentinel-cyan to-sentinel-green hover:shadow-lg hover:shadow-sentinel-cyan/30 flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send className="w-5 h-5 text-sentinel-dark" />
                    </button>
                </div>
                <p className="text-xs text-sentinel-muted mt-2 text-center">
                    AI responses are informational only. Consult healthcare professionals for medical advice.
                </p>
            </div>

            <style>{`
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
        </div>
    );
};

// Floating Chat Button
export const ChatButton: React.FC<{ onClick: () => void }> = ({ onClick }) => {
    return (
        <button
            onClick={onClick}
            className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-r from-sentinel-cyan to-sentinel-green shadow-2xl shadow-sentinel-cyan/30 hover:shadow-sentinel-cyan/50 flex items-center justify-center transition-all transform hover:scale-110 z-40 group"
            title="Chat with AI Assistant"
        >
            <MessageCircle className="w-6 h-6 text-sentinel-dark group-hover:scale-110 transition-transform" />
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse" />
        </button>
    );
};
