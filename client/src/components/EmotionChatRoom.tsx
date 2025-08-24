import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { MessageCircle, Send, Heart, Users, X, Info } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  timestamp: Date;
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
    partnerEmotionCheck?: any;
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
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!bubble.chatRoomId) return;

    // Connect to WebSocket
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log('Connected to chat room');
      // Join the specific chat room
      socket.send(JSON.stringify({
        type: 'join',
        roomId: bubble.chatRoomId,
        userId: user?.id,
        username: user?.username
      }));
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'message') {
          setMessages(prev => [...prev, {
            id: data.id,
            text: data.text,
            senderId: data.senderId,
            senderName: data.senderName,
            timestamp: new Date(data.timestamp)
          }]);
        }
      } catch (error) {
        console.error('Error parsing message:', error);
      }
    };

    socket.onerror = (error) => {
      console.error('WebSocket error:', error);
      toast({
        title: "Connection Error",
        description: "Failed to connect to chat room",
        variant: "destructive"
      });
    };

    socket.onclose = () => {
      console.log('Disconnected from chat room');
    };

    setWs(socket);

    return () => {
      socket.close();
    };
  }, [bubble.chatRoomId, user?.id, user?.username, toast]);

  const sendMessage = () => {
    if (!newMessage.trim() || !ws) return;

    const message = {
      type: 'message',
      roomId: bubble.chatRoomId,
      text: newMessage,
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

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl h-[80vh] flex flex-col">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Users className="h-6 w-6 text-purple-600" />
              <span>Emotion Chat Room</span>
              <Badge variant="outline">
                {bubble.emotion} + {bubble.partnerEmotionCheck?.emotion || 'Waiting'}
              </Badge>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0">
          <div className="flex flex-1 overflow-hidden">
            {/* Chat Messages */}
            <div className="flex-1 flex flex-col">
              {/* Emotion Context Header */}
              <div className="p-4 bg-blue-50 border-b">
                <div className="flex items-center space-x-2 mb-2">
                  <Info className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">Emotion Context</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Your emotion:</span>
                    <span className="ml-2 font-medium">
                      {user?.id === bubble.senderId ? bubble.emotion : bubble.partnerEmotionCheck?.emotion}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Partner's emotion:</span>
                    <span className="ml-2 font-medium">
                      {user?.id === bubble.senderId ? bubble.partnerEmotionCheck?.emotion : bubble.emotion}
                    </span>
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <ScrollArea className="flex-1 p-4">
                {messages.length === 0 && (
                  <div className="text-center text-gray-500 mt-8">
                    <MessageCircle className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                    <p>Start your emotional dialogue</p>
                    <p className="text-sm mt-2">Remember to be open, honest, and compassionate</p>
                  </div>
                )}
                
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`mb-4 flex ${message.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-lg p-3 ${
                        message.senderId === user?.id
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <div className="text-xs opacity-75 mb-1">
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

              {/* Message Input */}
              <div className="p-4 border-t bg-white">
                <div className="flex space-x-2">
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Share your feelings..."
                    className="flex-1"
                  />
                  <Button 
                    onClick={sendMessage}
                    disabled={!newMessage.trim()}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Sidebar with Emotion Details */}
            <div className="w-80 bg-gray-50 p-4 border-l overflow-y-auto">
              <h3 className="font-semibold mb-3 flex items-center">
                <Heart className="h-4 w-4 mr-2 text-red-500" />
                Emotion Details
              </h3>
              
              <div className="space-y-4 text-sm">
                <div>
                  <h4 className="font-medium text-gray-700 mb-1">Event Description</h4>
                  <p className="text-gray-600 bg-white p-2 rounded">
                    {bubble.eventDescription}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-700 mb-1">Your Story</h4>
                  <p className="text-gray-600 bg-white p-2 rounded">
                    {user?.id === bubble.senderId ? bubble.personalStory : bubble.partnerEmotionCheck?.personalStory}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-700 mb-1">Constructive Approach</h4>
                  <p className="text-gray-600 bg-white p-2 rounded">
                    {user?.id === bubble.senderId ? bubble.constructiveExpression : bubble.partnerEmotionCheck?.constructiveExpression}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-700 mb-1">Partner's Story</h4>
                  <p className="text-gray-600 bg-white p-2 rounded">
                    {user?.id === bubble.senderId ? bubble.partnerEmotionCheck?.personalStory : bubble.personalStory}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}