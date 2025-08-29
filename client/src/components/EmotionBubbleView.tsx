import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Heart, 
  MessageCircle, 
  Clock, 
  AlertTriangle,
  Users,
  Sparkles,
  Info,
  CheckCircle
} from 'lucide-react';

interface EmotionBubbleViewProps {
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
    unspokenFears?: string;
    partnerContribution: string;
    informedMessage: string;
    status: string;
    partnerEmotionCheck?: any;
    chatRoomId?: string;
    createdAt: string;
    senderName?: string;
  };
  currentUserId: string;
  onClose: () => void;
  onStartDialogue: (chatRoomId: string) => void;
}

export default function EmotionBubbleView({ 
  bubble, 
  currentUserId, 
  onClose,
  onStartDialogue
}: EmotionBubbleViewProps) {
  const [response, setResponse] = useState('');
  const [showChatRoom, setShowChatRoom] = useState(false);
  
  const isReceiver = currentUserId === bubble.receiverId;
  
  const formatTiming = (timing: string) => {
    const timingMap: Record<string, string> = {
      '10min': '10 minutes ago',
      '1hour': 'An hour ago',
      'hours': 'Several hours ago',
      'yesterday': 'Yesterday',
      '2days': 'Two days ago',
      '3days+': 'More than 3 days ago'
    };
    return timingMap[timing] || timing;
  };

  const formatEffects = (effects: string[]) => {
    const effectsMap: Record<string, string> = {
      'distracted': "Can't focus",
      'energy': 'Drained of energy',
      'motivation': 'Lost motivation',
      'irritable': 'More irritable',
      'withdrawn': 'Withdrawing from others',
      'physical': 'Physical tension',
      'sleep': 'Affecting sleep',
      'appetite': 'Changed appetite'
    };
    return effects.map(e => effectsMap[e] || e).join(', ');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Users className="h-6 w-6 text-purple-600" />
              <span>Emotion Bubble - Shared Dialogue</span>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ✕
            </Button>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6 pt-6">
          {/* Emotion Header */}
          <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Heart className="h-8 w-8 text-red-500" />
              <div>
                <h3 className="text-xl font-semibold">{bubble.emotion}</h3>
                <p className="text-sm text-gray-600">
                  From: {isReceiver ? 'Your Partner' : 'You'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <Badge variant={bubble.emotionIntensity >= 7 ? 'destructive' : 'default'}>
                Intensity: {bubble.emotionIntensity}/10
              </Badge>
              <p className="text-xs text-gray-500 mt-1">
                Started: {formatTiming(bubble.emotionTiming)}
              </p>
            </div>
          </div>

          {/* Understanding Message */}
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start space-x-2">
              <Info className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900 mb-1">Understanding This Emotion</h4>
                <p className="text-sm text-blue-700">{bubble.informedMessage}</p>
              </div>
            </div>
          </div>

          {/* Partner's Response (if completed) */}
          {bubble.partnerEmotionCheck && (
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-start space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-green-900 mb-2">
                    Partner's Emotional Check-In: {bubble.partnerEmotionCheck.emotion}
                  </h4>
                  <div className="text-sm text-green-700 space-y-2">
                    <p><strong>Their story:</strong> {bubble.partnerEmotionCheck.personalStory}</p>
                    <p><strong>Their constructive approach:</strong> {bubble.partnerEmotionCheck.constructiveExpression}</p>
                    {bubble.partnerEmotionCheck.unspokenFears && (
                      <p><strong>What they're not saying out of fear:</strong> {bubble.partnerEmotionCheck.unspokenFears}</p>
                    )}
                    <p><strong>What they noticed:</strong> {bubble.partnerEmotionCheck.partnerContribution}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Context & Event */}
          <div className="space-y-3">
            <h4 className="font-semibold flex items-center">
              <Clock className="h-4 w-4 mr-2" />
              Context & Event
            </h4>
            
            <div className="pl-6 space-y-3">
              <div>
                <Label className="text-sm font-medium">What happened (facts only):</Label>
                <p className="mt-1 p-3 bg-gray-50 rounded text-sm">{bubble.eventDescription}</p>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Specific trigger:</Label>
                <p className="mt-1 p-3 bg-gray-50 rounded text-sm">{bubble.emotionTrigger}</p>
              </div>
              
              {bubble.dailyEffects.length > 0 && (
                <div>
                  <Label className="text-sm font-medium">How it's affecting daily life:</Label>
                  <p className="mt-1 p-3 bg-yellow-50 rounded text-sm">
                    {formatEffects(bubble.dailyEffects)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Personal Reflection */}
          <div className="space-y-3">
            <h4 className="font-semibold flex items-center">
              <Heart className="h-4 w-4 mr-2" />
              Personal Reflection
            </h4>
            
            <div className="pl-6 space-y-3">
              <div>
                <Label className="text-sm font-medium">Internal story being told:</Label>
                <p className="mt-1 p-3 bg-blue-50 rounded text-sm">{bubble.personalStory}</p>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Constructive expression:</Label>
                <p className="mt-1 p-3 bg-green-50 rounded text-sm">{bubble.constructiveExpression}</p>
              </div>
              
              {bubble.unspokenFears && (
                <div>
                  <Label className="text-sm font-medium">What I'm not saying out of fear:</Label>
                  <p className="mt-1 p-3 bg-orange-50 rounded text-sm italic">{bubble.unspokenFears}</p>
                </div>
              )}
            </div>
          </div>

          {/* Partner Context */}
          <div className="space-y-3">
            <h4 className="font-semibold flex items-center">
              <MessageCircle className="h-4 w-4 mr-2" />
              Partner Context
            </h4>
            
            <div className="pl-6">
              <Label className="text-sm font-medium">Partner's contribution to the event:</Label>
              <p className="mt-1 p-3 bg-gray-50 rounded text-sm">{bubble.partnerContribution}</p>
            </div>
          </div>

          {/* Response Section for Receiver */}
          {isReceiver && !showChatRoom && (
            <div className="space-y-3 p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold flex items-center">
                <Sparkles className="h-4 w-4 mr-2" />
                Your Response
              </h4>
              
              <div className="space-y-2">
                <Label htmlFor="response">
                  How do you want to respond to your partner's emotional share?
                </Label>
                <Textarea
                  id="response"
                  placeholder="I hear you and understand that... I appreciate you sharing this with me..."
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            
            {bubble.chatRoomId && (
              <Button 
                onClick={() => {
                  setShowChatRoom(true);
                  onStartDialogue(bubble.chatRoomId!);
                }}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Enter Chat Room for Dialogue
              </Button>
            )}
          </div>

          {/* Chat Room (simplified for now) */}
          {showChatRoom && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-3 flex items-center">
                <Users className="h-4 w-4 mr-2" />
                Couple's Dialogue Room
              </h4>
              <div className="bg-white rounded p-4 min-h-[200px] border">
                <p className="text-center text-gray-500">
                  Chat room connected: {bubble.chatRoomId}
                </p>
                <p className="text-center text-sm text-gray-400 mt-2">
                  Both partners can now discuss this emotion in a safe space
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}