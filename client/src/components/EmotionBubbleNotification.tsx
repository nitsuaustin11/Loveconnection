import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import EmotionCheckInPopup from '@/components/EmotionCheckInPopup';
import { Bell, Heart, MessageCircle, Clock, CheckCircle, Sparkles } from 'lucide-react';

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
}

interface EmotionBubbleNotificationProps {
  bubbles: EmotionBubble[];
  currentUserId: string;
  onViewBubble: (bubble: EmotionBubble) => void;
  onRequireEmotionCheck: (bubbleId: string) => void;
  onEnterChatRoom: (bubble: EmotionBubble) => void;
}

export default function EmotionBubbleNotification({
  bubbles,
  currentUserId,
  onViewBubble,
  onRequireEmotionCheck,
  onEnterChatRoom
}: EmotionBubbleNotificationProps) {
  const [selectedBubble, setSelectedBubble] = useState<EmotionBubble | null>(null);
  const [bubbleAnimating, setBubbleAnimating] = useState<string | null>(null);
  const [showCheckInPopup, setShowCheckInPopup] = useState<EmotionBubble | null>(null);

  // Show both received and sent bubbles
  const receivedBubbles = bubbles.filter(b => b.receiverId === currentUserId);
  const sentBubbles = bubbles.filter(b => b.senderId === currentUserId);

  const handleViewAttempt = (bubble: EmotionBubble) => {
    setSelectedBubble(bubble);
    
    // Add pop animation
    setBubbleAnimating(bubble.id);
    setTimeout(() => setBubbleAnimating(null), 500);
    
    if (!bubble.partnerEmotionCheck) {
      // Show check-in popup instead of redirecting
      setTimeout(() => {
        setShowCheckInPopup(bubble);
      }, 600);
      onRequireEmotionCheck(bubble.id);
    } else {
      onViewBubble(bubble);
    }
  };

  const handleCheckInComplete = (completedBubble: EmotionBubble) => {
    setShowCheckInPopup(null);
    onEnterChatRoom(completedBubble);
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
              <div 
                key={bubble.id} 
                className={`bg-white rounded-lg p-4 mb-3 border-2 transition-all duration-500 ${
                  bubbleAnimating === bubble.id 
                    ? 'scale-110 border-blue-400 shadow-xl' 
                    : 'border-blue-100 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div className="relative">
                      <Heart className="h-5 w-5 text-red-500" />
                      <Sparkles className="h-3 w-3 text-yellow-500 absolute -top-1 -right-1 animate-pulse" />
                    </div>
                    <span className="font-medium">Emotion: {bubble.emotion}</span>
                    {bubble.emotionIntensity >= 7 && (
                      <Badge variant="destructive" className="text-xs">
                        High Intensity ({bubble.emotionIntensity}/10)
                      </Badge>
                    )}
                  </div>
                  <span className="text-sm text-gray-500">
                    <Clock className="h-3 w-3 inline mr-1" />
                    {formatTime(bubble.createdAt)}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mb-2">
                  Your partner wants to share their emotional experience with you.
                </p>
                
                {/* Show timing info */}
                <p className="text-xs text-gray-500 mb-3">
                  Started feeling this: {
                    bubble.emotionTiming === '10min' ? '10 minutes ago' :
                    bubble.emotionTiming === '1hour' ? 'An hour ago' :
                    bubble.emotionTiming === 'hours' ? 'Several hours ago' :
                    bubble.emotionTiming === 'yesterday' ? 'Yesterday' :
                    bubble.emotionTiming === '2days' ? 'Two days ago' :
                    'More than 3 days ago'
                  }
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
                  className={`w-full ${
                    !bubble.partnerEmotionCheck 
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600' 
                      : 'bg-green-600 hover:bg-green-700'
                  }`}
                  data-testid={`button-view-bubble-${bubble.id}`}
                >
                  {!bubble.partnerEmotionCheck ? (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Click to "Pop" - Complete Your Check-in First
                    </>
                  ) : (
                    <>
                      <MessageCircle className="h-4 w-4 mr-2" />
                      View Emotion Bubble Together
                    </>
                  )}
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
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className="font-medium text-sm">
                      {bubble.emotion}
                    </span>
                    <span className="text-xs text-gray-500 ml-2">
                      {formatTime(bubble.createdAt)}
                    </span>
                  </div>
                  <Badge variant={bubble.partnerEmotionCheck ? 'default' : 'outline'}>
                    {bubble.partnerEmotionCheck ? 'Ready' : 'Waiting'}
                  </Badge>
                </div>
                {bubble.partnerEmotionCheck && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onEnterChatRoom(bubble)}
                    className="w-full"
                    data-testid={`button-open-sent-chat-${bubble.id}`}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Open Chat Room
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Check-In Popup */}
      {showCheckInPopup && (
        <EmotionCheckInPopup
          bubble={showCheckInPopup}
          onClose={() => setShowCheckInPopup(null)}
          onComplete={handleCheckInComplete}
        />
      )}
    </div>
  );
}