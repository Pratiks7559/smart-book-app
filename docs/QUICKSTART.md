# ⚡ Quick Start Guide

Get your Smart Bookmark App running in 5 minutes!

## 🚀 Quick Setup (Local Development)

### 1. Clone & Install (1 min)

```bash
git clone <your-repo-url>
cd smart-bookmark-app
npm install
```

### 2. Create Supabase Project (2 min)

1. Sign up at [supabase.com](https://supabase.com)
2. Create new project
3. Wait for initialization
4. Copy **Project URL** and **Anon Key** from Settings → API

### 3. Create Database Table (1 min)

SQL Editor → New Query → Run this:

```sql
CREATE TABLE bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select their own bookmarks"
  ON bookmarks FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own bookmarks"
  ON bookmarks FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own bookmarks"
  ON bookmarks FOR DELETE USING (auth.uid() = user_id);
```

Enable Realtime: Database → Tables → bookmarks → Toggle Realtime ON

### 4. Set Up Google OAuth (1 min)

1. [Google Cloud Console](https://console.cloud.google.com)
2. Create new project
3. Enable Google+ API
4. Credentials → Create OAuth 2.0 Client ID (Web application)
5. Add: `http://localhost:3000/auth/callback`
6. Copy Client ID & Secret
7. Supabase → Authentication → Providers → Google → Enable and paste credentials

### 5. Configure Environment (.5 min)

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 6. Run! (.5 min)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → Click "Continue with Google" → Done! 🎉

## 🔗 Test Real-Time

1. Open app in **2 browser tabs**
2. Add bookmark in tab 1
3. **Watch** it appear instantly in tab 2 (no refresh!)

## 📦 Deployment

Ready to go live?

→ See [DEPLOYMENT.md](./DEPLOYMENT.md) for production instructions

## ❓ Stuck?

1. Check browser console (F12) for errors
2. Check Supabase project is created
3. Verify environment variables in `.env.local`
4. See full [README.md](./README.md) for troubleshooting

---

That's it! You now have a fully functional bookmark app with real-time sync. 🚀
