# Rental Management System

A complete hostel/rental property management system built with Next.js 14, TypeScript, Tailwind CSS, ShadCN UI, MySQL, and Prisma.

## Tech Stack

- **Next.js 14** - App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **ShadCN UI** - Component library
- **MySQL** - Database
- **Prisma ORM** - Database ORM
- **NextAuth.js** - Authentication
- **React Hook Form + Zod** - Form validation
- **Recharts** - Dashboard charts
- **Lucide React** - Icons

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Update the following variables:
- `DATABASE_URL` - Your MySQL connection string
- `NEXTAUTH_SECRET` - Generate with `openssl rand -base64 32`
- `NEXTAUTH_URL` - Your application URL

### 3. Database Setup

Make sure you have MySQL running and create the database:

```bash
mysql -u root -p
CREATE DATABASE rental_management;
```

Then run Prisma migrations:

```bash
npm run prisma:generate
npm run prisma:migrate
```

### 4. Create Admin User

You need to create an initial admin user. Add a script to `package.json` or use Prisma Studio:

```bash
npm run prisma:studio
```

Create a user with these fields (password should be hashed with bcrypt):
- name: "Admin"
- email: "admin@rentalms.com"
- password: "$2a$10$..." (bcrypt hash of your password)
- role: "admin"

### 5. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to access the application.

## Project Structure

```
RentalMS/
├── app/                    # Next.js App Router pages
│   ├── (auth)/login/      # Authentication routes
│   ├── dashboard/          # Dashboard page
│   ├── tenants/           # Tenant management
│   ├── rooms/              # Room management
│   ├── properties/         # Property management
│   ├── payments/           # Payment management
│   ├── reports/            # Reports and analytics
│   └── api/                # API routes
├── components/             # React components
│   ├── ui/                 # ShadCN UI components
│   ├── layout/             # Layout components
│   ├── tenants/            # Tenant-specific components
│   ├── payments/           # Payment-specific components
│   └── rooms/              # Room-specific components
├── lib/                    # Utility libraries
│   ├── auth.ts             # NextAuth configuration
│   ├── db.ts               # Prisma client singleton
│   ├── utils.ts            # Helper functions
│   └── validations.ts      # Zod validation schemas
├── prisma/                 # Database schema
│   └── schema.prisma
└── types/                  # TypeScript types
```

## Features

- **Dashboard** - Overview of properties, tenants, rooms, and revenue
- **Tenants** - Full CRUD operations for tenant management
- **Properties** - Manage rental properties
- **Rooms** - Room management with bed allocation
- **Payments** - Track rent payments with status management
- **Reports** - Analytics with charts and statistics

## API Endpoints

- `GET/POST /api/tenants` - List and create tenants
- `GET/PATCH/DELETE /api/tenants/[id]` - Tenant operations
- `GET/POST /api/properties` - List and create properties
- `GET/PATCH/DELETE /api/properties/[id]` - Property operations
- `GET/POST /api/rooms` - List and create rooms
- `GET/PATCH/DELETE /api/rooms/[id]` - Room operations
- `POST /api/rooms/[id]/beds` - Add bed to room
- `PATCH /api/beds/[id]` - Update bed status
- `GET/POST /api/payments` - List and create payments
- `GET/PATCH /api/payments/[id]` - Payment operations
- `GET /api/dashboard/stats` - Dashboard statistics