# TutorTime - Tutoring Booking System

A modern, responsive tutoring booking system built with React, TypeScript, and Supabase.

## 🚀 Features

- **Tutor Management** - Create and manage tutor profiles
- **Session Types** - Define different tutoring sessions with pricing
- **Availability Scheduling** - Set weekly availability with timezone support
- **Student Booking** - Clean booking interface for students
- **Real-time Conflict Detection** - Prevents double bookings
- **Responsive Design** - Works on all devices
- **Secure Authentication** - Powered by Supabase Auth

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, RLS)
- **Build Tool**: Vite
- **Icons**: Lucide React
- **Routing**: React Router DOM

## 🏃‍♂️ Quick Start

### Prerequisites
- Node.js 18+
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/tutortime.git
cd tutortime
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Add your Supabase credentials to `.env`:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

5. Run the development server:
```bash
npm run dev
```

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── Dashboard.tsx    # Tutor dashboard
│   ├── Sessions.tsx     # Session management
│   ├── Availability.tsx # Availability scheduling
│   └── ClientBookingApp.tsx # Student booking interface
├── lib/
│   └── supabase.ts     # Supabase client and types
├── utils/
│   └── timezone.ts     # Timezone utilities
└── routes/
    └── index.tsx       # App routing
```

## 🗄️ Database Schema

The application uses the following main tables:
- `tutors` - Tutor profiles and information
- `sessions` - Session types and pricing
- `availability` - Weekly availability schedules
- `bookings` - Student bookings

## 🚀 Deployment

### GitHub Pages
The project includes GitHub Actions for automatic deployment to GitHub Pages.

1. Push your code to GitHub
2. Add Supabase secrets to GitHub repository settings
3. Enable GitHub Pages in repository settings

### Manual Deployment
```bash
npm run build
# Deploy the `dist` folder to your hosting provider
```

## 🔐 Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anonymous key |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, please open an issue on GitHub or contact the development team.