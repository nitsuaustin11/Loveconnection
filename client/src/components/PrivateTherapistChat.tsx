import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { Brain, Send, Loader2, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'therapist';
  timestamp: Date;
  isLoading?: boolean;
}

interface PrivateTherapistChatProps {
  emotion: string;
  emotionResponse: any;
  user: any;
  onComplete: (sessionData: any) => void;
  onSendBubble: () => void;
}

export default function PrivateTherapistChat({
  emotion,
  emotionResponse,
  user,
  onComplete,
  onSendBubble
}: PrivateTherapistChatProps) {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isReadyToSend, setIsReadyToSend] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize the chat with a greeting
  useEffect(() => {
    initializeTherapySession();
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const initializeTherapySession = async () => {
    try {
      // Start a new therapy session
      const response = await apiRequest('POST', '/api/therapy-sessions', {
        emotion,
        userId: user.id,
        userNeeds: `${user.primaryNeed}/${user.secondaryNeed}`,
        emotionContext: emotionResponse
      });
      
      const data = await response.json();
      setSessionId(data.sessionId);
      
      // Add initial therapist message
      const initialMessage: Message = {
        id: '1',
        text: data.initialMessage || `I understand you're feeling ${emotion.toLowerCase()}. This is a safe space for you to explore these feelings privately. What's on your mind right now?`,
        sender: 'therapist',
        timestamp: new Date()
      };
      setMessages([initialMessage]);
    } catch (error) {
      console.error('Failed to initialize therapy session:', error);
      const fallbackMessage: Message = {
        id: '1',
        text: `I see you're feeling ${emotion.toLowerCase()}. Let's explore what's behind these feelings. What specific situation or thought triggered this emotion for you?`,
        sender: 'therapist',
        timestamp: new Date()
      };
      setMessages([fallbackMessage]);
    }
  };

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Add loading message
    const loadingMessage: Message = {
      id: `loading-${Date.now()}`,
      text: 'Thinking...',
      sender: 'therapist',
      timestamp: new Date(),
      isLoading: true
    };
    setMessages(prev => [...prev, loadingMessage]);

    try {
      // Send message to therapy API
      const response = await apiRequest('POST', '/api/therapy-sessions/message', {
        sessionId: sessionId || `temp-${user.id}-${Date.now()}`,
        message: inputValue,
        emotion,
        userNeeds: `${user.primaryNeed}/${user.secondaryNeed}`,
        emotionContext: emotionResponse
      });

      const data = await response.json();
      
      // Remove loading message and add real response
      setMessages(prev => {
        const filtered = prev.filter(m => !m.isLoading);
        return [...filtered, {
          id: Date.now().toString(),
          text: data.response,
          sender: 'therapist',
          timestamp: new Date()
        }];
      });

      // Check if user is ready to send bubble
      if (data.readyToSendBubble || inputValue.toLowerCase().includes('ready to send') || 
          inputValue.toLowerCase().includes('send bubble')) {
        setIsReadyToSend(true);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      
      // Remove loading message and show error
      setMessages(prev => prev.filter(m => !m.isLoading));
      
      toast({
        title: "Connection issue",
        description: "Unable to connect to therapist. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleSendBubble = () => {
    // Save session data before sending bubble
    onComplete({
      sessionId,
      messages: messages.filter(m => !m.isLoading),
      emotion,
      timestamp: new Date()
    });
    onSendBubble();
  };

  return (
    <div className="flex flex-col h-[500px]">
      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4 border rounded-lg mb-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  message.isLoading
                    ? 'bg-purple-100 animate-pulse'
                    : message.sender === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-900 border border-purple-200'
                }`}
              >
                {message.sender === 'therapist' && !message.isLoading && (
                  <div className="flex items-center mb-1">
                    <Brain className="h-3 w-3 mr-1" />
                    <span className="text-xs font-medium">Therapist</span>
                  </div>
                )}
                {message.isLoading ? (
                  <div className="flex items-center">
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    <span className="text-sm">{message.text}</span>
                  </div>
                ) : (
                  <div className="text-sm whitespace-pre-wrap">{message.text}</div>
                )}
                <div className="text-xs opacity-75 mt-1">
                  {message.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Ready to Send Bubble Prompt */}
      {isReadyToSend && (
        <Card className="mb-4 bg-green-50 border-green-200">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-800">Ready to share with your partner?</p>
                <p className="text-xs text-green-600 mt-1">
                  You've explored your feelings. You can now send an emotion bubble.
                </p>
              </div>
              <Button
                onClick={handleSendBubble}
                size="sm"
                className="bg-green-600 hover:bg-green-700"
              >
                <Send className="h-4 w-4 mr-2" />
                Send Bubble
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Input Area */}
      <div className="flex space-x-2">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Share your thoughts..."
          disabled={isLoading}
          className="flex-1"
        />
        <Button
          onClick={sendMessage}
          disabled={!inputValue.trim() || isLoading}
          size="icon"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setInputValue("I'm ready to send an emotion bubble to my partner")}
          disabled={isLoading}
        >
          <ArrowRight className="h-3 w-3 mr-1" />
          Ready to Send Bubble
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setInputValue("Can you help me understand why I feel this way?")}
          disabled={isLoading}
        >
          Help Me Understand
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setInputValue("What questions should I consider?")}
          disabled={isLoading}
        >
          Give Me Questions
        </Button>
      </div>
    </div>
  );
}