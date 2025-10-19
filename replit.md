# NepChat - Nepali Random Chat Application

## Project Overview
A real-time random chat application inspired by Omegle and OmeTV, specifically designed for Nepali users with support for both Nepali and English languages. The application enables anonymous text and video chat between random strangers with AI-powered moderation and translation.

## Core Features (MVP)
- **Anonymous Text Chat**: Real-time messaging using WebSockets
- **Random Matching**: Automatically pairs users in the waiting queue
- **Language Filtering**: Users can choose Nepali, English, or both
- **Video Chat**: Optional WebRTC-based video calling
- **AI Content Moderation**: OpenAI integration to detect offensive content
- **Auto Translation**: Real-time translation between Nepali and English
- **Reporting System**: Users can report inappropriate behavior
- **Analytics Dashboard**: Shows active users, queue size, and active chats
- **Mobile-Friendly UI**: Responsive design optimized for mobile and desktop

## Tech Stack
### Frontend
- React with TypeScript
- Wouter for routing
- TanStack Query for data fetching
- WebSocket for real-time communication
- WebRTC for video chat
- Shadcn UI components
- Tailwind CSS for styling
- Dark mode support

### Backend
- Node.js + Express
- WebSocket Server (ws package)
- OpenAI API for moderation and translation
- In-memory storage for user queue and sessions
- RESTful API endpoints for analytics

## Architecture
### Data Models (shared/schema.ts)
- Message: Chat messages with optional translation
- UserPreferences: Language and video settings
- ChatSession: Active chat state
- ReportSubmission: User reports
- WSMessage: WebSocket message protocol

### Frontend Components
- **Home.tsx**: Start screen with settings and analytics
- **Chat.tsx**: Main chat interface with messaging and video
- **MatchingScreen**: Loading screen while finding partner
- **PostChatScreen**: End screen with options to continue
- **ChatMessage**: Individual message bubble
- **VideoChat**: WebRTC video component
- **EmojiPicker**: Emoji selection with Nepali cultural emojis
- **ReportDialog**: User reporting interface
- **ThemeToggle**: Dark/light mode switcher

### Backend Services
- **WebSocket Server**: Real-time communication hub
- **Matching System**: Queue management and pairing logic
- **OpenAI Integration**: Content moderation and translation
- **Analytics Service**: Track active users and connections

## User Flow
1. User lands on home screen → selects language preference and video option
2. Clicks "Start Chat" → enters matching queue
3. System pairs with another user → chat begins
4. Users can send messages, emojis, enable video
5. AI moderates content and provides translations if needed
6. User can skip to next person or disconnect
7. Post-chat screen offers new chat or return home

## Design Guidelines
- Minimal Omegle-inspired interface
- Bilingual labels (Nepali/English) throughout
- High contrast for accessibility
- Mobile-first responsive design
- Smooth animations and transitions
- Cultural sensitivity for Nepali audience

## Development Status
**Phase 1 Complete**: All schemas, frontend components, and UI implemented
**Phase 2 Complete**: Backend WebSocket server and API implementation with fixes
**Phase 3 In Progress**: Integration, testing, and polish

## Recent Changes (2025-10-19)
- Defined complete data schema for chat system
- Built all React components with Nepali language support
- Implemented theme system with dark mode
- Created WebSocket hook for real-time communication
- Designed matching and post-chat screens
- Added emoji picker with cultural emojis
- Implemented report dialog for safety
- **Backend Implementation**:
  - WebSocket server with proper socket ID tracking
  - Random matching system with language and video filtering
  - OpenAI integration for content moderation
  - Real-time translation between Nepali and English
  - WebRTC signaling for video chat
  - Analytics API endpoint
  - Fixed socket mapping issues per architect feedback

## User Preferences
- Focus on Nepali audience first
- Prioritize privacy and anonymity
- Keep interface simple and distraction-free
- Support both desktop and mobile users
- Ensure cultural appropriateness

## Next Steps
1. Implement WebSocket server with matching logic
2. Add OpenAI integration for moderation/translation
3. Connect frontend to backend services
4. Test all user journeys
5. Deploy to production
