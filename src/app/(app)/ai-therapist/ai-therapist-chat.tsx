'use client';

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect, useRef, useState } from 'react';
import { getResponse } from './actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, Loader2, Send, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { AITherapistOutput } from '@/ai/flows/ai-therapist.dtos';

type Message = {
  role: 'user' | 'model';
  content: string;
};

type FormState = {
  data?: AITherapistOutput;
  errors?: { newMessage?: string[] };
  message?: string;
} | null;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="icon" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
      <span className="sr-only">Send message</span>
    </Button>
  );
}

export function AITherapistChat() {
  const [state, formAction] = useActionState<FormState, FormData>(getResponse, null);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { pending } = useFormStatus();
  
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Hello, I'm Aura. I'm here to listen. What's on your mind today?" }
  ]);
  const [pendingUserMessage, setPendingUserMessage] = useState<string | null>(null);

  useEffect(() => {
    if (state?.message) {
      toast({
        title: 'Error',
        description: state.message,
        variant: 'destructive',
      });
      setPendingUserMessage(null); // Clear pending message on error
    }
    if (state?.data) {
      const newMessages: Message[] = [];
      if (pendingUserMessage) {
        newMessages.push({ role: 'user', content: pendingUserMessage });
      }
      newMessages.push({ role: 'model', content: state.data });
      
      setMessages(prev => [...prev, ...newMessages]);
      setPendingUserMessage(null);
      formRef.current?.reset();
    }
  }, [state, toast, pendingUserMessage]);

  useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
            top: scrollAreaRef.current.scrollHeight,
            behavior: 'smooth',
        });
    }
  }, [messages, pendingUserMessage]);
  
  const handleFormSubmit = (formData: FormData) => {
    const newMessage = formData.get('newMessage') as string;
    if (newMessage.trim() && !pending) {
        setPendingUserMessage(newMessage);
        formData.set('history', JSON.stringify(messages));
        formAction(formData);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-6">
          {messages.map((message, index) => (
            <div key={index} className={cn("flex items-start gap-4", message.role === 'user' ? 'justify-end' : '')}>
              {message.role === 'model' && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback><Bot /></AvatarFallback>
                </Avatar>
              )}
              <div className={cn("max-w-[75%] rounded-lg p-3 text-sm", message.role === 'model' ? 'bg-muted' : 'bg-primary text-primary-foreground')}>
                <p>{message.content}</p>
              </div>
               {message.role === 'user' && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback><User /></AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {pendingUserMessage && (
             <div className="flex items-start gap-4 justify-end">
                <div className="bg-primary text-primary-foreground max-w-[75%] rounded-lg p-3 text-sm">
                    <p>{pendingUserMessage}</p>
                </div>
                <Avatar className="h-8 w-8">
                    <AvatarFallback><User /></AvatarFallback>
                </Avatar>
            </div>
          )}
          {pending && (
             <div className="flex items-start gap-4">
                <Avatar className="h-8 w-8">
                  <AvatarFallback><Bot /></AvatarFallback>
                </Avatar>
                <div className="bg-muted rounded-lg p-3 text-sm">
                    <Loader2 className="h-4 w-4 animate-spin" />
                </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <div className="border-t p-4">
        <form ref={formRef} action={handleFormSubmit} className="flex items-center gap-2">
            <input type="hidden" name="history" value={JSON.stringify(messages)} />
            <Textarea
              id="newMessage"
              name="newMessage"
              placeholder="Type your message..."
              className="flex-1 resize-none"
              rows={1}
              required
              disabled={pending}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    formRef.current?.requestSubmit();
                }
              }}
            />
            <SubmitButton />
        </form>
         {state?.errors?.newMessage && <p className="text-sm font-medium text-destructive mt-2">{state.errors.newMessage[0]}</p>}
      </div>
    </div>
  );
}