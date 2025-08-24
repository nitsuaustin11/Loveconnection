import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { needDescriptions } from "@/types/test";

interface WelcomeScreenProps {
  onStartTest: () => void;
}

export default function WelcomeScreen({ onStartTest }: WelcomeScreenProps) {
  return (
    <div className="text-center fade-in" data-testid="welcome-screen">
      <Card className="card-shadow p-8 mb-8">
        <CardContent className="pt-0">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-4" data-testid="welcome-title">
              Discover Your Core Human Needs
            </h2>
            <p className="text-lg text-secondary mb-6" data-testid="welcome-description">
              This assessment will help you understand which of the six human needs drive your behavior and decisions. 
              Answer honestly to get the most accurate results.
            </p>
            
            {/* The 6 Human Needs Overview */}
            <div className="grid md:grid-cols-2 gap-4 mb-8 text-left" data-testid="needs-overview">
              {Object.entries(needDescriptions).map(([need, details]) => (
                <div 
                  key={need} 
                  className={`bg-${details.color}-50 rounded-lg p-4`}
                  data-testid={`need-card-${need.toLowerCase().replace('/', '-')}`}
                >
                  <h3 className={`font-semibold text-${details.color}-900 mb-2`}>
                    {details.icon} {need}
                  </h3>
                  <p className={`text-sm text-${details.color}-800`}>
                    {details.description}
                  </p>
                </div>
              ))}
            </div>
            
            <Button 
              onClick={onStartTest}
              className="bg-primary text-white font-medium px-8 py-3 rounded-lg btn-transition hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              data-testid="button-start-test"
            >
              Start Assessment
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
