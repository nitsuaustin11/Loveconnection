import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TestResult, needDescriptions } from "@/types/test";

interface ResultsScreenProps {
  results: TestResult;
  onRetakeTest: () => void;
  onShareResults: () => void;
  showRetakeButton?: boolean;
}

export default function ResultsScreen({ results, onRetakeTest, onShareResults, showRetakeButton = false }: ResultsScreenProps) {
  const primaryNeed = results.primary;
  const secondaryNeed = results.secondary;

  return (
    <div className="fade-in" data-testid="results-screen">
      <Card className="card-shadow p-8">
        <CardContent className="pt-0">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4" data-testid="results-title">
              Your Personality Assessment Results
            </h2>
            <p className="text-lg text-secondary" data-testid="results-subtitle">
              Here are your top two driving human needs
            </p>
          </div>

          {/* Top Two Needs */}
          <div className="grid md:grid-cols-2 gap-6 mb-8" data-testid="top-needs">
            {/* Primary Need */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200" data-testid="primary-need-card">
              <div className="text-center">
                <div className="text-4xl mb-3">🏆</div>
                <h3 className="text-xl font-bold text-blue-900 mb-2">Primary Need</h3>
                <h4 className="text-2xl font-bold text-blue-800 mb-2" data-testid="primary-need-name">
                  {primaryNeed.name}
                </h4>
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  <span data-testid="primary-need-percentage">{primaryNeed.percentage}%</span>
                </div>
                <p className="text-sm text-blue-700" data-testid="primary-need-description">
                  {needDescriptions[primaryNeed.name]?.description || "Your primary driving need"}
                </p>
              </div>
            </div>

            {/* Secondary Need */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200" data-testid="secondary-need-card">
              <div className="text-center">
                <div className="text-4xl mb-3">🥈</div>
                <h3 className="text-xl font-bold text-green-900 mb-2">Secondary Need</h3>
                <h4 className="text-2xl font-bold text-green-800 mb-2" data-testid="secondary-need-name">
                  {secondaryNeed.name}
                </h4>
                <div className="text-3xl font-bold text-green-600 mb-2">
                  <span data-testid="secondary-need-percentage">{secondaryNeed.percentage}%</span>
                </div>
                <p className="text-sm text-green-700" data-testid="secondary-need-description">
                  {needDescriptions[secondaryNeed.name]?.description || "Your secondary driving need"}
                </p>
              </div>
            </div>
          </div>

          {/* All Needs Breakdown */}
          <div className="mb-8" data-testid="all-needs-breakdown">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Complete Breakdown</h3>
            <div className="space-y-4">
              {results.all.map((need, index) => {
                const needInfo = needDescriptions[need.name];
                const colorClass = needInfo?.color || 'gray';
                
                return (
                  <div 
                    key={need.name} 
                    className="flex items-center justify-between bg-gray-50 rounded-lg p-4"
                    data-testid={`need-breakdown-${need.name.toLowerCase().replace('/', '-')}`}
                  >
                    <div className="flex items-center">
                      <span className="text-2xl mr-3">{needInfo?.icon || '📊'}</span>
                      <span className="font-medium text-gray-900">{need.name}</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                        <Progress 
                          value={need.percentage} 
                          className={`bg-${colorClass}-500 h-2 rounded-full`}
                          data-testid={`progress-${need.name.toLowerCase().replace('/', '-')}`}
                        />
                      </div>
                      <span className="font-semibold text-gray-900 w-12 text-right" data-testid={`percentage-${need.name.toLowerCase().replace('/', '-')}`}>
                        {need.percentage}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="text-center space-x-4" data-testid="result-actions">
            {showRetakeButton && (
              <Button
                variant="outline"
                onClick={onRetakeTest}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-6 py-3 rounded-lg btn-transition focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                data-testid="button-retake"
              >
                Retake Assessment
              </Button>
            )}
            <Button
              onClick={onShareResults}
              className="bg-primary hover:bg-blue-600 text-white font-medium px-6 py-3 rounded-lg btn-transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              data-testid="button-share"
            >
              Share Results
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
