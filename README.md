# JetXpo 2025 - Booth Booking System

A modern booth booking platform for JetXpo 2025 exhibition in Cité Culturelle de Tunis, built with Next.js 16 and Prisma.

## 🚀 Features

- **Real-time Booth Management**: Live updates of booth availability every 2 seconds
- **Enterprise Authentication**: Secure login system for participating enterprises
- **Smart Booth Selection**: Visual booth map with interactive selection
- **Automated Validation**: Prevents enterprises from booking incompatible booth sizes
- **Responsive Design**: Optimized for desktop and mobile devices
- **Toast Notifications**: Real-time feedback for all user actions
- **Database Integration**: Robust data persistence with MongoDB/Prisma
## 🏗️ Architecture

### Booth Layout
- **Line 1**: Mixed booth sizes (3m, 4m) + 15m center booth (Startup Village)
- **Line 2**: Standard booths (3m and 4m only)
- **Total Width**: 36m with optimized spacing

### Booth Types
- **3m Booths**: Standard exhibition spaces (12 booths)
- **4m Booths**: Premium spaces (2 booths) 
- **15m Center Booth**: Startup Village showcase (1 booth)

## 🛠️ Tech Stack

- **Frontend**: Next.js 16, React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Prisma ORM
- **Authentication**: JWT with secure cookies
- **Notifications**: Sonner toast library
- **Data Fetching**: SWR for real-time updates
- **Validation**: Zod schemas

## 📋 Prerequisites

- Node.js 18+ 
- pnpm (preferred) or npm
- MongoDB database
- Git

## ⚡ Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd jetxpo-booth-booking
```

### 2. Install Dependencies
```bash
pnpm install
```

### 3. Environment Setup
Create a `.env` file in the root directory:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/jetxpo
# or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/jetxpo

# Authentication
JWT_SECRET=your-super-secret-jwt-key-min-32-chars

# Next.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret
```

### 4. Database Setup
```bash
# Generate Prisma client
pnpm prisma generate

# Run database migrations
pnpm prisma db push

# Seed the database with booth layout and enterprises
pnpm run seed
```

### 5. Start Development Server
```bash
pnpm dev
```

Visit `http://localhost:3000` to access the application.

## 🏢 Enterprise Accounts

The system comes pre-seeded with 15 enterprise accounts:

### Login Credentials
- **Password**: `JetXpo2025!` (same for all accounts)

### Enterprise List
| Enterprise | Email | Booth Size | Booth Code |
|------------|-------|------------|------------|
| Accompany Consulting | accompany-consulting@jetxpo.com | 3m | BOOTH_1_01 |
| Sopal | sopal@jetxpo.com | 4m | BOOTH_1_02 |
| Cafpi | cafpi@jetxpo.com | 3m | BOOTH_1_03 |
| Everience | everience@jetxpo.com | 3m | BOOTH_1_04 |
| RA Global | ra-global@jetxpo.com | 3m | BOOTH_1_05 |
| MAE | mae@jetxpo.com | 3m | BOOTH_1_06 |
| Worldwide Studies | worldwide-studies@jetxpo.com | 3m | BOOTH_2_01 |
| Fondation Canadienne | fondation-canadienne@jetxpo.com | 3m | BOOTH_2_02 |
| SEBN | sebn@jetxpo.com | 4m | BOOTH_2_03 |
| Startup Village | startup-village@jetxpo.com | 15m | BOOTH_1_CENTER |
| Junior Entreprises of Tunisia | junior-entreprises-of-tunisia@jetxpo.com | 3m | BOOTH_2_04 |
| Aneti | aneti@jetxpo.com | 3m | BOOTH_2_05 |
| Je me suis choisis | je-me-suis-choisis@jetxpo.com | 3m | BOOTH_2_06 |
| Talys | talys@jetxpo.com | 3m | BOOTH_2_07 |
| The Bridge | the-bridge@jetxpo.com | 3m | BOOTH_2_08 |

## 🔧 Available Scripts

```bash
# Development
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint

# Database
pnpm prisma generate    # Generate Prisma client
pnpm prisma db push     # Push schema to database
pnpm prisma studio      # Open Prisma Studio
pnpm run seed           # Seed database with booth data
```

## 🎯 Core Features

### Dashboard
- **Real-time booth availability** with 2-second refresh intervals
- **Interactive booth map** with color-coded status
- **Enterprise profile** with booth size restrictions
- **Connection status** monitoring with offline/online indicators
- **Statistics panel** showing booth occupancy and availability

### Booking System
- **Smart validation** prevents booking incompatible booth sizes
- **Instant feedback** via toast notifications
- **Booking confirmation** with detailed information
- **One-click cancellation** with confirmation prompts
- **Real-time updates** across all connected clients

### Authentication
- **Secure JWT-based** authentication
- **Persistent sessions** with HTTP-only cookies
- **Automatic redirection** for unauthenticated users
- **Session management** with logout functionality

## 🔒 Security Features

- **JWT tokens** stored in HTTP-only cookies
- **Input validation** with Zod schemas
- **Rate limiting** on API endpoints
- **CORS protection** for cross-origin requests
- **Environment variable** protection for secrets

## 📱 Responsive Design

- **Mobile-first** approach with Tailwind CSS
- **Adaptive layouts** for tablets and desktops
- **Touch-friendly** interfaces for mobile devices
- **Optimized performance** across all screen sizes

## 🛣️ API Routes

### Authentication
- `POST /api/auth/register` - Enterprise registration
- `POST /api/auth/login` - Enterprise login
- `POST /api/auth/logout` - Logout and clear session
- `GET /api/auth/me` - Get current user info

### Booths
- `GET /api/booths` - Get all booths with availability
- `GET /api/booths/[code]` - Get specific booth details

### Bookings
- `GET /api/bookings` - Get user's current booking
- `POST /api/bookings` - Create new booking
- `DELETE /api/bookings` - Cancel existing booking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 📞 Support

For support or questions about JetXpo 2025:
- **Event Location**: Cité Culturelle de Tunis
- **Email**: contact@jetxpo.com
- **Phone**: +216 71 XXX XXX

---

**JetXpo 2025** - Connecting Tunisia's Business Future 🇹🇳
