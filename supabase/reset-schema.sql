-- 기존 테이블을 모두 삭제하고 처음부터 다시 시작
-- ⚠️ 주의: 이 명령어는 모든 데이터를 삭제합니다!

-- 1. 기존 테이블 삭제
DROP TABLE IF EXISTS stickies CASCADE;
DROP TABLE IF EXISTS participants CASCADE;
DROP TABLE IF EXISTS rooms CASCADE;

-- 2. 테이블 생성
CREATE TABLE rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  host_id TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  event_trigger TEXT
);

CREATE TABLE participants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL,
  status TEXT DEFAULT 'green' CHECK (status IN ('green', 'yellow', 'red')),
  last_heartbeat TIMESTAMPTZ DEFAULT NOW(),
  focus_score INT DEFAULT 100
);

CREATE TABLE stickies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  category TEXT DEFAULT 'question' CHECK (category IN ('question', 'chat', 'feedback')),
  x_position INT DEFAULT 0,
  y_position INT DEFAULT 0,
  likes INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 인덱스 생성
CREATE INDEX idx_participants_room_id ON participants(room_id);
CREATE INDEX idx_stickies_room_id ON stickies(room_id);
CREATE INDEX idx_rooms_room_code ON rooms(room_code);

-- 4. RLS 정책 설정
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE stickies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access to rooms" ON rooms FOR ALL USING (true);
CREATE POLICY "Allow all access to participants" ON participants FOR ALL USING (true);
CREATE POLICY "Allow all access to stickies" ON stickies FOR ALL USING (true);

