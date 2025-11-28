-- Class-Sync Database Schema
-- Supabase SQL Editor에서 이 파일의 내용을 실행하세요

-- 1. 강의실 (Rooms)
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

-- 인덱스 생성 (성능 최적화)
CREATE INDEX IF NOT EXISTS idx_participants_room_id ON participants(room_id);
CREATE INDEX IF NOT EXISTS idx_stickies_room_id ON stickies(room_id);
CREATE INDEX IF NOT EXISTS idx_rooms_room_code ON rooms(room_code);

-- Realtime 활성화 (이미 추가되어 있으면 에러 무시)
-- 아래 명령어는 테이블이 이미 publication에 없을 때만 실행하세요
-- ALTER PUBLICATION supabase_realtime ADD TABLE rooms;
-- ALTER PUBLICATION supabase_realtime ADD TABLE participants;
-- ALTER PUBLICATION supabase_realtime ADD TABLE stickies;

-- RLS (Row Level Security) 정책 설정
-- 이 프로젝트는 익명 접근을 허용하므로 모든 작업을 허용합니다
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE stickies ENABLE ROW LEVEL SECURITY;

-- 모든 사용자에게 읽기/쓰기 권한 부여
CREATE POLICY "Allow all access to rooms" ON rooms FOR ALL USING (true);
CREATE POLICY "Allow all access to participants" ON participants FOR ALL USING (true);
CREATE POLICY "Allow all access to stickies" ON stickies FOR ALL USING (true);

