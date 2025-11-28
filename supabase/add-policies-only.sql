-- RLS 정책만 추가 (테이블은 이미 존재한다고 가정)

-- RLS 활성화
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE stickies ENABLE ROW LEVEL SECURITY;

-- 기존 정책이 있다면 삭제 후 재생성
DROP POLICY IF EXISTS "Allow all access to rooms" ON rooms;
DROP POLICY IF EXISTS "Allow all access to participants" ON participants;
DROP POLICY IF EXISTS "Allow all access to stickies" ON stickies;

-- 새 정책 생성
CREATE POLICY "Allow all access to rooms" ON rooms FOR ALL USING (true);
CREATE POLICY "Allow all access to participants" ON participants FOR ALL USING (true);
CREATE POLICY "Allow all access to stickies" ON stickies FOR ALL USING (true);

