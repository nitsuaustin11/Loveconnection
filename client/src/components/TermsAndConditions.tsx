import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertTriangle, FileText, Shield, Heart } from 'lucide-react';

interface TermsAndConditionsProps {
  isOpen: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

const CURRENT_TERMS_VERSION = "1.0";

export default function TermsAndConditions({ isOpen, onAccept, onDecline }: TermsAndConditionsProps) {
  const [hasScrolled, setHasScrolled] = useState(false);
  const [isChecked, setIsChecked] = useState(false);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    // Consider scrolled when user has scrolled more than 80% of the way down
    if (scrollTop + clientHeight >= scrollHeight * 0.8) {
      setHasScrolled(true);
    }
  };

  const canAccept = hasScrolled && isChecked;

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="max-w-4xl max-h-[95vh] sm:max-h-[90vh] p-0 flex flex-col" onPointerDownOutside={e => e.preventDefault()}>
        <DialogHeader className="p-6 pb-4 bg-gradient-to-r from-blue-50 to-purple-50 border-b flex-shrink-0">
          <DialogTitle className="flex items-center space-x-2 text-xl">
            <Shield className="h-6 w-6 text-blue-600" />
            <span>Terms and Conditions</span>
          </DialogTitle>
          <p className="text-sm text-gray-600 mt-2">
            Please read and accept our terms to continue using Human Needs App
          </p>
        </DialogHeader>

        {/* Important Notice */}
        <div className="p-4 bg-yellow-50 border-b border-yellow-200 flex items-start space-x-3 flex-shrink-0">
          <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-yellow-800">Important Notice</p>
            <p className="text-yellow-700">
              This app provides educational content and personal development tools. It is not a substitute for professional medical or therapeutic care.
            </p>
          </div>
        </div>

        {/* Terms Content - Scrollable Area */}
        <div className="flex-1 flex flex-col min-h-0">
          <ScrollArea 
            className="flex-1 px-6 py-4" 
            onScrollCapture={handleScroll}
            data-testid="terms-scroll-area"
          >
            <div className="space-y-6 text-sm">
              <div className="text-center text-gray-500 text-xs">
                <p>Effective Date: January 15, 2025</p>
                <p>Last Updated: January 15, 2025</p>
              </div>

