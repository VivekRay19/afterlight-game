-- ==============================================================================
-- AFTERLIGHT GAME: FRIENDSHIPS & SURVIVOR COMPANIONS SCHEMA
-- ==============================================================================

-- 1. Create table for survivor friendships & companion links
CREATE TABLE IF NOT EXISTS public.friendships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID REFERENCES public.survivors(id) ON DELETE CASCADE,
  requester_code TEXT,
  requester_name TEXT,
  receiver_id UUID REFERENCES public.survivors(id) ON DELETE CASCADE,
  receiver_code TEXT,
  receiver_name TEXT,
  status TEXT NOT NULL DEFAULT 'accepted',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Add columns if table already exists without them
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'friendships' AND column_name = 'requester_code') THEN
    ALTER TABLE public.friendships ADD COLUMN requester_code TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'friendships' AND column_name = 'requester_name') THEN
    ALTER TABLE public.friendships ADD COLUMN requester_name TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'friendships' AND column_name = 'receiver_code') THEN
    ALTER TABLE public.friendships ADD COLUMN receiver_code TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'friendships' AND column_name = 'receiver_name') THEN
    ALTER TABLE public.friendships ADD COLUMN receiver_name TEXT;
  END IF;
END $$;

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;

-- 4. Policies for full access by authenticated survivors & public client
CREATE POLICY "Allow public read of friendships"
  ON public.friendships FOR SELECT
  USING (true);

CREATE POLICY "Allow insert of friendships"
  ON public.friendships FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow update of friendships"
  ON public.friendships FOR UPDATE
  USING (true);

CREATE POLICY "Allow delete of friendships"
  ON public.friendships FOR DELETE
  USING (true);

-- 5. Enable Realtime broadcasting on friendships
ALTER PUBLICATION supabase_realtime ADD TABLE public.friendships;
