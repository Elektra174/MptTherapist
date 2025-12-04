# Design Guidelines: МПТ Терапевт Chatbot

## Design Approach
**System-Based Approach** inspired by professional healthcare and productivity tools (Linear's clarity + Notion's organization + BetterHelp's therapeutic warmth). This is a professional therapeutic tool requiring clarity, trust, and focused functionality.

## Core Design Principles
1. **Therapeutic Calm**: Professional yet warm interface that feels supportive
2. **Information Clarity**: Dense therapeutic content must be highly scannable
3. **Functional Focus**: Every element serves the therapeutic process
4. **Trust Through Design**: Clean, reliable interface builds professional confidence

---

## Typography System

**Primary Font**: Inter (Google Fonts)
- Headers: 600 weight
- Body: 400 weight
- Emphasis: 500 weight

**Type Scale**:
- Hero/Page Title: text-4xl (36px)
- Section Headers: text-2xl (24px)
- Subsections: text-xl (20px)
- Body Text: text-base (16px) - critical for readability in therapy sessions
- Small Text/Meta: text-sm (14px)
- Timestamps/Labels: text-xs (12px)

**Line Height**: Use relaxed line-height for therapeutic text (leading-relaxed = 1.625)

---

## Layout System

**Spacing Primitives**: Use Tailwind units of 3, 4, 6, 8, 12 for consistency
- Tight spacing: p-3, gap-3
- Standard spacing: p-4, gap-4, m-6
- Section spacing: p-8, py-12
- Large breaks: mt-12, py-16

**Container Strategy**:
- Main container: max-w-7xl mx-auto
- Chat container: max-w-4xl (optimal conversation width)
- Sidebar: w-80 fixed
- Content areas: max-w-prose for reading comfort

---

## Component Library

### Navigation & Structure
**Top Navigation Bar**:
- Fixed header with app logo/title left, mode selector center, user profile right
- Height: h-16
- Subtle bottom border for definition

**Left Sidebar** (Session Management):
- Fixed w-80 sidebar with session history
- Scrollable session list with timestamps
- "New Session" button at top
- Session cards showing: date, mode type, brief preview

**Main Chat Area**:
- Central column max-w-4xl
- Clear message bubbles: therapist (left-aligned), user (right-aligned)
- Generous vertical spacing between messages (space-y-6)
- Timestamp above each message group

### Chat Interface Components

**Message Bubbles**:
- User messages: Aligned right, rounded-2xl, px-4 py-3
- Therapist messages: Aligned left, rounded-2xl, px-4 py-3  
- Maximum width: max-w-2xl for readability
- Clear visual distinction through background treatment

**Input Area**:
- Fixed bottom bar with elevation
- Textarea with auto-expand (max 5 lines)
- Send button (prominent, rounded-lg)
- Character counter if needed

**Mode Selector**:
- Pill-style toggle buttons: "Сессия" | "Супервизия" | "Разбор" | "Консультация"
- Active state clearly indicated
- Horizontal layout, centered

### Knowledge Base Section

**Script Cards**:
- Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Card design: rounded-xl, p-6
- Clear hierarchy: title (text-lg font-semibold), category tag, brief description
- Expandable for full script content

**Add Script Interface**:
- Form with clear sections
- Input fields: Title, Category, Content (textarea)
- Save/Cancel actions clearly visible

### Session History

**Session Card Design**:
- Compact but scannable
- Date/time prominent
- Mode badge (small pill)
- First message preview (truncated)
- Hover state for interaction feedback

---

## Interaction Patterns

**Loading States**:
- Typing indicator (three animated dots) for AI responses
- Skeleton loaders for session history
- Smooth transitions (duration-200)

**Feedback**:
- Toast notifications for actions (script saved, session started)
- Inline validation for forms
- Success states clearly communicated

**Responsive Behavior**:
- Mobile: Hide sidebar, show hamburger menu
- Tablet: Collapsible sidebar
- Desktop: Full three-column layout (sidebar | chat | optional info panel)

---

## Visual Hierarchy

**Elevation System** (using shadows):
- Cards: shadow-sm
- Navigation: shadow-md
- Modals/Overlays: shadow-xl
- Floating elements: shadow-2xl

**Border Radius**:
- Buttons: rounded-lg
- Cards: rounded-xl
- Message bubbles: rounded-2xl
- Input fields: rounded-lg

---

## Accessibility

- High contrast text ratios (WCAG AA minimum)
- Focus states on all interactive elements (ring-2 ring-offset-2)
- Keyboard navigation throughout
- ARIA labels for screen readers
- Clear hit targets (min 44px height for buttons)

---

## Images

**No Hero Image Required** - This is a functional tool, not marketing.

**Icon Usage**:
- Heroicons (via CDN) for all interface icons
- Icons for: modes, session types, actions (send, save, delete)
- 20px (w-5 h-5) for inline icons
- 24px (w-6 h-6) for prominent actions

---

## Special Considerations

**Therapeutic Context**:
- Generous whitespace reduces cognitive load
- Soft transitions, no jarring animations
- Professional, trustworthy aesthetic
- Information density balanced with breathing room

**Russian Language Support**:
- Ensure font supports Cyrillic characters
- Proper line-breaking for Russian text
- Consider longer text strings in button sizing