import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { User, Heart, Settings, LogOut, MessageSquare } from 'lucide-react';

export default function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  if (!user) return null;

  const navItems = [
    { path: '/', label: 'Personality Test', icon: User },
    { path: '/emotional-response', label: 'Emotional Response', icon: Heart },
    { path: '/chat-rooms', label: 'Chat Rooms', icon: MessageSquare },
    { path: '/profile', label: 'Profile', icon: Settings },
  ];

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">
              <span className="text-blue-600 dark:text-blue-400">Human</span>
              <span className="text-gray-900 dark:text-white"> Needs</span>
              <span className="text-purple-600 dark:text-purple-400"> App</span>
            </h1>
            <div className="flex space-x-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.path} href={item.path}>
                    <Button
                      variant={location === item.path ? "default" : "ghost"}
                      className="flex items-center space-x-2"
                      data-testid={`nav-${item.path.slice(1) || 'home'}`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Button>
                  </Link>
                );
              })}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm text-secondary">
              <span className="font-medium">{user.username}</span>
              {user.personalityType && (
                <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  {user.personalityType}
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="flex items-center space-x-1"
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}