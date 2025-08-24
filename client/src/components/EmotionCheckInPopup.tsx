import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import EmotionDialogueForm from '@/components/EmotionDialogueForm';
import { Heart, Sparkles, MessageCircle, X } from 'lucide-react';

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
}

interface EmotionCheckInPopupProps {
  bubble: EmotionBubble;
  onClose: () => void;
  onComplete: (chatRoomId: string) => void;
}

export default function EmotionCheckInPopup({ 
  bubble, 
  onClose, 
  onComplete 
}: EmotionCheckInPopupProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [currentResponse, setCurrentResponse] = useState<any | null>(null);
  const [showDialogueForm, setShowDialogueForm] = useState(false);

  // Fetch emotional response data
  const { data: emotionalData } = useQuery<{ emotions: Array<{ feeling: string; desired: string }> }>({
    queryKey: ['/api/emotional-responses'],
  });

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
    onSuccess: (response) => {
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

  // Partner emotion check-in mutation
  const partnerCheckInMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('PATCH', `/api/emotion-bubbles/${bubble.id}`, {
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
        title: "Check-in Complete",
        description: "Entering emotion chat room together...",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/emotion-bubbles'] });
      
      // Enter chat room
      if (updatedBubble.chatRoomId) {
        onComplete(updatedBubble.chatRoomId);
      }
      onClose();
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
    partnerCheckInMutation.mutate(data);
  };

  const emotions = emotionalData?.emotions || [];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="h-6 w-6 text-purple-600" />
              <span>Complete Your Emotional Check-In</span>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>

        <CardContent className="pt-6">
          {/* Partner's Bubble Info */}
          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <Heart className="h-5 w-5 text-red-500" />
              <span className="font-medium">Your Partner's Emotion: {bubble.emotion}</span>
              <Badge variant={bubble.emotionIntensity >= 7 ? 'destructive' : 'default'}>
                {bubble.emotionIntensity}/10
              </Badge>
            </div>
            <p className="text-sm text-gray-600">
              Complete your own emotional check-in before viewing their full message.
            </p>
          </div>

          {!showDialogueForm && (
            <>
              <h3 className="text-lg font-semibold mb-4">How are you feeling right now?</h3>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {emotions.map((emotionData: any) => (
                  <Button
                    key={emotionData.feeling}
                    variant={selectedEmotion === emotionData.feeling ? "default" : "outline"}
                    onClick={() => handleEmotionSelect(emotionData.feeling)}
                    disabled={getResponseMutation.isPending}
                    className="h-auto p-4 text-left justify-start"
                    data-testid={`emotion-${emotionData.feeling.toLowerCase()}`}
                  >
                    <div>
                      <div className="font-medium">{emotionData.feeling}</div>
                      <div className="text-xs text-secondary mt-1">
                        Seeking: {emotionData.desired}
                      </div>
                    </div>
                  </Button>
                ))}
              </div>

              {getResponseMutation.isPending && (
                <div className="text-center py-4">
                  <p className="text-secondary">Getting your personalized response...</p>
                </div>
              )}
            </>
          )}

          {showDialogueForm && currentResponse && (
            <div className="mt-4">
              <EmotionDialogueForm
                emotion={selectedEmotion!}
                emotionData={currentResponse}
                onSubmit={handleDialogueSubmit}
                isPartnerResponse={true}
                onCancel={() => {
                  setShowDialogueForm(false);
                  setSelectedEmotion(null);
                  setCurrentResponse(null);
                }}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}