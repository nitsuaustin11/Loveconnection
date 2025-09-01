# Human Needs Personality Test Application

## Overview

This is a comprehensive full-stack couples emotional support application featuring personality testing, partner connections, emotional bubble sharing with chat rooms, and AI-powered couples therapy. The application combines personality assessment with emotional support through multiple integrated features:

1. **Personality Assessment**: Users take a comprehensive test to discover their core human needs among Certainty, Variety, Significance, Love/Connection, Growth, and Contribution.

2. **Partner Connections**: Users can connect with their partners through a secure partner request system, enabling shared emotional experiences and synchronized personality insights.

3. **Emotional Bubble System**: Partners can share their current emotional states through detailed "emotion bubbles" that capture feelings, triggers, intensity levels, and daily effects.

4. **Real-time Chat Rooms**: Connected partners can engage in guided emotional conversations with WebSocket-powered real-time messaging, including AI therapist assistance.

5. **AI-Powered Therapy**: OpenAI GPT-5 integration provides personalized relationship insights, communication suggestions, and therapeutic guidance based on both partners' personality types.

6. **Mobile-Responsive Design**: Fully optimized for mobile devices with touch-friendly interfaces, bottom navigation bar, and responsive layouts ready for deployment as a native mobile app.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing
- **State Management**: React hooks with TanStack Query for server state management
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Form Handling**: React Hook Form with Zod validation

The frontend follows a component-based architecture with three main screens: WelcomeScreen, TestScreen, and ResultsScreen. State is managed through React hooks for local state and TanStack Query for API interactions.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful API with dedicated routes for questions and test sessions
- **Data Validation**: Zod schemas for request/response validation
- **Development Tools**: Vite middleware integration for hot module replacement
- **Error Handling**: Centralized error middleware with structured error responses

The backend uses a layered architecture with route handlers, storage abstraction, and shared schemas between frontend and backend.

### Data Storage Solutions
- **Database**: PostgreSQL configured through Drizzle ORM
- **ORM**: Drizzle ORM with TypeScript support
- **Development Storage**: In-memory storage implementation for development/testing
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Migrations**: Drizzle Kit for database schema management

The storage layer uses an interface-based design allowing for easy switching between in-memory and database implementations. User profiles store personality types and test completion data for the emotional response system.

### Authentication and Authorization
- **User Authentication**: Username/password authentication with secure login/registration system
- **Session Management**: User context management with local storage persistence
- **Profile System**: User profiles store personality assessment results including:
  - Primary and secondary human needs
  - Personality type codes (e.g., "CV" for Certainty + Variety)
  - Test completion timestamps
- **Test Association**: Test sessions can be linked to user accounts for progress tracking

### Application Features
1. **Multi-page Navigation**: Clean navigation between personality test and emotional response pages
2. **User Profiles**: Persistent storage of personality assessment results
3. **Emotional Response System**: 8 different emotions mapped to personalized responses based on user's personality type
4. **Responsive Design**: Mobile-friendly interface with consistent styling
5. **Real-time Feedback**: Toast notifications and loading states for better user experience

### External Dependencies
- **UI Components**: Radix UI for accessible component primitives
- **Icons**: Lucide React for consistent iconography  
- **Date Handling**: date-fns for date manipulation
- **HTTP Client**: Native fetch API with custom wrapper functions
- **Development Tools**: Replit-specific plugins for development environment integration

The application uses a comprehensive set of UI components from shadcn/ui which provides a complete design system built on top of Radix UI primitives, ensuring accessibility and consistent styling throughout the application.