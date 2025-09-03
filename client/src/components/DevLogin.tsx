import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { User } from "lucide-react";

export default function DevLogin() {
  const [selectedUser, setSelectedUser] = useState<'testuser1' | 'testuser2' | null>(null);
  const { login } = useAuth();
  const { toast } = useToast();
  
  const handleLogin = async (username: string) => {
    const success = await login(username, 'test123');
    if (!success) {
      toast({
        title: "Login failed",
        description: "Please try again",
        variant: "destructive"
      });
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Development Test Login</CardTitle>
          <CardDescription>
            Choose a test account to explore the application
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Card 
              className={`cursor-pointer transition-all hover:shadow-lg ${
                selectedUser === 'testuser1' ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedUser('testuser1')}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">Test User One</h3>
                    <p className="text-sm text-gray-600">Username: testuser1</p>
                    <p className="text-sm text-gray-600">Personality: CV (Certainty + Variety)</p>
                    <p className="text-xs text-gray-500 mt-1">Connected to Test User Two</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card 
              className={`cursor-pointer transition-all hover:shadow-lg ${
                selectedUser === 'testuser2' ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedUser('testuser2')}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">Test User Two</h3>
                    <p className="text-sm text-gray-600">Username: testuser2</p>
                    <p className="text-sm text-gray-600">Personality: LG (Love/Connection + Growth)</p>
                    <p className="text-xs text-gray-500 mt-1">Connected to Test User One</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <Button 
            onClick={() => selectedUser && handleLogin(selectedUser)}
            disabled={!selectedUser}
            className="w-full"
            size="lg"
          >
            {selectedUser ? `Login as ${selectedUser}` : 'Select a test account'}
          </Button>
          
          <div className="text-center text-sm text-gray-500">
            <p>Password: test123 (auto-filled)</p>
            <p className="mt-2">
              These test accounts have pre-configured personality tests, 
              partner connections, emotion bubbles, and chat messages.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}