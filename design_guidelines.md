# Design Guidelines: Nepali Random Chat Application

## Design Approach
**Reference-Based Design** inspired by Omegle and OmeTV's minimalist philosophy, adapted for Nepali cultural context and modern web standards.

**Key Principles:**
- Ultra-minimal interface that prioritizes the conversation
- Zero distractions during active chat sessions
- Mobile-first responsive design
- Cultural sensitivity for Nepali users
- Privacy-first visual language (no unnecessary data display)

---

## Color Palette

### Light Mode (Default)
- **Primary Background**: 240 5% 98% (soft white, reduces eye strain)
- **Chat Container**: 0 0% 100% (pure white for message clarity)
- **Primary Accent**: 220 90% 56% (vibrant blue for CTAs and active states)
- **Secondary Accent**: 340 75% 55% (coral red for disconnect/skip actions)
- **Text Primary**: 222 47% 11% (deep navy for optimal readability)
- **Text Secondary**: 215 14% 34% (muted slate for timestamps, metadata)
- **Border/Divider**: 220 13% 91% (subtle gray for separation)

### Dark Mode
- **Primary Background**: 222 47% 11% (deep navy, matches text in light mode)
- **Chat Container**: 217 33% 17% (slightly lighter container)
- **Primary Accent**: 217 91% 60% (bright blue, higher luminosity)
- **Secondary Accent**: 340 75% 60% (coral red, adjusted for dark)
- **Text Primary**: 0 0% 98% (near-white for contrast)
- **Text Secondary**: 217 19% 60% (muted blue-gray)
- **Border/Divider**: 217 33% 23% (subtle division)

**Nepali Cultural Considerations:**
- Use saffron/orange 25 90% 55% sparingly for cultural familiarity (flag colors)
- Green 140 60% 45% for success states (connects to cultural symbolism)

---

## Typography

**Primary Font Family**: Inter (via Google Fonts CDN)
- Modern, highly legible for Nepali Unicode characters
- Excellent at small sizes for mobile chat

**Font Hierarchy:**
- **App Title/Branding**: 24px (1.5rem), font-weight 700
- **Chat Messages**: 15px (0.9375rem), font-weight 400, line-height 1.5
- **User Labels**: 13px (0.8125rem), font-weight 600, uppercase tracking
- **Timestamps**: 11px (0.6875rem), font-weight 400, opacity 60%
- **Buttons/CTAs**: 15px (0.9375rem), font-weight 600
- **Settings/Filters**: 14px (0.875rem), font-weight 500

**Nepali Text Support:**
- Load Noto Sans Devanagari (via Google Fonts) as fallback for native Nepali text
- Ensure line-height of 1.6 minimum for Devanagari script readability

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 3, 4, 6, 8, 12, 16** exclusively
- Chat bubbles: p-3, gap-2 between messages
- Screen padding: p-4 mobile, p-6 desktop
- Section spacing: space-y-8 for major sections
- Button padding: px-6 py-3

**Container Strategy:**
- Start screen: max-w-md centered (mobile-optimized)
- Chat screen: Full viewport (100vh) with fixed header/footer
- Video area: Aspect ratio 16:9 or 4:3 depending on camera
- Settings modal: max-w-lg centered overlay

---

## Component Library

### 1. Start Screen
**Layout**: Centered single-column card
- Logo/App name at top (if applicable)
- Large "शुरु गर्नुहोस् / Start Chat" primary button (h-14, w-full)
- Filter options below in collapsed accordion (Language, Age range)
- Active users count badge (subtle, top-right corner)
- Footer with report/safety links

### 2. Chat Interface (Active Session)
**Structure**: Fixed layout with three zones
- **Header Bar** (h-16): 
  - Connection status indicator (green dot + "जडान भयो / Connected")
  - Stranger identifier (e.g., "Stranger #1234")
  - Disconnect button (outline, danger color)
  
- **Main Chat Area**: 
  - Scrollable message container (flex-1)
  - Messages aligned left (stranger) and right (you)
  - Message bubbles: rounded-2xl, p-3, max-w-[75%]
  - Typing indicator (animated dots when stranger typing)
  - Video containers (if video enabled): Picture-in-picture style with local video in bottom-right corner (w-32 h-24)

- **Footer Bar** (h-20):
  - Text input field (flex-1, rounded-full, px-4)
  - Send button (icon only, circular)
  - Emoji picker toggle
  - "अर्को / Next" skip button (secondary accent color)