              <section>
                <h3 className="font-semibold text-base mb-3 flex items-center">
                  <FileText className="h-4 w-4 mr-2 text-blue-600" />
                  1. Acceptance of Terms
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  By downloading, accessing, or using Human Needs App ("the App"), you agree to be bound by these Terms and Conditions. If you do not agree, please discontinue use immediately.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-3">2. Purpose of the App</h3>
                <p className="text-gray-700 leading-relaxed">
                  The App provides educational resources and personal growth tools based on Tony Robbins' Six Human Needs framework. The App is not a substitute for professional medical advice, diagnosis, or treatment.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-3 flex items-center text-red-600">
                  <Heart className="h-4 w-4 mr-2" />
                  3. No Medical or Therapeutic Advice
                </h3>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 space-y-2">
                  <p className="text-red-800 font-medium">The App is intended for personal development and informational purposes only.</p>
                  <ul className="text-red-700 space-y-1 ml-4 list-disc">
                    <li>We do not provide medical, psychological, psychiatric, or therapeutic services.</li>
                    <li>Users should consult a qualified healthcare professional for any mental health or medical concerns.</li>
                    <li>If you are experiencing a mental health crisis, please contact emergency services or a crisis hotline immediately.</li>
                  </ul>
                </div>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-3">4. User Responsibility</h3>
                <p className="text-gray-700 leading-relaxed mb-3">By using the App, you acknowledge and agree that:</p>
                <ul className="text-gray-700 space-y-2 ml-4 list-disc">
                  <li>You use the App at your own discretion and risk.</li>
                  <li>You remain solely responsible for your decisions, actions, and outcomes resulting from use of the App.</li>
                  <li>The App is not intended for individuals under 18 years of age.</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-3">5. Limitation of Liability</h3>
                <p className="text-gray-700 leading-relaxed mb-3">To the fullest extent permitted by law:</p>
                <ul className="text-gray-700 space-y-2 ml-4 list-disc">
                  <li>Human Needs App, its creators, affiliates, employees, and partners shall not be liable for any damages, injuries, losses, or consequences arising from your use of the App.</li>
                  <li>We make no guarantees regarding results or outcomes from using the App.</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-3">6. Intellectual Property</h3>
                <p className="text-gray-700 leading-relaxed">
                  All content, features, and design elements in the App are the property of Human Needs App or licensed third parties. Unauthorized reproduction, distribution, or modification is prohibited.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-3">7. User Conduct</h3>
                <p className="text-gray-700 leading-relaxed mb-3">You agree not to misuse the App, including but not limited to:</p>
                <ul className="text-gray-700 space-y-1 ml-4 list-disc">
                  <li>Attempting to interfere with its security or functionality.</li>
                  <li>Using the App for unlawful or harmful purposes.</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-3">8. Privacy</h3>
                <p className="text-gray-700 leading-relaxed">
                  Your use of the App is also governed by our Privacy Policy. We are committed to protecting your personal information and maintaining confidentiality of your emotional data.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-3">9. Modifications</h3>
                <p className="text-gray-700 leading-relaxed">
                  We reserve the right to modify these Terms and Conditions at any time. Continued use after changes constitutes acceptance.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-3">10. Governing Law</h3>
                <p className="text-gray-700 leading-relaxed">
                  These Terms are governed by applicable laws. Disputes shall be resolved according to the jurisdiction where the service is provided.
                </p>
              </section>

              <section className="border-t pt-6 mt-8">
                <h3 className="font-semibold text-lg mb-3 text-red-600 flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  Disclaimer
                </h3>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p className="font-semibold text-gray-800 mb-3">Important Notice:</p>
                  <ul className="text-gray-700 space-y-2 list-disc ml-4">
                    <li>Human Needs App is a self-help and personal development resource only.</li>
                    <li>It does not replace professional care provided by licensed psychologists, psychiatrists, counselors, or other medical professionals.</li>
                    <li>If you are struggling with mental health, suicidal thoughts, or other urgent concerns, please seek immediate professional help or contact your local emergency services.</li>
                  </ul>
                </div>
              </section>

              {/* Scroll indicator */}
              {!hasScrolled && (
                <div className="text-center text-gray-400 text-xs py-4">
                  <p>Please scroll down to read all terms</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Acceptance Section - Fixed Footer */}
        <div className="p-4 sm:p-6 bg-gray-50 border-t flex-shrink-0">
          <div className="flex items-start space-x-3 mb-4">
            <Checkbox
              id="terms-agreement"
              checked={isChecked}
              onCheckedChange={(checked) => setIsChecked(checked === true)}
              className="mt-0.5"
              data-testid="terms-checkbox"
            />
            <label htmlFor="terms-agreement" className="text-sm text-gray-700 leading-relaxed cursor-pointer">
              I have read and understood the Terms and Conditions and Disclaimer above. I acknowledge that this app is for educational and personal development purposes only and is not a substitute for professional medical or therapeutic care.
            </label>
          </div>

          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
            <Button
              onClick={onDecline}
              variant="outline"
              className="flex-1"
              data-testid="terms-decline-button"
            >
              I Do Not Agree
            </Button>
            <Button
              onClick={onAccept}
              disabled={!canAccept}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              data-testid="terms-accept-button"
            >
              I Agree to Terms
            </Button>
          </div>

          {(!hasScrolled || !isChecked) && (
            <p className="text-xs text-gray-500 mt-2 text-center">
              {!hasScrolled && "Please read all terms "}
              {!hasScrolled && !isChecked && "and "}
              {!isChecked && "check the agreement box "}
              to continue
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { CURRENT_TERMS_VERSION };