# 🔖 Smart Bookmark App

A production-ready bookmark management application built with Next.js 14, Supabase, and real-time updates.

## 🚀 Features

- **Google OAuth Authentication** - Secure login with Google
- **Private Bookmarks** - Each user sees only their own bookmarks
- **Real-time Updates** - Changes sync instantly across all open tabs
- **Clean UI** - Simple, responsive design with Tailwind CSS
- **Type-safe** - Built with TypeScript
- **Production-ready** - Optimized for Vercel deployment

## 🛠 Tech Stack

- **Next.js 14** (App Router)
- **Supabase** (Auth + Postgres + Realtime)
- **TypeScript**
- **Tailwind CSS**
- **Vercel** (Deployment)

## 📋 Prerequisites

- Node.js 18+ installed
- A Supabase account
- A Google Cloud Console account (for OAuth)
- A Vercel account (for deployment)

## 🔧 Setup Instructions

### 1. Clone and Install

```bash
cd smart-bookmark-app
npm install
```

### 2. Supabase Setup

#### Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Wait for the database to initialize

#### Create the Database Table

Go to the SQL Editor in your Supabase dashboard and run:

```sql
-- Create bookmarks table
CREATE TABLE bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can only see their own bookmarks
CREATE POLICY "Users can view own bookmarks"
  ON bookmarks FOR SELECT
  USING (auth.uid() = user_id);

-- Create policy: Users can insert their own bookmarks
CREATE POLICY "Users can insert own bookmarks"
  ON bookmarks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create policy: Users can delete their own bookmarks
CREATE POLICY "Users can delete own bookmarks"
  ON bookmarks FOR DELETE
  USING (auth.uid() = user_id);
```

#### Enable Realtime

1. Go to **Database** → **Replication** in Supabase dashboard
2. Enable replication for the `bookmarks` table
3. Click on the `bookmarks` table and toggle **Realtime** to ON

### 3. Google OAuth Setup

#### Create OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth 2.0 Client ID**
5. Configure consent screen if prompted
6. Application type: **Web application**
7. Add authorized redirect URIs:
   ```
   https://YOUR_SUPABASE_PROJECT_REF.supabase.co/auth/v1/callback
   ```
8. Copy the **Client ID** and **Client Secret**

#### Configure Supabase Auth

1. In Supabase dashboard, go to **Authentication** → **Providers**
2. Enable **Google** provider
3. Paste your Google **Client ID** and **Client Secret**
4. Save changes

### 4. Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Get these values from:
- Supabase Dashboard → **Settings** → **API**

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🚢 Deployment to Vercel

### Option 1: Deploy via Vercel Dashboard

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click **New Project**
4. Import your GitHub repository
5. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Click **Deploy**

### Option 2: Deploy via CLI

```bash
npm install -g vercel
vercel login
vercel
```

Follow the prompts and add environment variables when asked.

### Update Google OAuth Redirect

After deployment, add your Vercel domain to Google OAuth:
1. Go to Google Cloud Console → Credentials
2. Edit your OAuth 2.0 Client
3. Add authorized redirect URI:
   ```
   https://YOUR_SUPABASE_PROJECT_REF.supabase.co/auth/v1/callback
   ```

## 📁 Project Structure

```
smart-bookmark-app/
├── app/
│   ├── dashboard/
│   │   └── page.tsx          # Dashboard with bookmark management
│   ├── globals.css            # Global styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Login page
├── lib/
│   └── supabaseClient.ts      # Supabase client configuration
├── middleware.ts              # Route protection
├── .env.local                 # Environment variables (not in git)
├── .env.example               # Environment template
├── next.config.js             # Next.js configuration
├── package.json               # Dependencies
├── tailwind.config.js         # Tailwind configuration
└── tsconfig.json              # TypeScript configuration
```

## 🔐 How Authentication Works

1. **Login Flow**:
   - User clicks "Continue with Google"
   - Redirected to Google OAuth consent screen
   - After approval, Google redirects to Supabase callback
   - Supabase creates session and redirects to `/dashboard`

2. **Route Protection**:
   - `middleware.ts` checks authentication on every request
   - Unauthenticated users accessing `/dashboard` → redirected to `/`
   - Authenticated users accessing `/` → redirected to `/dashboard`

3. **Session Management**:
   - Supabase handles session cookies automatically
   - Sessions persist across page reloads
   - Logout clears session and redirects to login

## ⚡ How Realtime Works

1. **Subscription Setup**:
   - Dashboard subscribes to `bookmarks` table changes
   - Filter: only changes for current user (`user_id=eq.${user.id}`)

2. **Event Handling**:
   - **INSERT**: New bookmark added to state
   - **DELETE**: Bookmark removed from state
   - Updates happen instantly across all open tabs

3. **Cleanup**:
   - Subscription removed when component unmounts
   - Prevents memory leaks

## 🔒 Security Features

- **Row Level Security (RLS)**: Database-level access control
- **User Isolation**: Users can only access their own data
- **Secure Authentication**: OAuth 2.0 with Google
- **Environment Variables**: Sensitive data not in code
- **HTTPS Only**: Enforced in production

## 🐛 Problems Faced & Solutions

### Problem 1: Realtime Not Working
**Issue**: Bookmarks not updating in real-time  
**Solution**: Enabled replication for `bookmarks` table in Supabase dashboard

### Problem 2: Authentication Redirect Loop
**Issue**: Infinite redirects between `/` and `/dashboard`  
**Solution**: Properly configured middleware to check user state before redirecting

### Problem 3: RLS Blocking Inserts
**Issue**: Users couldn't add bookmarks despite being authenticated  
**Solution**: Created separate INSERT policy with `WITH CHECK` clause

### Problem 4: Supabase Client in Server Components
**Issue**: Auth state not available in Server Components  
**Solution**: Used Client Components for auth-dependent features, middleware for route protection

## 📝 Database Schema

```sql
Table: bookmarks
├── id (uuid, primary key)
├── user_id (uuid, foreign key → auth.users.id)
├── title (text, not null)
├── url (text, not null)
└── created_at (timestamp with time zone)

Indexes:
- Primary key on id
- Foreign key on user_id

RLS Policies:
- SELECT: auth.uid() = user_id
- INSERT: auth.uid() = user_id
- DELETE: auth.uid() = user_id
```

## 🧪 Testing

1. **Single Tab**: Add/delete bookmarks
2. **Multiple Tabs**: Open two tabs, add bookmark in one, see it appear in other
3. **Different Users**: Login with different Google accounts, verify data isolation
4. **Logout**: Verify redirect to login page

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Vercel Deployment](https://vercel.com/docs)

## 📄 License

MIT

## 🤝 Contributing

Contributions welcome! Please open an issue or submit a pull request.

---

Built with ❤️ using Next.js and Supabase
