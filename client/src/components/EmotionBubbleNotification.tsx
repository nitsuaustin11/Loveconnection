import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, Heart, MessageCircle, Clock, CheckCircle } from 'lucide-react';

interface EmotionBubble {
  id: string;
  senderId: string;
  receiverId: string;
  emotion: string;
  personalStory: string;
  constructiveExpression: string;
  eventTrigger: string;
  partnerContribution: string;
  status: string;
  partnerEmotionCheck?: any;
  createdAt: string;
  senderName?: string;
}

interface EmotionBubbleNotificationProps {
  bubbles: EmotionBubble[];
  currentUserId: string;
  onViewBubble: (bubble: EmotionBubble) => void;
  onRequireEmotionCheck: () => void;
}

export default function EmotionBubbleNotification({
  bubbles,
  currentUserId,
  onViewBubble,
  onRequireEmotionCheck
}: EmotionBubbleNotificationProps) {
  const [selectedBubble, setSelectedBubble] = useState<EmotionBubble | null>(null);

  const receivedBubbles = bubbles.filter(b => b.receiverId === currentUserId && b.status === 'pending');
  const sentBubbles = bubbles.filter(b => b.senderId === currentUserId);

  const handleViewAttempt = (bubble: EmotionBubble) => {
    setSelectedBubble(bubble);
    if (!bubble.partnerEmotionCheck) {
      onRequireEmotionCheck();
    } else {
      onViewBubble(bubble);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  if (receivedBubbles.length === 0 && sentBubbles.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Received Bubbles */}
      {receivedBubbles.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Bell className="h-5 w-5 text-blue-600 animate-pulse" />
                <span className="text-blue-900">Your partner has an emotion bubble</span>
              </div>
              <Badge variant="default" className="bg-blue-600">
                {receivedBubbles.length} new
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {receivedBubbles.map(bubble => (
              <div key={bubble.id} className="bg-white rounded-lg p-4 mb-3 border border-blue-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Heart className="h-4 w-4 text-red-500" />
                    <span className="font-medium">Emotion: {bubble.emotion}</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    <Clock className="h-3 w-3 inline mr-1" />
                    {formatTime(bubble.createdAt)}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mb-3">
                  Your partner wants to share their emotional experience with you.
                </p>
                
                {!bubble.partnerEmotionCheck ? (
                  <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-3">
                    <p className="text-sm text-yellow-800">
                      ⚠️ Complete your own emotional check-in first before viewing
                    </p>
                  </div>
                ) : (
                  <div className="bg-green-50 border border-green-200 rounded p-3 mb-3">
                    <p className="text-sm text-green-800 flex items-center">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      You've completed your emotional check-in
                    </p>
                  </div>
                )}
                
                <Button
                  onClick={() => handleViewAttempt(bubble)}
                  className="w-full"
                  data-testid={`button-view-bubble-${bubble.id}`}
                >
                  {!bubble.partnerEmotionCheck ? 
                    "Complete Emotional Check-in First" : 
                    "View Emotion Bubble Together"
                  }
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Sent Bubbles */}
      {sentBubbles.length > 0 && (
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageCircle className="h-5 w-5 text-gray-600" />
              <span>Your Sent Emotion Bubbles</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {sentBubbles.map(bubble => (
              <div key={bubble.id} className="bg-gray-50 rounded-lg p-3 mb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-medium text-sm">
                      {bubble.emotion}
                    </span>
                    <span className="text-xs text-gray-500 ml-2">
                      {formatTime(bubble.createdAt)}
                    </span>
                  </div>
                  <Badge variant={bubble.status === 'viewed' ? 'default' : 'outline'}>
                    {bubble.status}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}