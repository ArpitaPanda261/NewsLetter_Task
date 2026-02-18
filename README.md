# Advanced Newsletter Platform

A powerful, modern newsletter management platform built with React, Vite, and Material UI. This application provides a comprehensive suite of tools for managing subscribers, creating campaigns, and analyzing performance.

## Features

-   **Dashboard:** Real-time overview of campaign performance and subscriber growth.
-   **Campaign Management:** Create, schedule, and send email campaigns.
-   **Subscriber Management:** Add, edit, and organize subscribers.
-   **Segmentation:** Create targeted segments based on subscriber data.
-   **Analytics:** Detailed reports on open rates, click-through rates, and more.
-   **Template Editor:** Visual email template builder.
-   **RSS Campaigns:** Automate newsletters from RSS feeds.
-   **Automations:** Set up automated email workflows.
-   **Multi-Provider Support:** Manage email service providers.
-   **Secure Authentication:** User login and registration system.

## Tech Stack

-   **Frontend:** React 19, TypeScript, Vite
-   **UI Library:** Material UI (MUI) v6
-   **Icons:** Lucide React, MUI Icons
-   **Charts:** Recharts
-   **Styling:** Emotion, TailwindCSS (utility)

## Getting Started

### Prerequisites

-   Node.js (v18 or higher recommended)
-   npm or yarn
-   A backend server running at `http://localhost:8000/api` (default configuration)

### Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    cd NewsLetter-Task
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

### Running the App

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

### Configuration

The API base URL is currently configured in `src/services/api.ts`.
Default: `http://localhost:8000/api`

To change the API endpoint, update the `BASE_URL` constant in `src/services/api.ts`.

### Building for Production

To build the project for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project Structure

-   `src/components`: Reusable UI components
-   `src/pages`: Main application pages (Dashboard, Campaigns, etc.)
-   `src/services`: API services and integrations
-   `src/UserContext.tsx`: User authentication context
-   `src/App.tsx`: Main application entry point and routing


