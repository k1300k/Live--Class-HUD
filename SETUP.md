# Class-Sync 설정 가이드

## Supabase 프로젝트 설정

### 1단계: Supabase 프로젝트 생성

1. [Supabase](https://supabase.com)에 로그인
2. "New Project" 클릭
3. 프로젝트 이름, 데이터베이스 비밀번호, 리전 설정
4. "Create new project" 클릭

### 2단계: 데이터베이스 스키마 생성

1. 좌측 메뉴에서 "SQL Editor" 클릭
2. "New query" 클릭
3. **`supabase/schema-auto.sql`** 파일의 내용을 복사하여 붙여넣기
   - ⚠️ `schema.sql`이 아닌 `schema-auto.sql`을 사용하세요 (에러 방지)
4. "Run" 버튼 클릭하여 실행
5. 성공 메시지 확인

### 3단계: Realtime 설정 확인

1. 좌측 메뉴에서 "Database" > "Replication" 클릭
2. `rooms`, `participants`, `stickies` 테이블이 활성화되어 있는지 확인
3. 비활성화되어 있다면 각 테이블 옆 토글 버튼 클릭

### 4단계: API 키 확인

1. 좌측 메뉴에서 "Project Settings" (⚙️ 아이콘) 클릭
2. "API" 섹션 선택
3. 다음 정보 복사:
   - `Project URL` (NEXT_PUBLIC_SUPABASE_URL에 사용)
   - `anon public` 키 (NEXT_PUBLIC_SUPABASE_ANON_KEY에 사용)

### 5단계: 환경 변수 설정

프로젝트 루트에 `.env.local` 파일 생성:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

## 로컬 개발 환경 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

브라우저에서 http://localhost:3000을 열어주세요.

## 테스트

```bash
# 테스트 실행
npm test

# 테스트 watch 모드
npm run test:watch
```

## 프로덕션 배포

### Vercel 배포 (권장)

1. GitHub에 코드 푸시
2. [Vercel](https://vercel.com)에 로그인
3. "New Project" > GitHub 저장소 선택
4. Environment Variables에 `.env.local`의 내용 추가:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. "Deploy" 클릭

## 문제 해결

### 실시간 업데이트가 작동하지 않는 경우

1. Supabase 대시보드 > Database > Replication에서 테이블 활성화 확인
2. SQL Editor에서 다음 쿼리 실행:
   ```sql
   ALTER PUBLICATION supabase_realtime ADD TABLE rooms;
   ALTER PUBLICATION supabase_realtime ADD TABLE participants;
   ALTER PUBLICATION supabase_realtime ADD TABLE stickies;
   ```

### 데이터베이스 연결 오류

1. `.env.local` 파일의 환경 변수가 정확한지 확인
2. Supabase 프로젝트가 활성화되어 있는지 확인
3. API 키가 올바른지 확인 (anon key 사용)

### 빌드 에러

1. Node.js 버전 확인 (18.0.0 이상 필요)
2. 의존성 재설치:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

