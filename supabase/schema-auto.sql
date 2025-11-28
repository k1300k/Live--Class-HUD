-- Class-Sync Database Schema (완전 자동화 - 에러 무시)
-- PostgreSQL의 DO 블록을 사용하여 에러를 무시합니다

-- 1. 테이블 생성
CREATE TABLE IF NOT EXISTS rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  host_id TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  event_trigger TEXT
);

CREATE TABLE IF NOT EXISTS participants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL,
  status TEXT DEFAULT 'green' CHECK (status IN ('green', 'yellow', 'red')),
  last_heartbeat TIMESTAMPTZ DEFAULT NOW(),
  focus_score INT DEFAULT 100
);

CREATE TABLE IF NOT EXISTS stickies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  category TEXT DEFAULT 'question' CHECK (category IN ('question', 'chat', 'feedback')),
  x_position INT DEFAULT 0,
  y_position INT DEFAULT 0,
  likes INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_participants_room_id ON participants(room_id);
CREATE INDEX IF NOT EXISTS idx_stickies_room_id ON stickies(room_id);
CREATE INDEX IF NOT EXISTS idx_rooms_room_code ON rooms(room_code);

-- 3. Realtime 활성화 (에러 무시)
DO $$
BEGIN
  -- rooms 테이블 추가 시도
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE rooms;
  EXCEPTION WHEN others THEN
    RAISE NOTICE 'rooms already in publication or error occurred';
  END;
  
  -- participants 테이블 추가 시도
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE participants;
  EXCEPTION WHEN others THEN
    RAISE NOTICE 'participants already in publication or error occurred';
  END;
  
  -- stickies 테이블 추가 시도
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE stickies;
  EXCEPTION WHEN others THEN
    RAISE NOTICE 'stickies already in publication or error occurred';
  END;
END $$;

-- 4. RLS 정책 설정
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE stickies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all access to rooms" ON rooms;
DROP POLICY IF EXISTS "Allow all access to participants" ON participants;
DROP POLICY IF EXISTS "Allow all access to stickies" ON stickies;

CREATE POLICY "Allow all access to rooms" ON rooms FOR ALL USING (true);
CREATE POLICY "Allow all access to participants" ON participants FOR ALL USING (true);
CREATE POLICY "Allow all access to stickies" ON stickies FOR ALL USING (true);

-- ✅ 완료! 이 스크립트는 에러 없이 여러 번 실행할 수 있습니다.

