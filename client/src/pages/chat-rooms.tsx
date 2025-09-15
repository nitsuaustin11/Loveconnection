import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import EmotionChatRoom from '@/components/EmotionChatRoom';
import PrivateTherapistChat from '@/components/PrivateTherapistChat';
import { MessageSquare, Clock, Users, Heart, AlertCircle, ChevronRight, History, Brain, Calendar } from 'lucide-react';

interface EmotionBubble {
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
  senderName?: string;
  receiverName?: string;
}

interface TherapySession {
  sessionId: string;
  emotion: string;
  messages: any[];
  startTime: string;
  status: string;
  bubbleId?: string;
}

export default function ChatRoomsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedBubble, setSelectedBubble] = useState<EmotionBubble | null>(null);
  const [selectedTherapySession, setSelectedTherapySession] = useState<TherapySession | null>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'therapy' | 'all'>('active');

  // Fetch all emotion bubbles for current user
  const { data: emotionBubbles = [], isLoading } = useQuery<EmotionBubble[]>({
    queryKey: ['/api/emotion-bubbles', user?.id],
    enabled: !!user?.id,
    staleTime: 0, // Always refetch when component mounts
    refetchOnMount: true, // Refetch when component mounts
  });

  // Fetch therapy sessions for current user
  const { data: therapySessions = [], isLoading: therapyLoading, refetch: refetchTherapySessions } = useQuery<TherapySession[]>({
    queryKey: ['/api/therapy-sessions', user?.id],
    enabled: !!user?.id,
    staleTime: 0, // Always refetch when component mounts
    refetchOnMount: true, // Refetch when component mounts
  });

  // Filter bubbles where user is either sender or receiver
  const userBubbles = emotionBubbles.filter(
    bubble => bubble.senderId === user?.id || bubble.receiverId === user?.id
  );

  // Categorize bubbles
  const activeBubbles = userBubbles.filter(
    bubble => bubble.status === 'pending' || (bubble.status === 'viewed' && bubble.partnerEmotionCheck)
  );
  
  const completedBubbles = userBubbles.filter(
    bubble => bubble.status === 'completed' || (bubble.status === 'viewed' && bubble.partnerEmotionCheck)
  );

  const activeTherapySessions = therapySessions.filter(session => session.status === 'active');
  const allTherapySessions = therapySessions;

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const getEmotionColor = (emotion: string) => {
    const colors: { [key: string]: string } = {
      Angry: 'bg-red-100 text-red-700',
      Anxious: 'bg-yellow-100 text-yellow-700',
      Sad: 'bg-blue-100 text-blue-700',
      Lonely: 'bg-purple-100 text-purple-700',
      Frustrated: 'bg-orange-100 text-orange-700',
      Overwhelmed: 'bg-pink-100 text-pink-700',
      Hurt: 'bg-indigo-100 text-indigo-700',
      Depressed: 'bg-gray-100 text-gray-700'
    };
    return colors[emotion] || 'bg-gray-100 text-gray-700';
  };

  const handleOpenChatRoom = (bubble: EmotionBubble) => {
    if (!bubble.partnerEmotionCheck) {
      toast({
        title: "Chat Room Not Ready",
        description: "Your partner needs to complete their emotional check-in first.",
        variant: "destructive"
      });
      return;
    }
    setSelectedBubble(bubble);
  };

  const handleOpenTherapySession = (session: TherapySession) => {
    setSelectedTherapySession(session);
  };

  const renderTherapySessionCard = (session: TherapySession) => {
    const messageCount = session.messages ? session.messages.length : 0;
    const lastMessageTime = session.messages && session.messages.length > 0 
      ? new Date(session.messages[session.messages.length - 1].timestamp || session.startTime)
      : new Date(session.startTime);
    
    return (
      <Card 
        key={session.sessionId} 
        className="cursor-pointer transition-all hover:shadow-lg"
        onClick={() => handleOpenTherapySession(session)}
        data-testid={`therapy-session-${session.sessionId}`}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2">
              <Badge className={getEmotionColor(session.emotion)}>
                {session.emotion}
              </Badge>
              <div className="flex items-center space-x-1">
                <Brain className="h-3 w-3 text-purple-500" />
                <span className="text-xs text-purple-600 font-medium">AI Therapist</span>
              </div>
            </div>
            <span className="text-xs text-gray-500">{formatTime(lastMessageTime.toISOString())}</span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MessageSquare className="h-4 w-4 text-gray-400" />
                <span className="text-sm">
                  {messageCount} message{messageCount !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-600">{session.status}</span>
              </div>
            </div>
            
            <p className="text-sm text-gray-600">
              Private therapy session about your {session.emotion.toLowerCase()} feelings
            </p>
            
            <div className="flex items-center justify-between pt-2">
              <Button size="sm" variant="outline" className="w-full" data-testid={`button-open-therapy-${session.sessionId}`}>
                <Brain className="h-4 w-4 mr-2" />
                Continue Session
                <ChevronRight className="h-4 w-4 ml-auto" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderBubbleCard = (bubble: EmotionBubble) => {
    const isSender = bubble.senderId === user?.id;
    const partnerName = isSender ? bubble.receiverName : bubble.senderName;
    const canOpenChat = bubble.partnerEmotionCheck !== undefined;
    
    return (
      <Card 
        key={bubble.id} 
        className={`cursor-pointer transition-all hover:shadow-lg ${!canOpenChat ? 'opacity-75' : ''}`}
        onClick={() => handleOpenChatRoom(bubble)}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2">
              <Badge className={getEmotionColor(bubble.emotion)}>
                {bubble.emotion}
              </Badge>
              {bubble.partnerEmotionCheck && (
                <Badge className={getEmotionColor(bubble.partnerEmotionCheck.emotion)}>
                  {bubble.partnerEmotionCheck.emotion}
                </Badge>
              )}
            </div>
            <span className="text-xs text-gray-500">{formatTime(bubble.createdAt)}</span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-gray-400" />
                <span className="text-sm">
                  {isSender ? 'You → ' : ''}{partnerName || 'Partner'}{!isSender ? ' → You' : ''}
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <Heart className="h-4 w-4 text-red-400" />
                <span className="text-sm font-medium">{bubble.emotionIntensity}/10</span>
              </div>
            </div>
            
            <p className="text-sm text-gray-600 line-clamp-2">
              {bubble.eventDescription}
            </p>
            
            <div className="flex items-center justify-between pt-2">
              {canOpenChat ? (
                <Button size="sm" variant="outline" className="w-full">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Open Chat Room
                  <ChevronRight className="h-4 w-4 ml-auto" />
                </Button>
              ) : (
                <div className="flex items-center space-x-2 text-sm text-amber-600 w-full justify-center">
                  <Clock className="h-4 w-4" />
                  <span>Waiting for partner's check-in</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading chat rooms...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center">
            <History className="h-8 w-8 mr-3 text-purple-600" />
            Emotional Chat Rooms
          </h1>
          <p className="text-gray-600">
            View and continue your emotional dialogues with your partner
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Chats</p>
                  <p className="text-2xl font-bold">{activeBubbles.length}</p>
                </div>
                <MessageSquare className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-2xl font-bold">{completedBubbles.length}</p>
                </div>
                <Heart className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Therapy Sessions</p>
                  <p className="text-2xl font-bold">{allTherapySessions.length}</p>
                </div>
                <Brain className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Dialogues</p>
                  <p className="text-2xl font-bold">{userBubbles.length}</p>
                </div>
                <Users className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chat Room Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => {
          setActiveTab(v as any);
          // Refresh therapy sessions when therapy tab is clicked
          if (v === 'therapy') {
            refetchTherapySessions();
            // Also refresh emotion bubbles to sync all data
            queryClient.invalidateQueries({ queryKey: ['/api/emotion-bubbles', user?.id] });
          }
        }}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="active">
              Active ({activeBubbles.length})
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed ({completedBubbles.length})
            </TabsTrigger>
            <TabsTrigger value="therapy">
              Therapy ({allTherapySessions.length})
            </TabsTrigger>
            <TabsTrigger value="all">
              All ({userBubbles.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-6">
            {activeBubbles.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center">
                  <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No active emotional dialogues</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Start a new dialogue from the Emotional Response page
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {activeBubbles.map(renderBubbleCard)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="mt-6">
            {completedBubbles.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center">
                  <Heart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No completed dialogues yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {completedBubbles.map(renderBubbleCard)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="therapy" className="mt-6">
            {allTherapySessions.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center">
                  <Brain className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No therapy sessions yet</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Start a therapy session from the Emotional Response page
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {allTherapySessions.map(renderTherapySessionCard)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="all" className="mt-6">
            {userBubbles.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center">
                  <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No emotional dialogues yet</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Start your first dialogue from the Emotional Response page
                  </p>
                </CardContent>
              </Card>
            ) : (
              <ScrollArea className="h-[600px]">
                <div className="grid gap-4 md:grid-cols-2">
                  {userBubbles.map(renderBubbleCard)}
                </div>
              </ScrollArea>
            )}
          </TabsContent>
        </Tabs>

        {/* Chat Room Modal */}
        {selectedBubble && (
          <EmotionChatRoom
            bubble={selectedBubble}
            onClose={() => setSelectedBubble(null)}
          />
        )}

        {/* Therapy Session Modal */}
        {selectedTherapySession && (
          <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4" data-testid="therapy-modal">
            <div className="bg-white dark:bg-gray-900 rounded-lg w-full max-w-4xl h-[85vh] flex flex-col shadow-2xl border border-gray-200 dark:border-gray-700">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex items-center justify-between rounded-t-lg">
                <div className="flex items-center space-x-2">
                  <Brain className="h-5 w-5 text-purple-600" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Therapy Session - {selectedTherapySession.emotion}</h2>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setSelectedTherapySession(null)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  data-testid="button-close-therapy"
                >
                  ×
                </Button>
              </div>
              <div className="flex-1 overflow-hidden bg-white dark:bg-gray-900 rounded-b-lg">
                <PrivateTherapistChat
                  emotion={selectedTherapySession.emotion}
                  emotionResponse={{ feeling: selectedTherapySession.emotion }}
                  user={user}
                  sessionId={selectedTherapySession.sessionId}
                  onComplete={() => {}}
                  onSendBubble={() => {}}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}