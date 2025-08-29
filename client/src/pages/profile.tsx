import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { needDescriptions } from '@/types/test';
import { User, Calendar, Award, ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';
import PartnerConnection from '@/components/PartnerConnection';

export default function ProfilePage() {
  const { user, logout } = useAuth();

  if (!user) {
    return null;
  }

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return 'Not completed';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-background min-h-screen">
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="sm" data-testid="button-back">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <User className="h-8 w-8 mr-3 text-blue-500" />
                My Profile
              </h1>
              <p className="text-secondary mt-1">
                Your personality assessment and account information
              </p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Account Information */}
          <Card data-testid="account-info-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Account Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Username</label>
                <p className="text-lg font-semibold text-gray-900" data-testid="username">
                  {user.username}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Member Since</label>
                <p className="text-gray-700">Recently joined</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Test Completed</label>
                <p className="text-gray-700 flex items-center" data-testid="test-completion-date">
                  <Calendar className="h-4 w-4 mr-2" />
                  {formatDate(user.completedTestAt)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Personality Assessment Results */}
          <Card data-testid="personality-results-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="h-5 w-5 text-yellow-500" />
                <span>Personality Assessment</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {user.personalityType ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <Badge variant="outline" className="text-lg px-4 py-2" data-testid="personality-type-badge">
                      {user.personalityType}
                    </Badge>
                    <p className="text-sm text-gray-600 mt-2">Your Personality Type</p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                      <h4 className="font-semibold text-blue-900 mb-2" data-testid="primary-need-title">
                        Primary Need: {user.primaryNeed}
                      </h4>
                      <p className="text-sm text-blue-700" data-testid="primary-need-description">
                        {needDescriptions[user.primaryNeed!]?.description}
                      </p>
                    </div>
                    
                    <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                      <h4 className="font-semibold text-green-900 mb-2" data-testid="secondary-need-title">
                        Secondary Need: {user.secondaryNeed}
                      </h4>
                      <p className="text-sm text-green-700" data-testid="secondary-need-description">
                        {needDescriptions[user.secondaryNeed!]?.description}
                      </p>
                    </div>
                  </div>

                  <div className="text-center pt-4">
                    <Link href="/">
                      <Button variant="outline" data-testid="button-view-results">
                        View Full Results
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="text-gray-400 mb-4">
                    <Award className="h-12 w-12 mx-auto" />
                  </div>
                  <p className="text-gray-600 mb-4">
                    You haven't completed the personality test yet.
                  </p>
                  <Link href="/">
                    <Button data-testid="button-take-test">
                      Take Personality Test
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Partner Connection Section */}
        <div className="mt-6">
          <PartnerConnection />
        </div>

        {/* Quick Actions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Link href="/emotional-response">
                <Button variant="outline" data-testid="button-emotional-response">
                  Get Emotional Support
                </Button>
              </Link>
              {user.personalityType && (
                <Link href="/">
                  <Button variant="outline" data-testid="button-retake-test">
                    Retake Personality Test
                  </Button>
                </Link>
              )}
              <Button 
                variant="outline" 
                onClick={logout}
                className="text-red-600 border-red-200 hover:bg-red-50"
                data-testid="button-logout"
              >
                Sign Out
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}