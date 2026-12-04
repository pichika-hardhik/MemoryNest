# MemoryNest

A compassionate memory engagement platform for elderly patients with memory difficulties and their caregivers.

## Overview

MemoryNest provides a dual interface supporting both patients and caregivers, offering memory games, routine management, family connections, and care tools designed specifically for memory care needs.

## Features

### For Patients
- **Home Dashboard**: Daily mood tracking, upcoming routines, quick access to games
- **Memory Games Hub**: 5 engaging games designed for memory stimulation
  - Family Match: Match names to family members
  - Memory Pairs: Classic matching pairs game
  - Sequence Game: Remember and repeat patterns
  - Places & Objects: Identify common items
  - Memory Journey: Navigate through personal memories
- **Daily Routines**: View scheduled activities with completion tracking
- **Memory Library**: Browse cherished photos and memories
- **Memory Tree**: Visual journey through completed games
- **AI Companion**: Supportive conversation partner

### For Caregivers
- **Dashboard**: Overview of patient activity, game performance, mood trends
- **Patient Management**: Link and manage multiple patient profiles
- **Family Manager**: Add/edit family member profiles with photos
- **Memory Library**: Organize and curate photos and memories
- **Routine Management**: Create, schedule, and edit daily routines
- **Care & Safety**: Important contacts and emergency information
- **Analytics**: Detailed insights into patient engagement and progress
- **Caregiver Notes**: Document observations and important information
- **Settings**: Configure notification preferences and app settings

## Tech Stack

- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4 (CSS-first configuration)
- **Routing**: React Router v7
- **Backend**: Supabase (PostgreSQL + Authentication + Storage)
- **Charts**: Recharts
- **Icons**: Lucide React
- **Forms**: React Hook Form + Zod

## Color Palette (60/30/10 Rule)

- **Primary (60%)**: `#FBF9F2` - Warm cream background
- **Secondary (30%)**: `#FDEBF3` - Soft blush pink
- **Accent (10%)**: `#F95C4B` - Coral red for CTAs and highlights

## Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier works)
- Modern web browser

## Setup Instructions

### 1. Clone and Install

```bash
cd memorynest
npm install
```

### 2. Configure Environment Variables

Copy the `.env.local` template and fill in your Supabase credentials:

```bash
# Edit .env.local with your actual values
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

To get these values:
1. Create a project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API
3. Copy the `URL` and `anon` public key

### 3. Set Up Database

Run the SQL schema in your Supabase SQL Editor:

```bash
# Copy contents of supabase-schema.sql
# Paste into Supabase Dashboard > SQL Editor > New Query
# Execute the query
```

This will create:
- All database tables (users, patients, family_members, memories, routines, games, etc.)
- Row Level Security (RLS) policies
- Storage buckets for photos
- Authorization helper functions
- **Trigger** to auto-create profiles after email confirmation

**Important:** The trigger at the end of the schema is required if you have email confirmation enabled in Supabase Auth. If you get "something went wrong" when registering, check:
1. That you ran the full schema including the trigger
2. Your Supabase Auth settings (Dashboard > Authentication > Providers > Email)
3. The browser console for the actual error message

### 4. Configure Storage

In Supabase Dashboard > Storage:
1. The schema automatically creates `patient-photos` bucket
2. Ensure RLS policies are enabled (created by schema)

### 5. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:5173` to see the application.

### 6. Build for Production

```bash
npm run build
npm run preview  # Test production build locally
```

## Project Structure

```
src/
├── app/
│   ├── providers/      # Context provider aggregation
│   └── router.tsx      # Route definitions
├── components/
│   ├── common/         # Reusable UI components
│   └── layout/         # Layout components & navigation
├── contexts/           # React contexts (Auth, Patient, Language, Theme)
├── features/           # Feature-based modules
│   ├── auth/          # Login & registration
│   ├── dashboard/     # Caregiver dashboard
│   ├── games/         # 5 memory games
│   ├── home/          # Patient home screen
│   ├── routine/       # Routine management
│   ├── memory-library/ # Photo library
│   ├── family/        # Family member management
│   ├── companion/     # AI companion chat
│   ├── analytics/     # Performance analytics
│   └── settings/      # App settings
├── lib/               # Utilities & Supabase client
├── locales/           # Translations (English, Telugu, Hindi)
├── types/             # TypeScript type definitions
└── styles/            # (empty - using Tailwind CSS)
```

## User Flows

### First-Time Caregiver Setup
1. Register as a caregiver
2. Create patient profile
3. Add family members with photos
4. Upload memories to library
5. Set up daily routines
6. Generate invitation code for patient

### Patient Experience
1. Register using invitation code
2. Complete daily mood check-in
3. View routines and upcoming activities
4. Play memory games
5. Browse memory library
6. Chat with AI companion

## Database Schema Highlights

- **users**: Authentication and role management
- **patients**: Patient profiles with cognitive level
- **caregiver_patients**: Many-to-many caregiver access
- **family_members**: Family profiles with photos
- **memories**: Photo library with categorization
- **routines**: Scheduled activities
- **routine_completions**: Completion tracking
- **games**: Game session records
- **moods**: Daily mood logging
- **caregiver_notes**: Documentation

## Multilingual Support

MemoryNest supports three languages:
- English (en)
- Telugu (te)
- Hindi (hi)

Language can be changed in Settings or via the language toggle in the navigation.

## Accessibility

- Large touch targets for elderly users
- High contrast color scheme
- Clear, readable typography
- Voice assistance ready (screen reader compatible)
- Simple, intuitive navigation
- Mood indicators with both color and emoji

## Security

- Row Level Security (RLS) on all tables
- Caregiver authorization checks via `is_authorized_for_patient()` function
- Secure photo storage with signed URLs
- Authentication required for all features
- Patient data isolated per caregiver permissions

## Development Notes

### TypeScript Configuration

Due to Supabase type inference complexities, some files use `// @ts-nocheck` to suppress type errors while maintaining runtime type safety through the Database types in `src/types/database.ts`.

### Known Limitations

- AI Companion uses rule-based responses (placeholder for future LLM integration)
- Game difficulty is currently fixed at basic levels
- Photo uploads limited to 10MB per file
- No real-time collaboration features yet

## Deployment

### Recommended Platforms
- **Vercel**: Zero-config deployment for Vite apps
- **Netlify**: Simple CI/CD with automatic builds
- **Cloudflare Pages**: Fast global CDN

### Environment Variables in Production
Ensure these are set in your deployment platform:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Contributing

This is a compassionate care platform. When contributing:
- Prioritize accessibility and simplicity
- Test with large touch targets
- Consider cognitive load in UI design
- Maintain warm, supportive tone in all copy

## Support

For issues or questions:
1. Check Supabase connection in browser console
2. Verify RLS policies are enabled
3. Ensure storage buckets are configured
4. Review authentication flow in Network tab

## License

Proprietary - All rights reserved

## Acknowledgments

Built with care for elderly patients and their caregivers, focusing on dignity, independence, and meaningful connections through memory.

---

**MemoryNest** - Nurturing memories, strengthening bonds.
