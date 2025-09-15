import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Heart, Users, MessageCircle, Clock, AlertTriangle } from "lucide-react";

interface IntroductionScreenProps {
  isOpen: boolean;
  onClose: () => void;
  onHideForever: () => void;
}

export default function IntroductionScreen({
  isOpen,
  onClose,
  onHideForever,
}: IntroductionScreenProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="p-6 pb-4 bg-gradient-to-r from-blue-50 to-purple-50 border-b">
          <DialogTitle className="text-2xl font-bold text-center text-gray-800 flex items-center justify-center gap-2">
            <Heart className="w-6 h-6 text-blue-500" />
            Welcome to Your Relationship Journey 💙
          </DialogTitle>
        </DialogHeader>

        <div className="p-6 space-y-6">
          <p className="text-center text-gray-600 text-lg leading-relaxed">
            We're glad you're here. This app is built to help couples grow closer, understand each other's needs, and work through emotions together.
          </p>

          {/* How It Works Section */}
          <Card className="border-2 border-blue-200 bg-blue-50">
            <CardContent className="p-4">
              <div className="text-center">
                <h2 className="text-xl font-bold text-blue-800 mb-3">🔍 How It Works</h2>
                <p className="text-blue-700 leading-relaxed">
                  The app uses your personal needs and takes your present emotions to help you navigate your experience—whether you're using the personal therapist or working on your relationship. We help mediate emotionally intense scenarios by understanding what drives you.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Getting Started Steps */}
          <Card className="border-2 border-green-200 bg-green-50">
            <CardContent className="p-4">
              <h2 className="text-xl font-bold text-green-800 mb-4 text-center">🚀 Getting Started</h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="bg-green-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">1</div>
                  <p className="text-green-700 font-medium">Start by taking the personality test to discover your core human needs</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-green-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">2</div>
                  <p className="text-green-700 font-medium">Give emotional feedback on the emotions page when you're feeling something intense</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-green-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">3</div>
                  <p className="text-green-700 font-medium">Connect with your partner and share emotion bubbles for deeper understanding</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card className="border-l-4 border-l-green-500">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="bg-green-100 rounded-full p-2 mt-1">
                    <Users className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">🌱 Growth Takes Effort</h3>
                    <p className="text-gray-600 leading-relaxed">
                      Relationships don't improve overnight. The App is here to guide you, but real progress comes from consistent effort. Be patient with yourself and your partner.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-blue-500">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="bg-blue-100 rounded-full p-2 mt-1">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">🤝 Accountability Matters</h3>
                    <p className="text-gray-600 leading-relaxed">
                      Both partners play an important role. Emotional support works best when each person takes responsibility for their actions, words, and growth.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-purple-500">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="bg-purple-100 rounded-full p-2 mt-1">
                    <MessageCircle className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">💬 Honest Communication</h3>
                    <p className="text-gray-600 leading-relaxed">
                      Be open, honest, and kind in your conversations. The chat and emotional bubble tools are meant to create understanding, not blame.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-yellow-500">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="bg-yellow-100 rounded-full p-2 mt-1">
                    <Clock className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">🧘 Use at Your Own Pace</h3>
                    <p className="text-gray-600 leading-relaxed">
                      Everyone processes emotions differently. Take your time, and use the tools in the way that feels most helpful for you.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-500 bg-red-50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="bg-red-100 rounded-full p-2 mt-1">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">🚨 Not a Replacement for Therapy</h3>
                    <p className="text-gray-600 leading-relaxed">
                      This App is a support tool. It's not a substitute for therapy or professional care. If you're struggling with serious issues, please reach out to a licensed counselor or therapist.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="border-t bg-gray-50 p-6 flex flex-col sm:flex-row gap-3 justify-end">
          <Button
            variant="outline"
            onClick={onHideForever}
            className="flex-1 sm:flex-none"
            data-testid="button-hide-intro"
          >
            Stop showing this page after login
          </Button>
          <Button
            onClick={onClose}
            className="flex-1 sm:flex-none"
            data-testid="button-continue"
          >
            Continue to App
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}