-- ==============================================================================
-- AFTERLIGHT GAME: RENDEZVOUS BEACONS & MULTIPLAYER PROXIMITY MEETUP SCHEMA
-- ==============================================================================

-- 1. Create table for active player rendezvous beacons
CREATE TABLE IF NOT EXISTS public.rendezvous_beacons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survivor_id UUID REFERENCES public.survivors(id) ON DELETE CASCADE,
  creator_name TEXT NOT NULL,
  creator_code TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  message TEXT DEFAULT 'Survivor Rendezvous Point',
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ DEFAULT (now() + interval '24 hours')
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.rendezvous_beacons ENABLE ROW LEVEL SECURITY;

-- 3. Policy: Anyone can view active beacons
CREATE POLICY "Allow public read of active beacons"
  ON public.rendezvous_beacons FOR SELECT
  USING (expires_at > now());

-- 4. Policy: Authenticated survivors can deploy beacons
CREATE POLICY "Allow authenticated survivors to insert beacons"
  ON public.rendezvous_beacons FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- 5. Policy: Creators can delete their own beacons
CREATE POLICY "Allow creator to delete their beacon"
  ON public.rendezvous_beacons FOR DELETE
  USING (auth.uid() = (SELECT user_id FROM public.survivors WHERE id = survivor_id));

-- 6. Enable Realtime broadcasting on rendezvous_beacons
ALTER PUBLICATION supabase_realtime ADD TABLE public.rendezvous_beacons;
