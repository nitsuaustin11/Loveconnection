import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import WelcomeScreen from "@/components/WelcomeScreen";
import TestScreen from "@/components/TestScreen";
import ResultsScreen from "@/components/ResultsScreen";
import { Question, TestResult, TestSession } from "@/types/test";

type Screen = "welcome" | "test" | "results";

export default function PersonalityTest() {
  const { toast } = useToast();
  const { user, updateUser } = useAuth();
  const [screen, setScreen] = useState<Screen>("welcome");
  
  // Check if user has already completed the test and show results
  useEffect(() => {
    if (user?.personalityType && user?.primaryNeed && user?.secondaryNeed) {
      // User has completed test, show results
      const mockResults: TestResult = {
        primary: { name: user.primaryNeed, score: 100, percentage: 85 },
        secondary: { name: user.secondaryNeed, score: 90, percentage: 75 },
        all: [
          { name: user.primaryNeed, score: 100, percentage: 85 },
          { name: user.secondaryNeed, score: 90, percentage: 75 },
          { name: "Certainty", score: 60, percentage: 50 },
          { name: "Variety", score: 55, percentage: 45 },
          { name: "Significance", score: 50, percentage: 40 },
          { name: "Love/Connection", score: 45, percentage: 35 }
        ].filter((item, index, self) => 
          index === self.findIndex(t => t.name === item.name)
        ).sort((a, b) => b.score - a.score)
      };
      setTestResults(mockResults);
      setScreen("results");
    }
  }, [user]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<number[]>([]);
  const [scores, setScores] = useState<Record<string, number>>({
    "Certainty": 0,
    "Variety": 0,
    "Significance": 0,
    "Love/Connection": 0,
    "Growth": 0,
    "Contribution": 0
  });
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [selectedResponse, setSelectedResponse] = useState<number | null>(null);
  const [testResults, setTestResults] = useState<TestResult | null>(null);

  const generatePersonalityType = (primary: string, secondary: string) => {
    const codes: Record<string, string> = {
      "Certainty": "C",
      "Variety": "V", 
      "Significance": "S",
      "Love/Connection": "L",
      "Growth": "G",
      "Contribution": "Co"
    };
    return (codes[primary] || primary.charAt(0)) + (codes[secondary] || secondary.charAt(0));
  };

  // Fetch questions
  const { data: questions, isLoading: questionsLoading, error: questionsError } = useQuery<Question[]>({
    queryKey: ["/api/questions"],
    enabled: screen !== "welcome"
  });

  // Create test session mutation
  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/test-sessions", {
        userId: user?.id,
        responses: [],
        scores,
        currentQuestionIndex: 0,
        completed: 0
      });
      return response.json();
    },
    onSuccess: (session: TestSession) => {
      setSessionId(session.id);
      setScreen("test");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start test session. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Update test session mutation
  const updateSessionMutation = useMutation({
    mutationFn: async (data: { responses: number[]; scores: Record<string, number>; currentQuestionIndex: number; completed: number }) => {
      if (!sessionId) throw new Error("No session ID");
      const response = await apiRequest("PATCH", `/api/test-sessions/${sessionId}`, data);
      return response.json();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save progress. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Calculate results mutation
  const calculateResultsMutation = useMutation({
    mutationFn: async () => {
      if (!sessionId) throw new Error("No session ID");
      const response = await apiRequest("POST", `/api/test-sessions/${sessionId}/results`, {});
      return response.json();
    },
    onSuccess: async (results: TestResult) => {
      setTestResults(results);
      setScreen("results");
      
      // Update user context with new personality data
      if (user) {
        console.log('Updating user profile with results:', results);
        await updateUser({
          primaryNeed: results.primary.name,
          secondaryNeed: results.secondary.name,
          // Generate personality type code
          personalityType: generatePersonalityType(results.primary.name, results.secondary.name),
          completedTestAt: new Date().toISOString()
        });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to calculate results. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleStartTest = () => {
    createSessionMutation.mutate();
  };

  const handleResponseSelect = (value: number) => {
    setSelectedResponse(value);
  };

  const handleNext = () => {
    if (!questions || selectedResponse === null) return;

    const newResponses = [...responses];
    newResponses[currentQuestionIndex] = selectedResponse;
    setResponses(newResponses);

    // Calculate weighted scores for current question
    const currentQuestion = questions[currentQuestionIndex];
    const newScores = { ...scores };
    
    // Remove previous response score if it exists
    if (responses[currentQuestionIndex]) {
      Object.keys(currentQuestion.weights).forEach(need => {
        newScores[need] -= currentQuestion.weights[need] * responses[currentQuestionIndex];
      });
    }
    
    // Add new response score
    Object.keys(currentQuestion.weights).forEach(need => {
      newScores[need] += currentQuestion.weights[need] * selectedResponse;
    });
    
    setScores(newScores);

    if (currentQuestionIndex === questions.length - 1) {
      // Test complete
      updateSessionMutation.mutate({
        responses: newResponses,
        scores: newScores,
        currentQuestionIndex,
        completed: 1
      });
      
      // Calculate results after a short delay to ensure session is updated
      setTimeout(() => {
        calculateResultsMutation.mutate();
      }, 100);
    } else {
      // Move to next question
      const newIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(newIndex);
      setSelectedResponse(newResponses[newIndex] || null);
      
      // Save progress
      updateSessionMutation.mutate({
        responses: newResponses,
        scores: newScores,
        currentQuestionIndex: newIndex,
        completed: 0
      });
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      const newIndex = currentQuestionIndex - 1;
      setCurrentQuestionIndex(newIndex);
      setSelectedResponse(responses[newIndex] || null);
    }
  };

  const handleRetakeTest = () => {
    // Reset all state
    setScreen("welcome");
    setCurrentQuestionIndex(0);
    setResponses([]);
    setScores({
      "Certainty": 0,
      "Variety": 0,
      "Significance": 0,
      "Love/Connection": 0,
      "Growth": 0,
      "Contribution": 0
    });
    setSessionId(null);
    setSelectedResponse(null);
    setTestResults(null);
  };

  const handleShareResults = () => {
    if (testResults) {
      const shareText = `I just completed a personality assessment! My top two human needs are ${testResults.primary.name} (${testResults.primary.percentage}%) and ${testResults.secondary.name} (${testResults.secondary.percentage}%).`;
      
      if (navigator.share) {
        navigator.share({
          title: "My Personality Assessment Results",
          text: shareText
        }).catch(err => console.log("Error sharing:", err));
      } else {
        // Fallback to copying to clipboard
        navigator.clipboard.writeText(shareText).then(() => {
          toast({
            title: "Copied to clipboard!",
            description: "Your results have been copied to your clipboard."
          });
        });
      }
    }
  };

  // Handle loading and error states
  if (questionsLoading && screen !== "welcome") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-secondary">Loading questions...</p>
        </div>
      </div>
    );
  }

  if (questionsError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load questions. Please refresh the page.</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-primary text-white px-4 py-2 rounded-lg"
          >
            Refresh
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      {/* Main Content Container */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {screen === "welcome" && (
          <WelcomeScreen onStartTest={handleStartTest} />
        )}

        {screen === "test" && questions && (
          <TestScreen
            question={questions[currentQuestionIndex]}
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={questions.length}
            selectedResponse={selectedResponse}
            onResponseSelect={handleResponseSelect}
            onPrevious={handlePrevious}
            onNext={handleNext}
            canGoPrevious={currentQuestionIndex > 0}
            canGoNext={selectedResponse !== null}
          />
        )}

        {screen === "results" && testResults && (
          <ResultsScreen
            results={testResults}
            onRetakeTest={handleRetakeTest}
            onShareResults={handleShareResults}
            showRetakeButton={true}
          />
        )}
      </main>
    </div>
  );
}
