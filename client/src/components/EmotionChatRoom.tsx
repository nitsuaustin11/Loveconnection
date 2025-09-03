import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { MessageCircle, Send, Heart, Users, X, Info, User, Clock, AlertCircle, Brain, Sparkles, Loader2, HelpCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

interface Message {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  timestamp: Date;
  isAI?: boolean;
  isLoading?: boolean;
}

interface EmotionChatRoomProps {
  bubble: {
    id: string;
    senderId: string;
    receiverId: string;
    emotion: string;
    emotionTiming: string;
    emotionIntensity: number;
    dailyEffects: string[];
    eventDescription: string;
    emotionTrigger: string;
    personalStory: string;
    constructiveExpression: string;
    partnerContribution: string;
    informedMessage: string;
    status: string;
    partnerEmotionCheck?: {
      emotion: string;
      emotionTiming: string;
      emotionIntensity: number;
      dailyEffects: string[];
      eventDescription: string;
      emotionTrigger: string;
      personalStory: string;
      constructiveExpression: string;
      partnerContribution: string;
      informedMessage: string;
    };
    chatRoomId?: string;
    createdAt: string;
  };
  onClose: () => void;
}

export default function EmotionChatRoom({ bubble, onClose }: EmotionChatRoomProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [activeResponseTab, setActiveResponseTab] = useState<'sender' | 'partner'>('sender');
  const [showAIAnalysis, setShowAIAnalysis] = useState(false);
  const [aiAnalysis, setAIAnalysis] = useState<any>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [initialSummariesGenerated, setInitialSummariesGenerated] = useState(false);
  const [therapistQuestion, setTherapistQuestion] = useState('');
  const [showTherapistDialog, setShowTherapistDialog] = useState(false);
  const [sendingQuestion, setSendingQuestion] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Generate initial AI conversation starters when both partners have checked in
  useEffect(() => {
    if (!bubble.chatRoomId || !bubble.partnerEmotionCheck || initialSummariesGenerated) return;

    // Prevent multiple runs
    setInitialSummariesGenerated(true);
    
    const generateInitialConversation = async () => {
      try {
        const isInitiator = user?.id === bubble.senderId;
        const senderId = bubble.senderId;
        const receiverId = bubble.receiverId;
        
        // Get conversation starters
        const response = await fetch('/api/conversation-starter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            senderId,
            receiverId,
            bubbleId: bubble.id
          })
        });

        if (response.ok) {
          const starters = await response.json();
          const messages: Message[] = [];
          
          // Add welcome message
          messages.push({
            id: `welcome-${Date.now()}`,
            text: "Both of you have shared your emotional states. I'm here to help you connect and understand each other better.",
            senderId: 'ai-therapist',
            senderName: 'Therapist',
            timestamp: new Date(),
            isAI: true
          });
          
          // Add personalized intro for current user
          const intro = isInitiator ? starters.senderIntro : starters.receiverIntro;
          if (intro) {
            messages.push({
              id: `intro-${Date.now()}-${Math.random()}`,
              text: intro,
              senderId: 'ai-therapist',
              senderName: 'Therapist (to you)',
              timestamp: new Date(),
              isAI: true
            });
          }
          
          // Add conversation starters
          if (starters.starterPrompts && starters.starterPrompts.length > 0) {
            const promptsText = "Here are some ways to start your conversation:\n\n" + 
              starters.starterPrompts.map((p: string, i: number) => `${i + 1}. "${p}"`).join('\n');
            
            messages.push({
              id: `prompts-${Date.now()}`,
              text: promptsText,
              senderId: 'ai-therapist',
              senderName: 'Therapist',
              timestamp: new Date(),
              isAI: true
            });
          }
          
          setMessages(prev => [...prev, ...messages]);
        }
        setInitialSummariesGenerated(true);
      } catch (error) {
        console.error('Failed to generate initial conversation:', error);
      }
    };

    generateInitialConversation();
  }, [bubble, user?.id, initialSummariesGenerated]);

  // WebSocket connection and message handling
  useEffect(() => {
    if (!bubble.chatRoomId) return;

    let isSubscribed = true;
    let reconnectTimeout: NodeJS.Timeout;
    let socket: WebSocket | null = null;

    // Load existing messages
    const loadMessages = async () => {
      try {
        const response = await fetch(`/api/chat-messages/${bubble.chatRoomId}`);
        if (response.ok && isSubscribed) {
          const data = await response.json();
          const loadedMessages = data.map((msg: any) => ({
            id: msg.id,
            text: msg.text,
            senderId: msg.senderId,
            senderName: msg.senderName,
            timestamp: new Date(msg.createdAt),
            isAI: msg.type === 'ai'
          }));
          setMessages(loadedMessages);
        }
      } catch (err) {
        if (isSubscribed) {
          toast({
            title: "Failed to load messages",
            description: "Please refresh the page",
            variant: "destructive"
          });
        }
      }
    };

    // Connect to WebSocket with reconnection logic
    const connectWebSocket = () => {
      if (!isSubscribed) return;
      
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        if (!isSubscribed) return;
        setWsConnected(true);
        // Join the specific chat room
        socket?.send(JSON.stringify({
          type: 'join',
          roomId: bubble.chatRoomId,
          userId: user?.id,
          username: user?.username
        }));
      };

      socket.onmessage = (event) => {
        if (!isSubscribed) return;
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'message') {
            const newMsg: Message = {
              id: data.id,
              text: data.text,
              senderId: data.senderId,
              senderName: data.senderName,
              timestamp: new Date(data.timestamp),
              isAI: data.isAI || false
            };
            
            // Remove loading indicator if this is an AI message
            if (data.isAI) {
              setMessages(prev => prev.filter(m => !m.isLoading));
            }
            
            // Prevent duplicate messages
            setMessages(prev => {
              const exists = prev.some(m => m.id === newMsg.id);
              return exists ? prev : [...prev, newMsg];
            });
          } else if (data.type === 'system') {
            // Handle system messages
            const sysMsg: Message = {
              id: `sys-${Date.now()}-${Math.random()}`,
              text: data.text,
              senderId: 'system',
              senderName: 'System',
              timestamp: new Date(),
              isAI: false
            };
            setMessages(prev => [...prev, sysMsg]);
        }
      } catch (error) {
        console.error('Error parsing message:', error);
      }
    };

      socket.onerror = (error) => {
        if (isSubscribed) {
          setWsConnected(false);
        }
      };

      socket.onclose = () => {
        if (isSubscribed) {
          setWsConnected(false);
          // Attempt to reconnect after 3 seconds
          reconnectTimeout = setTimeout(() => {
            if (isSubscribed) {
              connectWebSocket();
            }
          }, 3000);
        }
      };

      setWs(socket);
    };

    loadMessages();
    connectWebSocket();

    return () => {
      isSubscribed = false;
      clearTimeout(reconnectTimeout);
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, [bubble.chatRoomId, user?.id, user?.username]);

  const sendMessage = () => {
    if (!newMessage.trim() || !ws || !wsConnected) {
      if (!wsConnected) {
        toast({
          title: "Connection Issue",
          description: "Please wait for connection to establish",
          variant: "destructive"
        });
      }
      return;
    }

    const trimmedMessage = newMessage.trim();
    if (trimmedMessage.length > 1000) {
      toast({
        title: "Message too long",
        description: "Please keep messages under 1000 characters",
        variant: "destructive"
      });
      return;
    }

    const message = {
      type: 'message',
      roomId: bubble.chatRoomId,
      text: trimmedMessage,
      senderId: user?.id,
      senderName: user?.username,
      timestamp: new Date()
    };

    ws.send(JSON.stringify(message));
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const askTherapistQuestion = () => {
    if (!therapistQuestion.trim() || !ws || !wsConnected) {
      if (!wsConnected) {
        toast({
          title: "Connection Issue",
          description: "Please wait for connection to establish",
          variant: "destructive"
        });
      }
      return;
    }

    setSendingQuestion(true);
    
    // Send question to therapist
    ws.send(JSON.stringify({
      type: 'therapist-question',
      roomId: bubble.chatRoomId,
      question: therapistQuestion.trim()
    }));
    
    // Clear question and close dialog
    setTherapistQuestion('');
    setShowTherapistDialog(false);
    setSendingQuestion(false);
    
    toast({
      title: "Question sent",
      description: "The therapist will respond shortly"
    });
  };

  const requestAIHelp = () => {
    if (!ws || !bubble.chatRoomId || !wsConnected) {
      toast({
        title: "Connection Issue",
        description: "Please wait for connection to establish",
        variant: "destructive"
      });
      return;
    }
    
    // Add loading indicator
    const loadingMsg: Message = {
      id: `loading-${Date.now()}`,
      text: "Therapist is thinking...",
      senderId: 'ai-therapist',
      senderName: 'Therapist',
      timestamp: new Date(),
      isAI: true,
      isLoading: true
    };
    setMessages(prev => [...prev, loadingMsg]);
    
    const isInitiator = user?.id === bubble.senderId;
    const myEmotion = isInitiator ? bubble : bubble.partnerEmotionCheck;
    const partnerEmotion = isInitiator ? bubble.partnerEmotionCheck : bubble;
    
    const context = `Context: Both partners are experiencing emotional challenges.
${user?.username} is feeling ${myEmotion?.emotion} (intensity ${myEmotion?.emotionIntensity}/10) due to: "${myEmotion?.emotionTrigger}".
Their partner is feeling ${partnerEmotion?.emotion} (intensity ${partnerEmotion?.emotionIntensity}/10) due to: "${partnerEmotion?.emotionTrigger}".
${user?.username} wants: "${myEmotion?.constructiveExpression}".
Partner wants: "${partnerEmotion?.constructiveExpression}".
Help them bridge understanding and connect.`;
    
    ws.send(JSON.stringify({
      type: 'ai-request',
      roomId: bubble.chatRoomId,
      context: context
    }));
  };

  const getAIAnalysis = async () => {
    setLoadingAI(true);
    try {
      const partnerId = bubble.senderId === user?.id ? bubble.receiverId : bubble.senderId;
      const response = await fetch('/api/ai-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId1: user?.id,
          userId2: partnerId,
          bubbleId: bubble.id
        })
      });
      
      if (response.ok) {
        const analysis = await response.json();
        setAIAnalysis(analysis);
        setShowAIAnalysis(true);
      }
    } catch (error) {
      console.error('Failed to get AI analysis:', error);
      toast({
        title: "Analysis Error",
        description: "Failed to get therapist analysis",
        variant: "destructive"
      });
    } finally {
      setLoadingAI(false);
    }
  };

  // Determine which response belongs to which partner
  const isSender = user?.id === bubble.senderId;
  const myResponse = isSender ? bubble : bubble.partnerEmotionCheck;
  const partnerResponse = isSender ? bubble.partnerEmotionCheck : bubble;

  const formatTiming = (timing: string) => {
    const timingLabels: { [key: string]: string } = {
      '10min': '10 minutes ago',
      '1hour': 'An hour ago',
      'hours': 'Several hours ago',
      'yesterday': 'Yesterday',
      '2days': 'Two days ago',
      '3days+': 'More than 3 days ago'
    };
    return timingLabels[timing] || timing;
  };

  const formatEffects = (effects: string[]) => {
    const effectLabels: { [key: string]: string } = {
      'distracted': "Can't focus",
      'energy': 'Feeling drained',
      'motivation': 'Lost motivation',
      'irritable': 'More irritable',
      'withdrawn': 'Withdrawing from others',
      'physical': 'Physical tension',
      'sleep': 'Affecting sleep',
      'appetite': 'Changed appetite'
    };
    return effects.map(e => effectLabels[e] || e).join(', ');
  };

  const renderEmotionResponse = (response: any, label: string) => {
    if (!response) return null;

    return (
      <div className="space-y-4">
        {/* Emotion Overview */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold flex items-center">
              <Heart className="h-4 w-4 mr-2 text-red-500" />
              {label}'s Emotional State
            </h4>
            <Badge className="ml-2">{response.emotion}</Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-600">Intensity:</span>
              <span className="ml-2 font-medium">{response.emotionIntensity}/10</span>
            </div>
            <div>
              <span className="text-gray-600">Started:</span>
              <span className="ml-2 font-medium">{formatTiming(response.emotionTiming)}</span>
            </div>
          </div>
          
          {response.dailyEffects?.length > 0 && (
            <div className="mt-2">
              <span className="text-gray-600 text-sm">Effects:</span>
              <p className="text-sm font-medium mt-1">{formatEffects(response.dailyEffects)}</p>
            </div>
          )}
        </div>

        {/* Context & Event */}
        <div className="bg-orange-50 p-4 rounded-lg">
          <h5 className="font-medium text-orange-900 mb-2 flex items-center">
            <Clock className="h-4 w-4 mr-2" />
            Context & Event
          </h5>
          
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-600 mb-1">What happened:</p>
              <p className="text-sm bg-white p-2 rounded">{response.eventDescription}</p>
            </div>
            
            <div>
              <p className="text-xs text-gray-600 mb-1">Specific trigger:</p>
              <p className="text-sm bg-white p-2 rounded">{response.emotionTrigger}</p>
            </div>
          </div>
        </div>

        {/* Personal Reflection */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h5 className="font-medium text-blue-900 mb-2 flex items-center">
            <User className="h-4 w-4 mr-2" />
            Personal Reflection
          </h5>
          
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-600 mb-1">Their internal story:</p>
              <p className="text-sm bg-white p-2 rounded">{response.personalStory}</p>
            </div>
            
            <div>
              <p className="text-xs text-gray-600 mb-1">How they want to express:</p>
              <p className="text-sm bg-white p-2 rounded">{response.constructiveExpression}</p>
            </div>
          </div>
        </div>

        {/* Partner Context */}
        <div className="bg-green-50 p-4 rounded-lg">
          <h5 className="font-medium text-green-900 mb-2 flex items-center">
            <Users className="h-4 w-4 mr-2" />
            Partner Context
          </h5>
          
          <div>
            <p className="text-xs text-gray-600 mb-1">Partner's contribution:</p>
            <p className="text-sm bg-white p-2 rounded">{response.partnerContribution}</p>
          </div>
        </div>

        {/* Informed Message */}
        {response.informedMessage && (
          <div className="bg-purple-50 p-4 rounded-lg">
            <h5 className="font-medium text-purple-900 mb-2 flex items-center">
              <Info className="h-4 w-4 mr-2" />
              Understanding Message
            </h5>
            <p className="text-sm">{response.informedMessage}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 md:p-4 z-50">
      <Card className="w-full max-w-full md:max-w-6xl h-full md:h-[90vh] flex flex-col">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 py-2 md:py-3">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-1 md:space-x-2">
              <Users className="h-5 w-5 md:h-6 md:w-6 text-purple-600" />
              <span className="text-sm md:text-base">Emotion Chat Room</span>
              {wsConnected ? (
                <Badge variant="outline" className="bg-green-50">Connected</Badge>
              ) : (
                <Badge variant="outline" className="bg-red-50">Connecting...</Badge>
              )}
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
          {/* Mobile: Tab view, Desktop: Side-by-side */}
          <div className="flex flex-1 overflow-hidden">
            {/* Chat Messages - Main Area */}
            <div className="flex-1 flex flex-col min-w-0">
              {/* Emotion Context Header */}
              <div className="p-2 md:p-3 bg-blue-50 border-b">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <Info className="h-4 w-4 text-blue-600 flex-shrink-0" />
                    <span className="text-xs md:text-sm font-medium text-blue-900">Emotion Summary</span>
                  </div>
                  <div className="flex gap-1 md:gap-2 flex-wrap">
                    <Badge variant="outline" className="text-[10px] md:text-xs">
                      You: {myResponse?.emotion || 'Unknown'} ({myResponse?.emotionIntensity || 0}/10)
                    </Badge>
                    <Badge variant="outline" className="text-[10px] md:text-xs">
                      Partner: {partnerResponse?.emotion || 'Waiting'} 
                      {partnerResponse && ` (${partnerResponse.emotionIntensity}/10)`}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <ScrollArea className="flex-1 p-2 md:p-4 min-h-0">
                {messages.length === 0 && (
                  <div className="text-center text-gray-500 mt-8">
                    <MessageCircle className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                    <p>Start your emotional dialogue</p>
                    <p className="text-sm mt-2">Messages will appear here</p>
                  </div>
                )}
                
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`mb-3 flex ${
                      message.isAI ? 'justify-center' : 
                      message.senderId === user?.id ? 'justify-end' : 
                      message.senderId === 'system' ? 'justify-center' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[90%] md:max-w-[70%] rounded-lg p-2 md:p-3 text-sm md:text-base ${
                        message.isLoading
                          ? 'bg-gradient-to-r from-purple-100 to-pink-100 animate-pulse'
                          : message.isAI
                          ? 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-900 border border-purple-200'
                          : message.senderId === 'system'
                          ? 'bg-gray-100 text-gray-600 text-sm italic'
                          : message.senderId === user?.id
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <div className="text-xs opacity-75 mb-1 flex items-center">
                        {message.isLoading && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                        {message.isAI && !message.isLoading && <Brain className="h-3 w-3 mr-1" />}
                        {message.senderName}
                      </div>
                      <div className="break-words">{message.text}</div>
                      <div className="text-xs opacity-75 mt-1">
                        {message.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </ScrollArea>

              {/* Message Input Area */}
              <div className="border-t bg-white flex-shrink-0">
                {/* AI Controls - Mobile: Above input, Desktop: Below input */}
                <div className="md:hidden p-2 border-b bg-gradient-to-r from-purple-50 to-pink-50">
                  <div className="flex gap-1 flex-wrap">
                    <Dialog open={showTherapistDialog} onOpenChange={setShowTherapistDialog}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 text-xs min-w-0 px-2 bg-white hover:bg-purple-50"
                          disabled={!wsConnected}
                        >
                          <HelpCircle className="h-3 w-3 mr-1" />
                          <span>Ask Therapist</span>
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Ask the Therapist</DialogTitle>
                          <DialogDescription>
                            What would you like to know? The therapist will provide guidance for both of you.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <Textarea
                            placeholder="Type your question here..."
                            value={therapistQuestion}
                            onChange={(e) => setTherapistQuestion(e.target.value)}
                            className="min-h-[100px]"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setShowTherapistDialog(false)}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={askTherapistQuestion}
                            disabled={!therapistQuestion.trim() || sendingQuestion}
                          >
                            {sendingQuestion ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Sending...
                              </>
                            ) : (
                              'Send Question'
                            )}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    
                    <Button
                      onClick={requestAIHelp}
                      variant="outline"
                      size="sm"
                      className="flex-1 px-2 text-xs bg-white hover:bg-purple-50"
                      disabled={!bubble.partnerEmotionCheck || !wsConnected}
                    >
                      <Sparkles className="h-3 w-3 mr-1" />
                      <span>AI Assist</span>
                    </Button>
                    
                    <Button
                      onClick={getAIAnalysis}
                      variant="outline"
                      size="sm"
                      className="flex-1 px-2 text-xs bg-white hover:bg-purple-50"
                      disabled={loadingAI || !bubble.partnerEmotionCheck}
                    >
                      <Brain className="h-3 w-3 mr-1" />
                      <span>{loadingAI ? 'Analyzing' : 'Analysis'}</span>
                    </Button>
                  </div>
                </div>
                
                {/* Message Input */}
                <div className="p-2 md:p-3">
                  <div className="flex space-x-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder={wsConnected ? "Share your feelings..." : "Connecting..."}
                      className="flex-1 text-sm md:text-base"
                      disabled={!wsConnected}
                    />
                    <Button 
                      onClick={sendMessage}
                      disabled={!newMessage.trim() || !wsConnected}
                      size="sm"
                      className="px-3"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {/* AI Controls - Desktop only (below input) */}
                  <div className="hidden md:flex gap-2 flex-wrap mt-2">
                    <Dialog open={showTherapistDialog} onOpenChange={setShowTherapistDialog}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 text-sm min-w-0 px-2"
                          disabled={!wsConnected}
                        >
                          <HelpCircle className="h-4 w-4 mr-2" />
                          <span>Ask Question</span>
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Ask the Therapist</DialogTitle>
                          <DialogDescription>
                            What would you like to know? The therapist will provide guidance for both of you.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <Textarea
                            placeholder="Type your question here..."
                            value={therapistQuestion}
                            onChange={(e) => setTherapistQuestion(e.target.value)}
                            className="min-h-[100px]"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setShowTherapistDialog(false)}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={askTherapistQuestion}
                            disabled={!therapistQuestion.trim() || sendingQuestion}
                          >
                            {sendingQuestion ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Sending...
                              </>
                            ) : (
                              'Send Question'
                            )}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    
                    <Button
                      onClick={requestAIHelp}
                      variant="outline"
                      size="sm"
                      className="flex-1 px-2"
                      disabled={!bubble.partnerEmotionCheck || !wsConnected}
                    >
                      <Sparkles className="h-4 w-4 mr-2" />
                      <span>AI Join Chat</span>
                    </Button>
                    
                    <Button
                      onClick={getAIAnalysis}
                      variant="outline"
                      size="sm"
                      className="flex-1 px-2"
                      disabled={loadingAI || !bubble.partnerEmotionCheck}
                    >
                      <Brain className="h-4 w-4 mr-2" />
                      <span>{loadingAI ? 'Analyzing...' : 'Full Analysis'}</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sidebar - Hidden on mobile, shown on desktop */}
            <div className="hidden md:flex w-80 bg-gray-50 border-l overflow-hidden flex-col">
              <div className="p-3 bg-white border-b">
                <h3 className="font-semibold text-sm flex items-center">
                  <Heart className="h-4 w-4 mr-2 text-red-500" />
                  Emotional Responses
                </h3>
              </div>
              
              <Tabs value={activeResponseTab} onValueChange={(v) => setActiveResponseTab(v as any)} className="flex-1 flex flex-col">
                <TabsList className="grid w-full grid-cols-2 mx-3 mt-2" style={{width: 'calc(100% - 1.5rem)'}}>
                  <TabsTrigger value="sender" className="text-xs">
                    {isSender ? 'Your Response' : "Partner's"}
                  </TabsTrigger>
                  <TabsTrigger value="partner" disabled={!partnerResponse} className="text-xs">
                    {isSender ? "Partner's" : 'Your Response'}
                  </TabsTrigger>
                </TabsList>
                
                <ScrollArea className="flex-1">
                  <TabsContent value="sender" className="px-3 pb-3 mt-3">
                    {renderEmotionResponse(
                      isSender ? bubble : bubble.partnerEmotionCheck,
                      isSender ? 'You' : 'Partner'
                    )}
                  </TabsContent>
                  
                  <TabsContent value="partner" className="px-3 pb-3 mt-3">
                    {partnerResponse ? (
                      renderEmotionResponse(
                        isSender ? bubble.partnerEmotionCheck : bubble,
                        isSender ? 'Partner' : 'You'
                      )
                    ) : (
                      <div className="text-center py-8">
                        <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500 text-sm">Waiting for partner's check-in</p>
                      </div>
                    )}
                  </TabsContent>
                </ScrollArea>
              </Tabs>
            </div>
          </div>
          
          {/* Mobile Floating Button for Responses */}
          <div className="md:hidden fixed bottom-24 left-4 z-50">
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  size="icon"
                  className="h-12 w-12 rounded-full shadow-lg bg-purple-600 hover:bg-purple-700"
                >
                  <Heart className="h-6 w-6 text-white" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[95vw] max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center">
                    <Heart className="h-5 w-5 mr-2 text-red-500" />
                    Emotional Responses
                  </DialogTitle>
                </DialogHeader>
                <Tabs value={activeResponseTab} onValueChange={(v) => setActiveResponseTab(v as any)} className="mt-4">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="sender">
                      {isSender ? 'Your Response' : "Partner's"}
                    </TabsTrigger>
                    <TabsTrigger value="partner" disabled={!partnerResponse}>
                      {isSender ? "Partner's" : 'Your Response'}
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="sender" className="mt-4">
                    {renderEmotionResponse(
                      isSender ? bubble : bubble.partnerEmotionCheck,
                      isSender ? 'You' : 'Partner'
                    )}
                  </TabsContent>
                  
                  <TabsContent value="partner" className="mt-4">
                    {partnerResponse ? (
                      renderEmotionResponse(
                        isSender ? bubble.partnerEmotionCheck : bubble,
                        isSender ? 'Partner' : 'You'
                      )
                    ) : (
                      <div className="text-center py-8">
                        <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500 text-sm">Waiting for partner's check-in</p>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
      
      {/* AI Analysis Modal */}
      {showAIAnalysis && aiAnalysis && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 md:p-4 z-[60]">
          <Card className="w-full max-w-full md:max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="bg-gradient-to-r from-purple-100 to-pink-100">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Brain className="h-6 w-6 text-purple-600" />
                  <span>Therapist's Relationship Analysis</span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setShowAIAnalysis(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            
            <CardContent className="space-y-6 pt-6">
              {/* Summary */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-900 mb-2">Overview</h3>
                <p className="text-sm text-blue-800">{aiAnalysis.summary}</p>
              </div>
              
              {/* Individual Analysis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-green-900 mb-3">Your Analysis</h3>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-gray-600">Emotional State:</p>
                      <p className="text-sm">{aiAnalysis.person1Analysis?.emotionalState}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Core Need Impact:</p>
                      <p className="text-sm">{aiAnalysis.person1Analysis?.coreNeedImpact}</p>
                    </div>
                    {aiAnalysis.person1Analysis?.recommendations?.length > 0 && (
                      <div>
                        <p className="text-xs text-gray-600">Recommendations:</p>
                        <ul className="text-sm list-disc list-inside">
                          {aiAnalysis.person1Analysis.recommendations.map((rec: string, i: number) => (
                            <li key={i}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="bg-orange-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-orange-900 mb-3">Partner's Analysis</h3>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-gray-600">Emotional State:</p>
                      <p className="text-sm">{aiAnalysis.person2Analysis?.emotionalState}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Core Need Impact:</p>
                      <p className="text-sm">{aiAnalysis.person2Analysis?.coreNeedImpact}</p>
                    </div>
                    {aiAnalysis.person2Analysis?.recommendations?.length > 0 && (
                      <div>
                        <p className="text-xs text-gray-600">Recommendations:</p>
                        <ul className="text-sm list-disc list-inside">
                          {aiAnalysis.person2Analysis.recommendations.map((rec: string, i: number) => (
                            <li key={i}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Relationship Insights */}
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-semibold text-purple-900 mb-3">Relationship Insights</h3>
                <div className="space-y-3">
                  {aiAnalysis.relationshipInsights?.discrepancies?.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-gray-700">Discrepancies to Address:</p>
                      <ul className="text-sm list-disc list-inside text-gray-600">
                        {aiAnalysis.relationshipInsights.discrepancies.map((item: string, i: number) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {aiAnalysis.relationshipInsights?.strengths?.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-gray-700">Relationship Strengths:</p>
                      <ul className="text-sm list-disc list-inside text-gray-600">
                        {aiAnalysis.relationshipInsights.strengths.map((item: string, i: number) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {aiAnalysis.relationshipInsights?.areasForGrowth?.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-gray-700">Areas for Growth:</p>
                      <ul className="text-sm list-disc list-inside text-gray-600">
                        {aiAnalysis.relationshipInsights.areasForGrowth.map((item: string, i: number) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Therapist Recommendations */}
              {aiAnalysis.therapistRecommendations?.length > 0 && (
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-yellow-900 mb-3 flex items-center">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Therapist's Recommendations
                  </h3>
                  <ul className="space-y-2">
                    {aiAnalysis.therapistRecommendations.map((rec: string, i: number) => (
                      <li key={i} className="text-sm flex items-start">
                        <span className="text-yellow-600 mr-2">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}