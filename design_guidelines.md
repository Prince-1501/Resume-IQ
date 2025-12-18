# ResumeIQ Design Guidelines

## Design Approach

**Selected Approach:** Design System with SaaS Tool Aesthetics

This professional resume analysis tool requires a trustworthy, clean interface that balances approachability with credibility. Drawing inspiration from modern productivity tools like Linear, Grammarly, and Notion, the design emphasizes clarity, professionalism, and user confidence.

## Core Design Elements

### Typography
- **Primary Font:** Inter (Google Fonts)
- **Headings:** Font weights 700-800, sizes from text-4xl (hero) to text-xl (section headers)
- **Body Text:** Font weight 400-500, text-base to text-lg
- **Score Display:** Font weight 800, text-6xl to text-7xl for impact
- **Labels & Metadata:** Font weight 500, text-sm, subtle styling

### Layout System
**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Container: max-w-6xl centered
- Section padding: py-16 to py-24
- Component spacing: gap-6 to gap-8
- Card padding: p-6 to p-8

### Component Library

**Upload Zone**
- Large dropzone area with dashed border
- Drag-and-drop affordance with icon and clear instructions
- File type indicator (PDF only)
- Success state showing uploaded file name with remove option

**Role Selection**
- Custom select dropdown with 4 options
- Conditional "Other" text input field that appears smoothly
- Clear label hierarchy

**Analysis Display Card**
- Prominent score circle/badge (100-point scale)
- Structured sections: Strengths, Missing Skills, Suggestions, ATS Feedback
- Each section uses card-like containers with subtle borders
- Icon prefixes for scan-ability

**Loading State**
- Centered spinner with animated progress ring
- Multi-stage status messages ("Extracting text...", "Analyzing content...", "Generating feedback...")
- Estimated time indicator

**Email Section**
- Single email input with validation
- Primary CTA button
- Success confirmation with checkmark icon and friendly message

**Navigation**
- Simple header with logo and minimal navigation
- Footer with attribution and links

### Page Structure

**Hero Section (50vh-60vh)**
- Centered headline: "Get Your Resume Analyzed by AI"
- Subheadline explaining the 3-step process
- Immediate visual of upload interface below

**Analysis Interface (Single Page Flow)**
1. Upload Section - Full width card
2. Role Selection - Inline below upload
3. Email Input - Side by side with submit button
4. Results Display - Replaces upload area after analysis

**Visual Hierarchy:**
- Score: Largest, most prominent element
- Feedback sections: Equal visual weight in grid (2 columns on desktop)
- Email confirmation: Centered, highlighted with success styling

### Images

**Hero Background (Optional):**
- Abstract gradient mesh or subtle pattern
- Low opacity to maintain text readability
- Modern, professional aesthetic

**Illustrations:**
- Upload zone: Document upload icon (from Heroicons)
- Loading: Animated analysis icon
- Success: Checkmark or email sent icon
- Section icons: Shield (ATS), Star (Strengths), Plus (Missing), Lightbulb (Suggestions)

**No large hero image needed** - this is a utility tool, focus on the interface.

### Animations
- Subtle transitions: duration-200 to duration-300
- Upload zone: hover state with slight scale/shadow
- Loading spinner: smooth rotation
- Success state: gentle fade-in with slight bounce
- Score reveal: count-up animation (optional)

### Form Elements
- Consistent border radius: rounded-lg
- Input fields: Border on all states, focus ring for accessibility
- Buttons: Solid primary button for main actions, outline for secondary
- Disabled states: Reduced opacity with cursor-not-allowed

### Accessibility
- High contrast text throughout
- Focus indicators on all interactive elements
- ARIA labels for screen readers
- Keyboard navigation support
- Loading states announced to screen readers

### Professional Polish
- Subtle shadows: shadow-sm for cards, shadow-md for elevated elements
- Consistent border treatment: border-gray-200 equivalent
- Generous whitespace between sections
- Clear visual separation between upload/analysis states
- Professional micro-copy throughout ("We're analyzing your resume...", "Check your inbox!")