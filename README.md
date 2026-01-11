# Event Management Application

A modern, responsive React.js application for creating, editing, and managing events with category filtering.

## Features

- ✨ **Create Events**: Form with validation for creating new events
- ✏️ **Edit Events**: Update existing event details
- 🗑️ **Delete Events**: Remove events with confirmation
- 🏷️ **Multi-Select Categories**: Choose multiple categories for each event
- 🔍 **Filter by Category**: Filter events by one or more categories
- 🔎 **Search Events**: Search events by name or description
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- ✅ **Form Validation**: React Hook Form with comprehensive validation
- 💾 **Local Storage**: Events persist across browser sessions

## Tech Stack

- **React 19** with TypeScript
- **React Router DOM** for navigation
- **React Hook Form** for form validation
- **Tailwind CSS** for styling
- **Vite** for fast development and building

## Getting Started

### Prerequisites

- Node.js (v20.19.0 or higher recommended)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

## Usage

### Creating an Event

1. Click the "Create Event" button on the home page
2. Fill in the event details:
   - **Event Name**: Required, minimum 3 characters
   - **Description**: Required, minimum 10 characters
   - **Start Time**: Required, date and time picker
   - **End Time**: Required, must be after start time
   - **Categories**: Required, select at least one category
3. Click "Create Event" to save

### Editing an Event

1. Click the "Edit" button on any event card
2. Update the event details
3. Click "Update Event" to save changes

### Deleting an Event

1. Click the "Delete" button on any event card
2. Confirm the deletion in the popup dialog

### Filtering Events

1. Use the search bar to search by event name or description
2. Click on category tags to filter by specific categories
3. Click "Clear filters" to reset all filters

## Project Structure

```
src/
├── components/
│   ├── Button.tsx          # Reusable button component
│   ├── MultiSelect.tsx     # Multi-select dropdown for categories
│   ├── input.tsx           # Input component
│   └── textarea.tsx        # Textarea component
├── pages/
│   ├── EventForm.tsx       # Create/Edit event form
│   └── EventList.tsx       # Event listing with filters
├── types/
│   └── event.ts            # TypeScript interfaces
├── hooks/
│   └── useAxios.ts         # Custom axios hooks
├── config/
│   └── Axios.ts            # Axios configuration
├── App.tsx                 # Main app component with routing
└── main.tsx                # App entry point
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Form Validation Rules

- **Event Name**: Required, minimum 3 characters
- **Description**: Required, minimum 10 characters
- **Start Time**: Required, must be a valid date/time
- **End Time**: Required, must be after start time
- **Categories**: Required, at least one category must be selected

## Categories

The application includes the following predefined categories:
- Conference
- Workshop
- Seminar
- Webinar
- Meetup
- Training
- Networking
- Social

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT
