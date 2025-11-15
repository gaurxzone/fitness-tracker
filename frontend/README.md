# Fitness Tracker Frontend

Modern React frontend for the Fitness Tracker application, built with Next.js, TypeScript, and Tailwind CSS.

## Features

- 🎨 Modern UI with custom color scheme
- 🔐 Authentication with JWT tokens
- 📊 Dashboard with fitness overview
- 💪 Workout management
- 📝 Activity logging
- 🎯 Goal tracking
- 📈 Analytics and progress visualization
- 🔄 Real-time updates (WebSocket ready)
- 📱 Responsive design

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Query
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- Backend API running (see backend README)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   Create a `.env.local` file:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:4000
   NEXT_PUBLIC_WS_URL=http://localhost:4000
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Accounts

The login page includes quick-access demo accounts:

- **Free Plan**: `free@demo.com` / `demo123`
- **Pro Plan**: `pro@demo.com` / `demo123`
- **Elite Plan**: `elite@demo.com` / `demo123`

## Project Structure

```
frontend/
├── app/                    # Next.js app directory
│   ├── dashboard/          # Dashboard page
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   ├── workouts/          # Workout pages
│   ├── logs/              # Workout log pages
│   ├── goals/             # Goal pages
│   └── analytics/         # Analytics page
├── components/            # React components
│   └── Layout/            # Layout components
├── contexts/              # React contexts
├── lib/                   # Utilities and API client
├── providers/            # React providers
└── public/               # Static assets
```

## Color Scheme

- **Primary**: `#008A8D` (buttons and important text)
- **Heading**: `#0B0B0B` (headings)
- **Subheading**: `#636363` (subheadings)
- **Background**: `#FFFFFF` (white background)

## API Integration

The frontend integrates with the backend API through:
- `lib/api.ts` - Axios client with interceptors
- React Query for data fetching and caching
- Automatic token refresh on 401 errors

## Building for Production

```bash
npm run build
npm start
```

## Deployment

The frontend can be deployed to:
- **Vercel** (recommended for Next.js)
- **Netlify**
- **AWS Amplify**
- Any static hosting service

Make sure to set the `NEXT_PUBLIC_API_URL` environment variable to your backend API URL.

## License

MIT

