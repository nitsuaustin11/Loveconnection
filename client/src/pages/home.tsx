import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import Navigation from "@/components/Navigation";
import { MobileNavigation } from "@/components/MobileNavigation";
import { useEffect, useState } from "react";
import { Heart, Brain, MessageCircle, User, LogOut } from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {!isMobile && <Navigation />}
      
      <div className={`${isMobile ? "mobile-content pb-20" : "max-w-6xl mx-auto"} px-4 py-8`}>
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Welcome back{user?.firstName ? `, ${user.firstName}` : ''}!
          </h1>
          <p className="text-gray-600">
            {user?.personalityType ? (
              <>Your personality type: <span className="font-semibold">{user.personalityType}</span></>
            ) : (
              "Take the personality test to discover your human needs"
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Personality Test
              </CardTitle>
              <CardDescription>
                {user?.completedTestAt ? "Retake the test to update your profile" : "Discover your core human needs"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/personality-test">
                <Button className="w-full">
                  {user?.completedTestAt ? "Retake Test" : "Start Test"}
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Emotional Response
              </CardTitle>
              <CardDescription>
                Share your emotions and connect with your partner
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/emotional-response">
                <Button className="w-full" disabled={!user?.personalityType}>
                  {user?.personalityType ? "Share Emotions" : "Complete Test First"}
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Chat Rooms
              </CardTitle>
              <CardDescription>
                {user?.partnerId ? "Chat with your partner" : "Connect with a partner first"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/chat-rooms">
                <Button className="w-full" disabled={!user?.partnerId}>
                  {user?.partnerId ? "Open Chats" : "No Partner Connected"}
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile
              </CardTitle>
              <CardDescription>
                View and manage your profile settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/profile">
                <Button className="w-full">View Profile</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {user?.profileImageUrl && (
          <div className="flex items-center gap-4 p-4 bg-card rounded-lg shadow-sm">
            <img 
              src={user.profileImageUrl} 
              alt="Profile" 
              className="w-12 h-12 rounded-full object-cover"
            />
            <div className="flex-1">
              <p className="font-medium">{user.firstName} {user.lastName}</p>
              <p className="text-sm text-gray-600">{user.email}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.href = "/api/logout"}
              className="flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </Button>
          </div>
        )}
      </div>

      {isMobile && <MobileNavigation />}
    </div>
  );
}