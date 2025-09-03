import { Home, Heart, MessageCircle, User, Activity } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';

interface NavItem {
  path: string;
  icon: any;
  label: string;
}

export function MobileNavigation() {
  const [location] = useLocation();

  const navItems: NavItem[] = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/chat-rooms', icon: MessageCircle, label: 'Chats' },
    { path: '/emotional-response', icon: Activity, label: 'Emotions' },
    { path: '/profile', icon: User, label: 'Profile' }
  ];

  return (
    <nav className="mobile-nav bg-white dark:bg-gray-900 shadow-lg">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path || 
            (item.path !== '/' && location.startsWith(item.path));
          
          return (
            <Link key={item.path} href={item.path}>
              <a className={cn(
                "flex flex-col items-center justify-center p-2 rounded-lg transition-colors",
                "hover:bg-gray-100 dark:hover:bg-gray-800",
                isActive ? "text-primary" : "text-gray-500 dark:text-gray-400"
              )}>
                <Icon className={cn(
                  "h-5 w-5 mb-1",
                  isActive && "text-primary"
                )} />
                <span className="text-xs font-medium">{item.label}</span>
              </a>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}