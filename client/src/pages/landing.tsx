import { Button } from "@/components/ui/button";
import { Heart, Shield, Brain, Users, MessageCircle, Sparkles } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl sm:text-6xl font-bold text-gray-900 mb-6">
            Couples Emotional Support
          </h1>
          <p className="text-xl sm:text-2xl text-gray-600 mb-8">
            Strengthen your relationship through understanding, communication, and AI-powered therapy
          </p>
          
          <Button 
            size="lg"
            onClick={() => window.location.href = '/api/login'}
            className="text-lg px-8 py-6"
          >
            Log in to Get Started
          </Button>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <Brain className="h-12 w-12 text-purple-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Personality Assessment</h3>
            <p className="text-gray-600">
              Discover your core human needs and understand what drives your emotions and behaviors
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <Heart className="h-12 w-12 text-pink-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Partner Connection</h3>
            <p className="text-gray-600">
              Connect with your partner to share emotional experiences and strengthen your bond
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <Shield className="h-12 w-12 text-blue-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Emotion Bubbles</h3>
            <p className="text-gray-600">
              Express your feelings safely and understand your partner's emotional state better
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <MessageCircle className="h-12 w-12 text-green-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Real-time Chat</h3>
            <p className="text-gray-600">
              Engage in guided conversations with your partner in dedicated emotional support rooms
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <Sparkles className="h-12 w-12 text-yellow-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">AI Therapist</h3>
            <p className="text-gray-600">
              Get personalized relationship insights and therapeutic guidance powered by AI
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <Users className="h-12 w-12 text-indigo-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Couples Therapy</h3>
            <p className="text-gray-600">
              Work together with professional AI guidance to improve communication and resolve conflicts
            </p>
          </div>
        </div>

        <div className="mt-16 text-center">
          <p className="text-gray-600 mb-4">
            Ready to strengthen your relationship?
          </p>
          <Button 
            size="lg"
            onClick={() => window.location.href = '/api/login'}
            className="text-lg px-8 py-6"
          >
            Start Your Journey
          </Button>
        </div>
      </div>
    </div>
  );
}