### 3. Video Chat Layout
- Large stranger video: Full chat area with overlay controls
- Small self-preview: Fixed bottom-right, w-24 h-32, rounded-lg
- Controls overlay (bottom): Camera toggle, mic toggle, video end
- Minimize video to corner when typing (picture-in-picture)

### 4. Matching Screen (Transition)
- Animated loading state: "जडान हुँदैछ... / Connecting..."
- Pulsing circle animation
- "Skip" option available after 5 seconds

### 5. Settings/Filter Modal
- Slide-up sheet on mobile, centered modal on desktop
- Toggle switches for:
  - Language preference (Nepali/English/Both)
  - Video chat enabled
  - Age range slider
- Close button (top-right X icon)

### 6. Report/Block Interface
- Bottom sheet with report reasons
- Checkboxes: Inappropriate content, Harassment, Spam, Other
- Text area for additional details
- Submit and Cancel buttons

### 7. Post-Chat Screen
- "चैट समाप्त भयो / Chat Ended"
- Two large buttons stacked:
  - "नयाँ चैट / New Chat" (primary)
  - "घर फर्कनुहोस् / Go Home" (outline)
- Optional: "फेरि जडान गर्नुहोस् / Reconnect" if mutual like exists

---

## Interaction Patterns

**Chat Bubbles:**
- Instant appearance (no slide animation)
- Stranger messages: bg-gray-100 (light) / bg-gray-800 (dark)
- Your messages: bg-primary with white text
- Rounded corners: rounded-tl-2xl rounded-tr-2xl rounded-br-2xl (stranger), opposite for user

**Buttons:**
- Primary: Solid fill, slight shadow, no hover animation
- Outline variant on hero/images: backdrop-blur-md bg-white/10
- Disconnect/Skip: Outline with danger color, no fill
- Icon buttons: Circular, p-2, hover:bg-gray-100

**Emoji/Stickers:**
- Bottom sheet tray (mobile) or popover (desktop)
- Grid layout with cultural Nepali emojis prominent (namaste 🙏, flag 🇳🇵)
- Quick reactions appear inline in chat

**Typing Indicator:**
- Three bouncing dots in stranger's bubble color
- Text: "टाइप गर्दै... / Typing..."

---

## Responsive Behavior

**Mobile (< 768px):**
- Full-screen chat interface
- Bottom sheet for all modals/settings
- Video chat: Full screen with floating controls
- Single column layout throughout

**Desktop (≥ 768px):**
- Chat container: max-w-4xl centered
- Video side-by-side with chat (2-column grid)
- Modal dialogs centered with backdrop
- Wider message bubbles (max-w-md)

---

## Animations & Microinteractions

**Minimal Animation Philosophy** (Omegle-style):
- Message send: Instant appearance, no slide
- Connection status: Subtle pulse on status indicator
- Matching: Simple rotating spinner or pulsing circle
- Page transitions: Quick fade (150ms)
- Skip to next: Brief fade-out/fade-in (200ms)

**NO Animations:**
- Message bubble entrances
- Hover effects on chat messages
- Elaborate page transitions
- Decorative animations

---

## Accessibility & Privacy

**Accessibility:**
- High contrast mode support in dark theme
- All interactive elements min-height: 44px (touch target)
- ARIA labels on icon-only buttons
- Keyboard navigation for all features (Tab, Enter, Esc)

**Privacy Visual Language:**
- No avatars or profile pictures by default
- Generic "Stranger" labels instead of names
- Minimal metadata display
- Clear visual indicators for camera/mic status

---

## Images & Media

**No Hero Image**: This is a utility app, not a marketing site. Start screen should be clean with centered UI card only.

**Icons**: Use Heroicons (outline style) via CDN
- Video camera, microphone, settings, report flag, emoji, send arrow
- Consistent 24px size throughout

**Cultural Media:**
- Nepali flag emoji in language selector 🇳🇵
- Namaste emoji 🙏 in default emoji picker
- Custom Nepali sticker pack (placeholder comments for implementation)

---

## Special Considerations

**Nepali Language Integration:**
- Bilingual labels: "शुरु गर्नुहोस् / Start Chat" pattern throughout
- Right-aligned Devanagari script with left-aligned English
- Ensure proper line-height for mixed-script content

**Cultural Sensitivity:**
- Gender filter phrased neutrally
- Report reasons culturally appropriate
- Time display in Nepali numerals as option

**Performance Optimization:**
- Lazy load video components
- Virtualized chat message list for long conversations
- Minimal bundle size (no heavy libraries)

---

**Design Philosophy Summary**: Create an invisible interface where the conversation is the focus. Every pixel serves the purpose of connecting strangers quickly and safely, with zero visual noise or unnecessary decoration.