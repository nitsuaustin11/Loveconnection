export interface Question {
  id: number;
  question: string;
  need: string;
  weights: Record<string, number>;
}

export interface TestResult {
  primary: {
    name: string;
    score: number;
    percentage: number;
  };
  secondary: {
    name: string;
    score: number;
    percentage: number;
  };
  all: Array<{
    name: string;
    score: number;
    percentage: number;
  }>;
}

export interface TestSession {
  id: string;
  responses: number[];
  scores: Record<string, number>;
  currentQuestionIndex: number;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export const needDescriptions: Record<string, { icon: string; description: string; color: string }> = {
  "Certainty": {
    icon: "🛡️",
    description: "Security, stability, and predictability",
    color: "blue"
  },
  "Variety": {
    icon: "🎨",
    description: "Change, adventure, and new experiences",
    color: "purple"
  },
  "Significance": {
    icon: "⭐",
    description: "Recognition, importance, and uniqueness",
    color: "yellow"
  },
  "Love/Connection": {
    icon: "❤️",
    description: "Relationships, belonging, and intimacy",
    color: "pink"
  },
  "Growth": {
    icon: "🌱",
    description: "Learning, development, and progress",
    color: "green"
  },
  "Contribution": {
    icon: "🤝",
    description: "Giving back and making a difference",
    color: "indigo"
  }
};
