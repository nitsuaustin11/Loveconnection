import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { MessageCircle, Heart, Clock, AlertCircle, Info } from 'lucide-react';

interface EmotionDialogueFormProps {
  emotion: string;
  emotionData: {
    feeling: string;
    desired: string;
    message: string;
  };
  onSubmit: (data: {
    // Context/Event data
    emotionTiming: string;
    emotionIntensity: number;
    dailyEffects: string[];
    eventDescription: string;
    emotionTrigger: string;
    // Personal Reflection
    personalStory: string;
    constructiveExpression: string;
    unspokenFears: string;
    // Partner Context
    partnerContribution: string;
    // Include the emotional response message
    informedMessage: string;
  }) => void;
  onCancel: () => void;
  isPartnerResponse?: boolean; // Indicates if this is a response to partner's bubble
}

export default function EmotionDialogueForm({ 
  emotion, 
  emotionData,
  onSubmit,
  onCancel,
  isPartnerResponse = false
}: EmotionDialogueFormProps) {
  const { user } = useAuth();
  // Context/Event state
  const [emotionTiming, setEmotionTiming] = useState('');
  const [emotionIntensity, setEmotionIntensity] = useState([5]);
  const [dailyEffects, setDailyEffects] = useState<string[]>([]);
  const [eventDescription, setEventDescription] = useState('');
  const [emotionTrigger, setEmotionTrigger] = useState('');
  // Personal Reflection state
  const [personalStory, setPersonalStory] = useState('');
  const [constructiveExpression, setConstructiveExpression] = useState('');
  const [unspokenFears, setUnspokenFears] = useState('');
  // Partner Context state
  const [partnerContribution, setPartnerContribution] = useState('');

  const timingOptions = [
    { value: '10min', label: '10 minutes ago' },
    { value: '1hour', label: 'An hour ago' },
    { value: 'hours', label: 'Several hours ago' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: '2days', label: 'Two days ago' },
    { value: '3days+', label: 'More than 3 days ago' }
  ];

  const effectOptions = [
    { value: 'distracted', label: "Can't focus - keeps pulling my attention" },
    { value: 'energy', label: 'Feeling drained of energy' },
    { value: 'motivation', label: 'Lost motivation for tasks' },
    { value: 'irritable', label: 'More irritable than usual' },
    { value: 'withdrawn', label: 'Want to withdraw from others' },
    { value: 'physical', label: 'Physical tension or discomfort' },
    { value: 'sleep', label: 'Affecting my sleep' },
    { value: 'appetite', label: 'Changed my appetite' }
  ];

  const handleEffectToggle = (effect: string) => {
    setDailyEffects(prev =>
      prev.includes(effect)
        ? prev.filter(e => e !== effect)
        : [...prev, effect]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!emotionTiming || !eventDescription || !emotionTrigger || 
        !personalStory || !constructiveExpression || !unspokenFears || !partnerContribution) {
      return;
    }

    onSubmit({
      emotionTiming,
      emotionIntensity: emotionIntensity[0],
      dailyEffects,
      eventDescription,
      emotionTrigger,
      personalStory,
      constructiveExpression,
      unspokenFears,
      partnerContribution,
      informedMessage: emotionData.message
    });
  };

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MessageCircle className="h-6 w-6 text-blue-500" />
          <span>{isPartnerResponse ? 'Your Emotional Check-In Response' : 'Create Emotion Dialogue'}</span>
        </CardTitle>
        <div className="text-sm text-secondary mt-2">
          <p>Current emotion: <strong>{emotion}</strong> - Seeking: <strong>{emotionData.desired}</strong></p>
          <p className="mt-1">Your needs: <strong>{user?.primaryNeed}</strong> + <strong>{user?.secondaryNeed}</strong></p>
        </div>
      </CardHeader>
      <CardContent>
        {/* Informed Message from JSON */}
        <div className="mb-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
          <div className="flex items-start space-x-2">
            <Info className="h-5 w-5 text-purple-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-purple-900 mb-1">Understanding Your {emotion}</h4>
              <p className="text-sm text-purple-700">{emotionData.message}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Context/Event Section - FIRST */}
          <div className="space-y-4 p-4 bg-orange-50 rounded-lg">
            <h3 className="font-semibold text-orange-900 flex items-center">
              <Clock className="h-4 w-4 mr-2" />
              Context & Event
            </h3>
            
            {/* Timing Question */}
            <div className="space-y-2">
              <Label>When did you start feeling this emotion?</Label>
              <RadioGroup value={emotionTiming} onValueChange={setEmotionTiming}>
                <div className="grid grid-cols-2 gap-3">
                  {timingOptions.map(option => (
                    <div key={option.value} className="flex items-center space-x-2">
                      <RadioGroupItem value={option.value} id={option.value} />
                      <Label htmlFor={option.value} className="font-normal cursor-pointer">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>

            {/* Intensity Scale */}
            <div className="space-y-2">
              <Label>How much has this been bothering you?</Label>
              <div className="px-2">
                <Slider
                  value={emotionIntensity}
                  onValueChange={setEmotionIntensity}
                  min={1}
                  max={10}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-600 mt-1">
                  <span>1 - Slightly</span>
                  <span className="font-semibold text-orange-700">
                    Current: {emotionIntensity[0]}
                  </span>
                  <span>10 - Intensely</span>
                </div>
              </div>
            </div>

            {/* Daily Effects */}
            <div className="space-y-2">
              <Label>How is this affecting you? (Check all that apply)</Label>
              <div className="space-y-2 bg-white p-3 rounded">
                {effectOptions.map(option => (
                  <div key={option.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={option.value}
                      checked={dailyEffects.includes(option.value)}
                      onCheckedChange={() => handleEffectToggle(option.value)}
                    />
                    <Label 
                      htmlFor={option.value} 
                      className="font-normal cursor-pointer text-sm"
                    >
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Event Description */}
            <div className="space-y-2">
              <Label htmlFor="event-description">
                Describe the event in detail (stick to external facts without blame or emotion)
              </Label>
              <Textarea
                id="event-description"
                placeholder="Example: During dinner, I suggested we visit my parents this weekend. My partner said they had other plans and changed the subject to work..."
                value={eventDescription}
                onChange={(e) => setEventDescription(e.target.value)}
                className="min-h-[100px] bg-white"
                required
                data-testid="input-event-description"
              />
              <p className="text-xs text-gray-600">
                Focus on observable facts: what was said, done, or happened
              </p>
            </div>

            {/* Emotion Trigger */}
            <div className="space-y-2">
              <Label htmlFor="emotion-trigger">
                What specific part of this event triggered your {emotion}?
              </Label>
              <Textarea
                id="emotion-trigger"
                placeholder="Example: When my suggestion was dismissed without discussion..."
                value={emotionTrigger}
                onChange={(e) => setEmotionTrigger(e.target.value)}
                className="min-h-[80px] bg-white"
                required
                data-testid="input-emotion-trigger"
              />
            </div>
          </div>

          {/* Personal Reflection Section - SECOND */}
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

            <div className="space-y-2">
              <Label htmlFor="unspoken-fears">
                What are you not saying about your emotional experience out of fear of hurting the other person?
              </Label>
              <Textarea
                id="unspoken-fears"
                placeholder="Example: I'm afraid to say that I feel unimportant because I don't want them to feel guilty..."
                value={unspokenFears}
                onChange={(e) => setUnspokenFears(e.target.value)}
                className="min-h-[100px] bg-white"
                required
                data-testid="input-unspoken-fears"
              />
              <p className="text-xs text-gray-600">
                Be honest about what you're holding back - this creates authentic understanding
              </p>
            </div>
          </div>

          {/* Partner Context Section - THIRD */}
          <div className="space-y-4 p-4 bg-green-50 rounded-lg">
            <h3 className="font-semibold text-green-900 flex items-center">
              <MessageCircle className="h-4 w-4 mr-2" />
              Partner Context
            </h3>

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
              disabled={!emotionTiming || !eventDescription || !emotionTrigger || 
                       !personalStory || !constructiveExpression || !unspokenFears || !partnerContribution}
              data-testid="button-send-bubble"
            >
              {isPartnerResponse ? 'Complete Check-In & View Together' : 'Send Emotion Bubble to Partner'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}