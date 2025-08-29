import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAuth, type User } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Users, UserPlus, Send, Check, X, Heart, AlertCircle, Link as LinkIcon, Unlink } from 'lucide-react';

interface PartnerRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  fromUsername?: string;
  toUsername?: string;
  status: string;
  createdAt: string;
  respondedAt?: string;
}

export default function PartnerConnection() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [partnerUsername, setPartnerUsername] = useState('');
  const [showSendRequest, setShowSendRequest] = useState(false);

  // Periodically check for partner updates
  useEffect(() => {
    if (!user?.id) return;
    
    // Check for updates every 10 seconds
    const interval = setInterval(() => {
      refreshUser();
      refetchRequests();
    }, 10000);
    
    return () => clearInterval(interval);
  }, [user?.id]);

  // Fetch current partner info
  const { data: partner } = useQuery<User>({
    queryKey: ['/api/users', user?.partnerId],
    enabled: !!user?.partnerId,
  });

  // Fetch partner requests
  const { data: partnerRequests = [], refetch: refetchRequests } = useQuery<PartnerRequest[]>({
    queryKey: ['/api/partner-requests', user?.id],
    enabled: !!user?.id,
  });

  // Filter incoming and outgoing requests
  const incomingRequests = partnerRequests.filter(
    req => req.toUserId === user?.id && req.status === 'pending'
  );
  const outgoingRequests = partnerRequests.filter(
    req => req.fromUserId === user?.id && req.status === 'pending'
  );

  // Send partner request mutation
  const sendRequestMutation = useMutation({
    mutationFn: async (username: string) => {
      const response = await apiRequest('POST', '/api/partner-requests', {
        fromUserId: user?.id,
        toUsername: username
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Partner Request Sent",
        description: `Your partner request has been sent to ${partnerUsername}`,
      });
      setPartnerUsername('');
      setShowSendRequest(false);
      refetchRequests();
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to send partner request';
      toast({
        title: "Error",
        description: message,
        variant: "destructive"
      });
    }
  });

  // Respond to partner request mutation
  const respondRequestMutation = useMutation({
    mutationFn: async ({ requestId, status }: { requestId: string; status: 'accepted' | 'rejected' }) => {
      const response = await apiRequest('PATCH', `/api/partner-requests/${requestId}/respond`, {
        status,
        userId: user?.id
      });
      return response.json();
    },
    onSuccess: async (data, variables) => {
      const action = variables.status === 'accepted' ? 'accepted' : 'rejected';
      toast({
        title: `Partner Request ${action}`,
        description: variables.status === 'accepted' 
          ? "You are now connected as partners!" 
          : "Partner request has been declined.",
      });
      
      // Refresh user data and requests
      await refreshUser();
      await refetchRequests();
      
      // Invalidate partner query if accepted
      if (variables.status === 'accepted') {
        queryClient.invalidateQueries({ queryKey: ['/api/users', data.fromUserId] });
        queryClient.invalidateQueries({ queryKey: ['/api/users', data.toUserId] });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to respond to partner request",
        variant: "destructive"
      });
    }
  });

  // Disconnect partner mutation
  const disconnectMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('DELETE', `/api/partner-connections/${user?.id}`);
      return response.json();
    },
    onSuccess: async () => {
      toast({
        title: "Partner Disconnected",
        description: "You have been disconnected from your partner.",
      });
      
      // Refresh user data
      await refreshUser();
      await refetchRequests();
      
      // Clear partner query cache
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to disconnect from partner",
        variant: "destructive"
      });
    }
  });

  const handleSendRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (partnerUsername.trim()) {
      sendRequestMutation.mutate(partnerUsername.trim());
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      {/* Current Partner Status */}
      <Card data-testid="partner-status-card">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Heart className="h-5 w-5 text-red-500" />
            <span>Partner Connection</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {user?.partnerId && partner ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center space-x-3">
                  <LinkIcon className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-900">Connected to {partner.username}</p>
                    <p className="text-sm text-green-700">
                      You can exchange emotional bubbles and chat
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => disconnectMutation.mutate()}
                  disabled={disconnectMutation.isPending}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                  data-testid="button-disconnect-partner"
                >
                  <Unlink className="h-4 w-4 mr-2" />
                  Disconnect
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>No Partner Connected</AlertTitle>
                <AlertDescription>
                  Connect with your partner to exchange emotional bubbles and communicate
                </AlertDescription>
              </Alert>

              {!showSendRequest ? (
                <Button
                  onClick={() => setShowSendRequest(true)}
                  className="w-full"
                  data-testid="button-connect-partner"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Connect to Partner
                </Button>
              ) : (
                <form onSubmit={handleSendRequest} className="space-y-3">
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Enter partner's username"
                      value={partnerUsername}
                      onChange={(e) => setPartnerUsername(e.target.value)}
                      disabled={sendRequestMutation.isPending}
                      data-testid="input-partner-username"
                    />
                    <Button
                      type="submit"
                      disabled={!partnerUsername.trim() || sendRequestMutation.isPending}
                      data-testid="button-send-request"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowSendRequest(false);
                        setPartnerUsername('');
                      }}
                      disabled={sendRequestMutation.isPending}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Incoming Partner Requests */}
      {incomingRequests.length > 0 && (
        <Card data-testid="incoming-requests-card">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-blue-500" />
                <span>Incoming Partner Requests</span>
              </span>
              <Badge>{incomingRequests.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {incomingRequests.map(request => (
                <div key={request.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div>
                    <p className="font-medium">{request.fromUsername}</p>
                    <p className="text-sm text-gray-600">{formatDate(request.createdAt)}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => respondRequestMutation.mutate({ 
                        requestId: request.id, 
                        status: 'accepted' 
                      })}
                      disabled={respondRequestMutation.isPending}
                      data-testid={`button-accept-${request.id}`}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => respondRequestMutation.mutate({ 
                        requestId: request.id, 
                        status: 'rejected' 
                      })}
                      disabled={respondRequestMutation.isPending}
                      data-testid={`button-reject-${request.id}`}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Decline
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Outgoing Partner Requests */}
      {outgoingRequests.length > 0 && (
        <Card data-testid="outgoing-requests-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Send className="h-5 w-5 text-gray-500" />
              <span>Pending Requests</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {outgoingRequests.map(request => (
                <div key={request.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Sent to {request.toUsername}</p>
                    <p className="text-sm text-gray-600">{formatDate(request.createdAt)}</p>
                  </div>
                  <Badge variant="outline">Pending</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}