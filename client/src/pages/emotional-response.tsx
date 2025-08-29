import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { needDescriptions } from '@/types/test';
import EmotionDialogueForm from '@/components/EmotionDialogueForm';
import EmotionBubbleNotification from '@/components/EmotionBubbleNotification';
import EmotionBubbleView from '@/components/EmotionBubbleView';
import EmotionChatRoom from '@/components/EmotionChatRoom';
import { useLocation } from 'wouter';
import { Heart, AlertCircle, Users, Reply } from 'lucide-react';

interface EmotionalResponseData {
  emotions: Array<{
    feeling: string;
    desired: string;
  }>;
  maps: Record<string, {
    primary: string;
    secondary: string;
    entries: Array<{
      feeling: string;
      desired: string;
      message: string;
    }>;
  }>;
}

interface EmotionResponse {
  feeling: string;
  desired: string;
  message: string;
}

export default function EmotionalResponsePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [location] = useLocation();
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [currentResponse, setCurrentResponse] = useState<EmotionResponse | null>(null);
  const [showDialogueForm, setShowDialogueForm] = useState(false);
  const [viewingBubble, setViewingBubble] = useState<any | null>(null);
  const [chatRoomBubble, setChatRoomBubble] = useState<any | null>(null);
  
  // Check if we're responding to a specific bubble
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const respondingToBubbleId = urlParams.get('responding_to');
  const [respondingToBubble, setRespondingToBubble] = useState<any | null>(null);

  // Fetch emotional response data
  const { data: emotionalData, isLoading } = useQuery<EmotionalResponseData>({
    queryKey: ['/api/emotional-responses'],
  });

  // Fetch emotion bubbles
  const { data: emotionBubbles = [], refetch: refetchBubbles } = useQuery({
    queryKey: ['/api/emotion-bubbles', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch(`/api/emotion-bubbles/${user.id}`);
      const data = await response.json();
      console.log('Fetched emotion bubbles:', data);
      return data;
    },
    enabled: !!user?.id,
    refetchInterval: 10000, // Refresh every 10 seconds for real-time updates
  });

  // Set responding bubble when URL parameter changes
  useEffect(() => {
    if (respondingToBubbleId && emotionBubbles.length > 0) {
      const bubble = emotionBubbles.find((b: any) => b.id === respondingToBubbleId);
      if (bubble) {
        setRespondingToBubble(bubble);
      }
    }
  }, [respondingToBubbleId, emotionBubbles]);

  // Get emotional response mutation
  const getResponseMutation = useMutation({
    mutationFn: async (emotion: string) => {
      if (!user?.personalityType) {
        throw new Error('Personality type not found');
      }
      const response = await apiRequest('POST', '/api/emotional-responses/get-response', {
        personalityType: user.personalityType,
        emotion
      });
      return response.json();
    },
    onSuccess: (response: EmotionResponse) => {
      setCurrentResponse(response);
      setShowDialogueForm(true);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to get emotional response. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Create emotion bubble mutation (for new bubbles)
  const createBubbleMutation = useMutation({
    mutationFn: async (data: any) => {
      if (!user?.id || !user?.partnerId) {
        throw new Error('Partner not connected');
      }
      
      const bubbleData = {
        senderId: user.id,
        receiverId: user.partnerId,
        emotion: selectedEmotion,
        emotionTiming: data.emotionTiming,
        emotionIntensity: data.emotionIntensity,
        dailyEffects: data.dailyEffects,
        eventDescription: data.eventDescription,
        emotionTrigger: data.emotionTrigger,
        personalStory: data.personalStory,
        constructiveExpression: data.constructiveExpression,
        partnerContribution: data.partnerContribution,
        informedMessage: data.informedMessage || '',
        status: 'pending'
      };
      
      // Enhanced console logging with user data and response details
      console.log('=== EMOTIONAL BUBBLE SUBMISSION ===');
      console.log('User:', {
        username: user.username,
        primaryNeed: user.primaryNeed,
        secondaryNeed: user.secondaryNeed,
        personalityType: user.personalityType
      });
      console.log('Selected Emotion:', selectedEmotion);
      console.log('Emotional Response Data:', {
        emotionTiming: data.emotionTiming,
        emotionIntensity: data.emotionIntensity,
        dailyEffects: data.dailyEffects,
        eventDescription: data.eventDescription,
        emotionTrigger: data.emotionTrigger,
        personalStory: data.personalStory,
        constructiveExpression: data.constructiveExpression,
        partnerContribution: data.partnerContribution,
        informedMessage: data.informedMessage
      });
      console.log('Full Bubble Data:', bubbleData);
      console.log('=================================');
      const response = await apiRequest('POST', '/api/emotion-bubbles', bubbleData);
      return response.json();
    },
    onSuccess: (bubble) => {
      console.log('=== BUBBLE CREATED SUCCESSFULLY ===');
      console.log('Created Bubble:', bubble);
      console.log('Bubble ID:', bubble.id);
      console.log('Chat Room ID:', bubble.chatRoomId);
      console.log('===================================');
      
      toast({
        title: "Emotion Bubble Sent ✓",
        description: "Your partner will be notified to complete their emotional check-in.",
      });
      
      // Reset all form state to allow sending another bubble
      setShowDialogueForm(false);
      setSelectedEmotion(null);
      setCurrentResponse(null);
      
      // If partner has already checked in, open chat room immediately
      if (bubble.partnerEmotionCheck) {
        setTimeout(() => {
          setChatRoomBubble(bubble);
        }, 1500);
      }
      
      // Force refetch all bubble queries
      queryClient.invalidateQueries({ queryKey: ['/api/emotion-bubbles', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/emotion-bubbles', user?.partnerId] });
      queryClient.invalidateQueries({ queryKey: ['/api/emotion-bubbles'] });
      
      // Reload bubbles after a short delay to ensure data is fresh
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ['/api/emotion-bubbles', user?.id] });
      }, 500);
    },
    onError: (error) => {
      console.error('Failed to create bubble:', error);
      toast({
        title: "Error",
        description: "Failed to send emotion bubble. Please check your connection and try again.",
        variant: "destructive"
      });
    }
  });

  // Partner emotion check-in mutation (for responding to existing bubbles)
  const partnerCheckInMutation = useMutation({
    mutationFn: async (data: any) => {
      if (!respondingToBubble) {
        throw new Error('No bubble to respond to');
      }
      
      const response = await apiRequest('PATCH', `/api/emotion-bubbles/${respondingToBubble.id}`, {
        partnerEmotionCheck: {
          emotion: selectedEmotion,
          responderId: user?.id,
          ...data
        },
        status: 'viewed'
      });
      return response.json();
    },
    onSuccess: (updatedBubble) => {
      toast({
        title: "Check-in Complete ✓",
        description: "Opening chat room to connect with your partner...",
      });
      setShowDialogueForm(false);
      setSelectedEmotion(null);
      setCurrentResponse(null);
      setRespondingToBubble(null);
      
      // Immediately open the chat room
      setChatRoomBubble(updatedBubble);
      
      queryClient.invalidateQueries({ queryKey: ['/api/emotion-bubbles'] });
      
      // Clear URL parameter
      window.history.replaceState({}, '', '/emotional-response');
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to complete check-in. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleEmotionSelect = (emotion: string) => {
    setSelectedEmotion(emotion);
    getResponseMutation.mutate(emotion);
  };

  const handleDialogueSubmit = (data: any) => {
    if (respondingToBubble) {
      // This is a partner check-in response
      partnerCheckInMutation.mutate(data);
    } else {
      // This is a new emotion bubble
      createBubbleMutation.mutate(data);
    }
  };

  const handleViewBubble = (bubble: any) => {
    setViewingBubble(bubble);
  };
  
  const handleStartDialogue = (chatRoomId: string) => {
    toast({
      title: "Chat Room Connected",
      description: `Entering dialogue room: ${chatRoomId}`,
    });
  };

  const handleRequireEmotionCheck = (bubbleId: string) => {
    toast({
      title: "Complete Your Check-in First",
      description: "Please complete your own emotional check-in before viewing your partner's bubble.",
    });
  };

  const handleEnterChatRoom = (bubble: any) => {
    setChatRoomBubble(bubble);
    toast({
      title: "Entering Chat Room",
      description: "Starting couple's dialogue...",
    });
  };

  const formatMessage = (message: string) => {
    return message.split('\n').map((line, index) => (
      <p key={index} className="mb-2">{line.trim()}</p>
    ));
  };

  // Show message if user hasn't completed personality test
  if (!user?.personalityType) {
    return (
      <div className="bg-background min-h-screen">
        <main className="max-w-4xl mx-auto px-4 py-8">
          <Card className="text-center">
            <CardContent className="pt-6">
              <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Complete Your Personality Test First
              </h2>
              <p className="text-secondary mb-4">
                To use the emotional response system, you need to complete the personality test first 
                so we can understand your primary human needs.
              </p>
              <Button 
                onClick={() => window.location.href = '/'}
                data-testid="button-take-test"
              >
                Take Personality Test
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-background min-h-screen">
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-secondary">Loading emotional responses...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          {respondingToBubble ? (
            <>
              <Reply className="h-12 w-12 text-blue-500 mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="page-title">
                Responding to Partner's Emotion Bubble
              </h1>
              <p className="text-lg text-secondary mb-4" data-testid="page-subtitle">
                Complete your emotional check-in to view your partner's {respondingToBubble.emotion}
              </p>
              <div className="p-4 bg-blue-50 rounded-lg inline-block">
                <p className="text-sm text-blue-800">
                  Your partner shared: <strong>{respondingToBubble.emotion}</strong> • 
                  Intensity: <strong>{respondingToBubble.emotionIntensity}/10</strong>
                </p>
              </div>
            </>
          ) : (
            <>
              <Heart className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="page-title">
                Emotional Response System
              </h1>
              <p className="text-lg text-secondary mb-4" data-testid="page-subtitle">
                Get personalized emotional support based on your personality
              </p>
            </>
          )}
          
          {/* User's Personality Type and Partner Status */}
          <div className="flex items-center justify-center space-x-4 mb-6">
            <div className="text-sm text-secondary">Your personality type:</div>
            <Badge variant="outline" className="text-sm" data-testid="user-personality-type">
              {user.primaryNeed} + {user.secondaryNeed}
            </Badge>
            {user.partnerId && (
              <>
                <div className="text-sm text-secondary">Partner:</div>
                <Badge variant="default" className="text-sm">
                  <Users className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
              </>
            )}
          </div>
        </div>

        {/* Emotion Bubble Notifications - Hide when responding to specific bubble */}
        {emotionBubbles.length > 0 && !respondingToBubble && (
          <div className="mb-8">
            <EmotionBubbleNotification
              bubbles={emotionBubbles}
              currentUserId={user.id}
              onViewBubble={handleViewBubble}
              onRequireEmotionCheck={handleRequireEmotionCheck}
              onEnterChatRoom={handleEnterChatRoom}
            />
          </div>
        )}

        {/* Emotion Selection */}
        <Card className="mb-8" data-testid="emotion-selection-card">
          <CardHeader>
            <CardTitle className="text-center">How are you feeling right now?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {emotionalData?.emotions.map((emotion) => (
                <Button
                  key={emotion.feeling}
                  variant={selectedEmotion === emotion.feeling ? "default" : "outline"}
                  onClick={() => handleEmotionSelect(emotion.feeling)}
                  className="h-auto p-4 text-center"
                  disabled={getResponseMutation.isPending}
                  data-testid={`button-emotion-${emotion.feeling.toLowerCase().replace(/\s+/g, '-').replace('/', '-')}`}
                >
                  <div>
                    <div className="font-medium text-sm mb-1">{emotion.feeling}</div>
                    <div className="text-xs text-muted-foreground">
                      Seeking: {emotion.desired}
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Loading State */}
        {getResponseMutation.isPending && (
          <Card data-testid="loading-response">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-secondary">Getting your personalized response...</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Show Dialogue Form when emotion is selected */}
        {showDialogueForm && currentResponse && !createBubbleMutation.isPending && !partnerCheckInMutation.isPending && (
          <EmotionDialogueForm
            emotion={selectedEmotion!}
            emotionData={currentResponse}
            onSubmit={handleDialogueSubmit}
            isPartnerResponse={!!respondingToBubble}
            onCancel={() => {
              setShowDialogueForm(false);
              setSelectedEmotion(null);
              setCurrentResponse(null);
              if (respondingToBubble) {
                setRespondingToBubble(null);
                window.history.replaceState({}, '', '/emotional-response');
              }
            }}
          />
        )}

        {/* Show initial response message without form */}
        {!showDialogueForm && currentResponse && !getResponseMutation.isPending && (
          <Card className="fade-in" data-testid="emotion-response-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Heart className="h-5 w-5 text-red-500" />
                <span>Your Personalized Response</span>
              </CardTitle>
              <div className="flex items-center space-x-2 text-sm text-secondary">
                <span>Feeling: <strong>{currentResponse.feeling}</strong></span>
                <span>•</span>
                <span>Seeking: <strong>{currentResponse.desired}</strong></span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <div className="text-gray-800 leading-relaxed" data-testid="response-message">
                  {formatMessage(currentResponse.message)}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {!currentResponse && !getResponseMutation.isPending && selectedEmotion && (
          <Card data-testid="empty-response">
            <CardContent className="pt-6">
              <div className="text-center text-secondary">
                <p>Select an emotion above to get your personalized response.</p>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Emotion Bubble View Modal */}
        {viewingBubble && (
          <EmotionBubbleView
            bubble={viewingBubble}
            currentUserId={user.id}
            onClose={() => setViewingBubble(null)}
            onStartDialogue={(chatRoomId) => {
              setViewingBubble(null);
              setChatRoomBubble(viewingBubble);
            }}
          />
        )}
        
        {/* Emotion Chat Room */}
        {chatRoomBubble && (
          <EmotionChatRoom
            bubble={chatRoomBubble}
            onClose={() => setChatRoomBubble(null)}
          />
        )}
      </main>
    </div>
  );
}