import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { MessageCircle, Heart } from 'lucide-react';

interface EmotionDialogueFormProps {
  emotion: string;
  emotionData: {
    feeling: string;
    desired: string;
    message: string;
  };
  onSubmit: (data: {
    personalStory: string;
    constructiveExpression: string;
    eventTrigger: string;
    partnerContribution: string;
  }) => void;
  onCancel: () => void;
}

export default function EmotionDialogueForm({ 
  emotion, 
  emotionData,
  onSubmit,
  onCancel
}: EmotionDialogueFormProps) {
  const { user } = useAuth();
  const [personalStory, setPersonalStory] = useState('');
  const [constructiveExpression, setConstructiveExpression] = useState('');
  const [eventTrigger, setEventTrigger] = useState('');
  const [partnerContribution, setPartnerContribution] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!personalStory || !constructiveExpression || !eventTrigger || !partnerContribution) {
      return;
    }

    onSubmit({
      personalStory,
      constructiveExpression,
      eventTrigger,
      partnerContribution
    });
  };

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MessageCircle className="h-6 w-6 text-blue-500" />
          <span>Create Emotion Dialogue</span>
        </CardTitle>
        <div className="text-sm text-secondary mt-2">
          <p>Current emotion: <strong>{emotion}</strong> - Seeking: <strong>{emotionData.desired}</strong></p>
          <p className="mt-1">Your needs: <strong>{user?.primaryNeed}</strong> + <strong>{user?.secondaryNeed}</strong></p>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Reflection Section */}
          <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 flex items-center">
              <Heart className="h-4 w-4 mr-2" />
              Personal Reflection
            </h3>
            
            <div className="space-y-2">
              <Label htmlFor="personal-story">
                What story am I telling myself right now that is fueling this emotion?
              </Label>
              <Textarea
                id="personal-story"
                placeholder="Example: I'm telling myself that I don't matter here..."
                value={personalStory}
                onChange={(e) => setPersonalStory(e.target.value)}
                className="min-h-[100px] bg-white"
                required
                data-testid="input-personal-story"
              />
              <p className="text-xs text-gray-600">
                Identify the internal narrative driving your feelings
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="constructive-expression">
                If I step back, what's the most constructive way I can express this feeling so it builds connection instead of distance?
              </Label>
              <Textarea
                id="constructive-expression"
                placeholder="Example: I can calmly let my partner know I value being acknowledged..."
                value={constructiveExpression}
                onChange={(e) => setConstructiveExpression(e.target.value)}
                className="min-h-[100px] bg-white"
                required
                data-testid="input-constructive-expression"
              />
              <p className="text-xs text-gray-600">
                Focus on how to communicate in a way that brings you closer
              </p>
            </div>
          </div>

          {/* Partner Communication Section */}
          <div className="space-y-4 p-4 bg-green-50 rounded-lg">
            <h3 className="font-semibold text-green-900 flex items-center">
              <MessageCircle className="h-4 w-4 mr-2" />
              Partner Context
            </h3>
            
            <div className="space-y-2">
              <Label htmlFor="event-trigger">
                What was the event or trigger to the emotion?
              </Label>
              <Textarea
                id="event-trigger"
                placeholder="Example: When we were discussing weekend plans and my suggestion was dismissed..."
                value={eventTrigger}
                onChange={(e) => setEventTrigger(e.target.value)}
                className="min-h-[80px] bg-white"
                required
                data-testid="input-event-trigger"
              />
              <p className="text-xs text-gray-600">
                Describe the specific situation objectively
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="partner-contribution">
                What did my partner do to contribute to this event?
              </Label>
              <Textarea
                id="partner-contribution"
                placeholder="Example: They quickly moved on to their own ideas without acknowledging mine..."
                value={partnerContribution}
                onChange={(e) => setPartnerContribution(e.target.value)}
                className="min-h-[80px] bg-white"
                required
                data-testid="input-partner-contribution"
              />
              <p className="text-xs text-gray-600">
                Be specific but non-accusatory about their actions
              </p>
            </div>
          </div>

          {/* Example Box */}
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h4 className="font-medium text-gray-700 mb-2">Complete Example:</h4>
            <p className="text-sm text-gray-600 italic">
              "I'm angry because the story I'm telling myself is that I don't matter here. 
              I realize I didn't voice my need for recognition earlier. 
              What I need is to calmly let my partner know I value being acknowledged."
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!personalStory || !constructiveExpression || !eventTrigger || !partnerContribution}
              data-testid="button-send-bubble"
            >
              Send Emotion Bubble to Partner
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}