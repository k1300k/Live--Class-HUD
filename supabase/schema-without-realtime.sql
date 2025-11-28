-- Class-Sync Database Schema (Realtime 명령어 제외)
-- ✅ 이미 Realtime이 활성화되어 있을 때 사용하세요

-- 1. 강의실 (Rooms) - IF NOT EXISTS로 안전하게 생성
CREATE TABLE IF NOT EXISTS rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  host_id TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  event_trigger TEXT
);

-- 2. 참여자 (Participants)
CREATE TABLE IF NOT EXISTS participants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL,
  status TEXT DEFAULT 'green' CHECK (status IN ('green', 'yellow', 'red')),
  last_heartbeat TIMESTAMPTZ DEFAULT NOW(),
  focus_score INT DEFAULT 100
);

-- 3. 피드백 보드 (Stickies)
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

-- 인덱스 생성 (이미 존재하면 무시됨)
CREATE INDEX IF NOT EXISTS idx_participants_room_id ON participants(room_id);
CREATE INDEX IF NOT EXISTS idx_stickies_room_id ON stickies(room_id);
CREATE INDEX IF NOT EXISTS idx_rooms_room_code ON rooms(room_code);

-- RLS (Row Level Security) 정책 설정
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE stickies ENABLE ROW LEVEL SECURITY;

-- 기존 정책 삭제 (있을 경우)
DROP POLICY IF EXISTS "Allow all access to rooms" ON rooms;
DROP POLICY IF EXISTS "Allow all access to participants" ON participants;
DROP POLICY IF EXISTS "Allow all access to stickies" ON stickies;

-- 모든 사용자에게 읽기/쓰기 권한 부여
CREATE POLICY "Allow all access to rooms" ON rooms FOR ALL USING (true);
CREATE POLICY "Allow all access to participants" ON participants FOR ALL USING (true);
CREATE POLICY "Allow all access to stickies" ON stickies FOR ALL USING (true);

-- ✅ 완료! 
-- 이제 Supabase UI에서 Database > Replication으로 가서
-- rooms, participants, stickies 테이블의 Realtime을 수동으로 활성화하세요.

