import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import AppLayout from '../Components/layout/AppLayout';
import ProtectedRoute from '../Components/layout/ProtectedRoute';
import { Card, CardContent } from '../Components/ui/Card';
import { Button } from '../Components/ui/Button';
import { Badge } from '../Components/ui/Badge';
import { Textarea } from '../Components/ui/Input';
import api from '../services/api';

const SUGGESTED = [
  'Which crop is best this month?',
  'Explain my soil report',
  'Suggest fertilizer for wheat',
  'What disease affects my tomato crop?',
  'Show government schemes for small farmers',
  'How can I improve yield?',
];

function AIChatContent() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const bottomRef = useRef();

  useEffect(() => { loadConversations(); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const loadConversations = async () => {
    try {
      const res = await api.get('/chat');
      setConversations(res.data.data);
    } catch { /* optional */ }
  };

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/chat/message', { message: text, chatId });
      const { chat, response } = res.data.data;
      setChatId(chat._id);
      setMessages(chat.messages);
    } catch (err) {
      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: err.response?.data?.message || 'Failed to get response. Please try again.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const loadChat = async (id) => {
    const res = await api.get(`/chat/${id}`);
    setChatId(id);
    setMessages(res.data.data.messages);
  };

  return (
    <AppLayout>
      <div className="flex h-[calc(100vh-8rem)] gap-4">
        <Card className="hidden md:flex w-64 flex-col shrink-0">
          <div className="p-4 border-b border-border">
            <Button size="sm" className="w-full" onClick={() => { setChatId(null); setMessages([]); }}>
              New Chat
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {conversations.map((c) => (
              <button
                key={c._id}
                onClick={() => loadChat(c._id)}
                className={`w-full text-left text-sm p-2 rounded-lg truncate ${chatId === c._id ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'}`}
              >
                {c.title}
              </button>
            ))}
          </div>
        </Card>

        <Card className="flex-1 flex flex-col">
          <div className="p-4 border-b border-border flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            <div>
              <h3 className="font-semibold">AI Farming Assistant</h3>
              <p className="text-xs text-muted-foreground">Powered by Gemini + RAG</p>
            </div>
          </div>

          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-8 space-y-4">
                <Sparkles className="h-12 w-12 mx-auto text-primary opacity-50" />
                <p className="text-muted-foreground">Ask anything about farming, crops, soil, or schemes</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {SUGGESTED.map((q) => (
                    <button key={q} onClick={() => sendMessage(q)} className="text-xs px-3 py-1.5 rounded-full border border-border hover:bg-accent">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
              >
                {msg.role === 'assistant' && <Bot className="h-8 w-8 shrink-0 text-primary" />}
                <div className={`max-w-[80%] rounded-lg p-3 text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
                  <p>{msg.content}</p>
                  {msg.structured && (
                    <div className="mt-2 space-y-1 pt-2 border-t border-border/50">
                      {msg.structured.confidence && (
                        <Badge variant="outline" className="text-xs">{Math.round(msg.structured.confidence * 100)}% confidence</Badge>
                      )}
                      {(msg.structured.nextSteps || []).slice(0, 2).map((s, j) => (
                        <p key={j} className="text-xs opacity-80">→ {s}</p>
                      ))}
                    </div>
                  )}
                </div>
                {msg.role === 'user' && <User className="h-8 w-8 shrink-0" />}
              </motion.div>
            ))}

            {loading && (
              <div className="flex gap-3">
                <Bot className="h-8 w-8 text-primary animate-pulse" />
                <div className="bg-secondary rounded-lg p-3 text-sm">Thinking...</div>
              </div>
            )}
            <div ref={bottomRef} />
          </CardContent>

          <div className="p-4 border-t border-border flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your farming question..."
              className="min-h-[44px] max-h-32"
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
            />
            <Button onClick={() => sendMessage(input)} disabled={loading || !input.trim()} size="icon">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}

export default function AIChat() {
  return (
    <ProtectedRoute roles={['farmer', 'buyer', 'admin']}>
      <AIChatContent />
    </ProtectedRoute>
  );
}
