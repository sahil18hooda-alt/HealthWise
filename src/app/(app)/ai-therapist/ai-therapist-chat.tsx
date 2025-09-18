'use client';

import { useState, useEffect, useRef, FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send, RefreshCw, User, Sparkles } from 'lucide-react';
import { getResponse } from './actions';
import { v4 as uuidv4 } from 'uuid';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

type Message = {
  role: 'user' | 'model';
  content: string;
};

export function AITherapistChat() {
  const [sessionId, setSessionId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isPending, setIsPending] = useState(false);
  const [input, setInput] = useState('');
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let storedSessionId = localStorage.getItem('aiTherapistSessionId');
    if (!storedSessionId) {
      storedSessionId = uuidv4();
      localStorage.setItem('aiTherapistSessionId', storedSessionId);
    }
    setSessionId(storedSessionId);

    const storedMessages = localStorage.getItem(`aiTherapistMessages_${storedSessionId}`);
    if (storedMessages) {
      setMessages(JSON.parse(storedMessages));
    } else {
      setMessages([{ role: 'model', content: 'Hello, I\'m Aura. How are you feeling today?' }]);
    }
  }, []);

  useEffect(() => {
    if (sessionId) {
      localStorage.setItem(`aiTherapistMessages_${sessionId}`, JSON.stringify(messages));
    }
    // Auto-scroll to bottom
    setTimeout(() => {
      if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (viewport) {
          viewport.scrollTop = viewport.scrollHeight;
        }
      }
    }, 100);
  }, [messages, sessionId]);

  const handleNewSession = () => {
    const newSessionId = uuidv4();
    localStorage.setItem('aiTherapistSessionId', newSessionId);
    setSessionId(newSessionId);
    const initialMessage: Message[] = [{ role: 'model', content: 'Hello, I\'m Aura. How are you feeling today?' }];
    setMessages(initialMessage);
    localStorage.setItem(`aiTherapistMessages_${newSessionId}`, JSON.stringify(initialMessage));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    const newUserMessage: Message = { role: 'user', content: input };
    const newMessages = [...messages, newUserMessage];
    setMessages(newMessages);
    setInput('');
    setIsPending(true);

    try {
      const result = await getResponse({
        message: input,
        history: messages,
      });
      
      if ('response' in result) {
        setMessages([...newMessages, { role: 'model', content: result.response }]);
      } else {
        toast({
            title: "Error",
            description: result.error,
            variant: "destructive"
        })
        setMessages(messages); // Revert to previous state on error
      }
    } catch (error) {
        toast({
            title: "Error",
            description: "An unexpected error occurred. Please try again.",
            variant: "destructive"
        })
        setMessages(messages); // Revert to previous state on error
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-card border rounded-lg shadow-sm">
      <div className="flex-1 min-h-0">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="p-4 md:p-6 space-y-6">
            {messages.map((message, index) => (
              <div key={index} className={cn('flex items-start gap-3', message.role === 'user' ? 'justify-end' : 'justify-start')}>
                {message.role === 'model' && (
                  <Avatar className="w-8 h-8 border">
                    <AvatarFallback className="bg-primary/10 text-primary"><Sparkles className="h-4 w-4" /></AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    'max-w-[75%] rounded-2xl p-3 text-sm whitespace-pre-wrap',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-none'
                      : 'bg-muted rounded-bl-none'
                  )}
                >
                  {message.content}
                </div>
                 {message.role === 'user' && (
                  <Avatar className="w-8 h-8 border">
                    <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {isPending && (
              <div className="flex items-start gap-3 justify-start">
                <Avatar className="w-8 h-8 border">
                   <AvatarFallback className="bg-primary/10 text-primary"><Sparkles className="h-4 w-4" /></AvatarFallback>
                </Avatar>
                <div className="bg-muted rounded-2xl p-3 text-sm rounded-bl-none flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Aura is thinking...</span>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
      <div className="border-t p-4 bg-background/50 rounded-b-lg">
        <form onSubmit={handleSubmit} className="relative">
          <Textarea
            placeholder="Type your message here..."
            className="w-full resize-none pr-28 min-h-[48px]"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e as any);
              }
            }}
            disabled={isPending}
          />
          <div className="absolute top-1/2 right-3 -translate-y-1/2 flex items-center gap-2">
             <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleNewSession}
                disabled={isPending}
                aria-label="New Session"
             >
                <RefreshCw className="h-5 w-5" />
             </Button>
            <Button type="submit" size="icon" disabled={isPending || !input.trim()} aria-label="Send Message">
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
