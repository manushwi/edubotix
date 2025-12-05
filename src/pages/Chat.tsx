import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MessageSquare, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChatMessage, TypingIndicator } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { PDFInfoBadge } from '@/components/PDFInfoBadge';
import { useToast } from '@/hooks/use-toast';
import type { Message, PDFDocument } from '@/types/chat';
import { supabase } from '@/integrations/supabase/client';

export default function Chat() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [pdfDocument, setPdfDocument] = useState<PDFDocument | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedPdf = sessionStorage.getItem('pdfDocument');
    if (!storedPdf) {
      navigate('/');
      return;
    }
    
    try {
      const parsed = JSON.parse(storedPdf) as PDFDocument;
      setPdfDocument(parsed);
      
      // Add welcome message
      setMessages([{
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `I've loaded "${parsed.fileName}" (${parsed.pageCount} pages). Feel free to ask me anything about this document in English, Hindi, or Hinglish!\n\nमैंने आपका PDF लोड कर लिया है। कृपया अपने प्रश्न पूछें!`,
        timestamp: new Date(),
      }]);
    } catch {
      navigate('/');
    }
  }, [navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (content: string) => {
    if (!pdfDocument) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Prepare chat history for context
      const chatHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      const response = await supabase.functions.invoke('chat-with-pdf', {
        body: {
          message: content,
          pdfText: pdfDocument.text,
          chatHistory,
        },
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      const data = response.data;

      if (data.error) {
        throw new Error(data.error);
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to get response. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (pdfDocument) {
      setMessages([{
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `Chat cleared. Feel free to ask me anything about "${pdfDocument.fileName}"!`,
        timestamp: new Date(),
      }]);
    }
  };

  const handleBack = () => {
    sessionStorage.removeItem('pdfDocument');
    navigate('/');
  };

  if (!pdfDocument) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              className="hover:bg-secondary"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-button">
                <MessageSquare className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-semibold text-foreground hidden sm:inline">
                ChatPDF
              </span>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearChat}
            className="text-muted-foreground hover:text-foreground"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear Chat
          </Button>
        </div>
      </header>

      {/* PDF Info */}
      <div className="container mx-auto px-4 py-4">
        <PDFInfoBadge document={pdfDocument} />
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-4 py-6 space-y-6">
          {messages.map((message, index) => (
            <ChatMessage key={message.id} message={message} index={index} />
          ))}
          {isLoading && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="sticky bottom-0 bg-gradient-to-t from-background via-background to-transparent pt-8 pb-6">
        <div className="container mx-auto px-4 max-w-3xl">
          <ChatInput onSend={handleSend} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
