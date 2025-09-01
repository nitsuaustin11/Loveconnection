import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Question } from "@/types/test";

interface TestScreenProps {
  question: Question;
  currentQuestionIndex: number;
  totalQuestions: number;
  selectedResponse: number | null;
  onResponseSelect: (value: number) => void;
  onPrevious: () => void;
  onNext: () => void;
  canGoPrevious: boolean;
  canGoNext: boolean;
}

const responseOptions = [
  { value: 1, label: "😐 Hardly Relate", color: "red" },
  { value: 2, label: "😶 Indifferent", color: "gray" },
  { value: 3, label: "😊 I Relate to This", color: "green" },
];

export default function TestScreen({
  question,
  currentQuestionIndex,
  totalQuestions,
  selectedResponse,
  onResponseSelect,
  onPrevious,
  onNext,
  canGoPrevious,
  canGoNext
}: TestScreenProps) {
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  return (
    <div className="fade-in" data-testid="test-screen">
      {/* Progress Bar */}
      <Card className="card-shadow p-4 md:p-6 mb-4 md:mb-6 mx-2 md:mx-0" data-testid="progress-card">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-secondary">Progress</span>
          <span className="text-sm font-medium text-secondary" data-testid="progress-text">
            {currentQuestionIndex + 1} of {totalQuestions}
          </span>
        </div>
        <Progress value={progress} className="w-full" data-testid="progress-bar" />
      </Card>

      {/* Question Card */}
      <Card className="card-shadow p-4 md:p-8 mb-4 md:mb-6 mx-2 md:mx-0" data-testid="question-card">
        <CardContent className="pt-0">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-lg md:text-xl font-medium text-gray-900 mb-6 md:mb-8 leading-relaxed" data-testid="question-text">
              {question.question}
            </h2>

            {/* Response Options */}
            <div className="grid gap-3 md:gap-4 max-w-2xl mx-auto" data-testid="response-options">
              {responseOptions.map((option) => (
                <Button
                  key={option.value}
                  variant="outline"
                  onClick={() => onResponseSelect(option.value)}
                  className={`
                    bg-${option.color}-50 hover:bg-${option.color}-100 border border-${option.color}-200 text-${option.color}-800 
                    font-medium py-3 md:py-4 px-4 md:px-6 rounded-lg btn-transition focus:outline-none focus:ring-2 
                    focus:ring-${option.color}-500 focus:ring-offset-2 text-sm md:text-base
                    ${selectedResponse === option.value ? `ring-2 ring-blue-500` : ''}
                  `}
                  data-testid={`button-response-${option.value}`}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center px-2 md:px-0" data-testid="navigation">
        <Button
          variant="outline"
          onClick={onPrevious}
          disabled={!canGoPrevious}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-3 md:px-6 py-2 rounded-lg btn-transition focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
          data-testid="button-previous"
        >
          Previous
        </Button>
        
        <div className="text-xs md:text-sm text-secondary hidden sm:block" data-testid="question-counter">
          Question {currentQuestionIndex + 1} of {totalQuestions}
        </div>
        
        <Button
          onClick={onNext}
          disabled={!canGoNext}
          className="bg-primary hover:bg-blue-600 text-white font-medium px-3 md:px-6 py-2 rounded-lg btn-transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
          data-testid="button-next"
        >
          {currentQuestionIndex === totalQuestions - 1 ? "Complete Test" : "Next"}
        </Button>
      </div>
    </div>
  );
}
