# 🚀 Supabase 설정 상세 가이드

Class-Sync 프로젝트를 완전히 작동시키기 위한 Supabase 설정 가이드입니다.

---

## 📋 목차

1. [Supabase 프로젝트 생성](#1-supabase-프로젝트-생성)
2. [데이터베이스 스키마 생성](#2-데이터베이스-스키마-생성)
3. [Realtime 설정 확인](#3-realtime-설정-확인)
4. [API 키 확인 및 복사](#4-api-키-확인-및-복사)
5. [환경 변수 설정](#5-환경-변수-설정)
6. [서버 재시작 및 확인](#6-서버-재시작-및-확인)
7. [문제 해결](#7-문제-해결)

---

## 1. Supabase 프로젝트 생성

### 1-1. Supabase 계정 생성

1. **브라우저에서 [https://supabase.com](https://supabase.com) 접속**
2. 우측 상단 **"Start your project"** 또는 **"Sign In"** 클릭
3. GitHub 계정으로 로그인 (권장) 또는 이메일로 가입

### 1-2. 새 프로젝트 생성

1. 대시보드에서 **"New Project"** 버튼 클릭
2. 다음 정보 입력:

   **Organization (조직)**
   - 처음 사용하는 경우: "Create a new organization" 선택
   - 조직 이름 입력 (예: "My Projects")
   - 클릭하여 생성

   **Project Details (프로젝트 상세)**
   - **Name**: `class-sync` (또는 원하는 이름)
   - **Database Password**: 
     - 강력한 비밀번호 입력 (최소 12자, 대소문자, 숫자, 특수문자 포함)
     - ⚠️ **중요**: 이 비밀번호는 나중에 복구할 수 없으므로 안전한 곳에 저장하세요!
     - 예: `MyClassSync2024!@#`
   
   **Region (리전)**
   - **Northeast Asia (Seoul)** 선택 (한국 사용자 권장)
   - 또는 가장 가까운 리전 선택

   **Pricing Plan**
   - **Free** 플랜 선택 (개인 프로젝트용으로 충분)

3. **"Create new project"** 버튼 클릭
4. ⏳ **2-3분 대기** (프로젝트 생성 중...)
   - "Setting up your project..." 메시지 표시
   - 완료되면 자동으로 프로젝트 대시보드로 이동

---

## 2. 데이터베이스 스키마 생성

### 2-1. SQL Editor 열기

1. Supabase 대시보드 좌측 메뉴에서 **"SQL Editor"** 클릭 (⚡ 아이콘)
2. 상단 **"New query"** 버튼 클릭
3. 빈 SQL 편집기가 열립니다

### 2-2. 스키마 SQL 복사

1. 프로젝트 폴더에서 **`supabase/schema-auto.sql`** 파일 열기
2. 파일 전체 내용 복사 (`Cmd+A` → `Cmd+C` 또는 `Ctrl+A` → `Ctrl+C`)

### 2-3. SQL 실행

1. Supabase SQL Editor에 복사한 내용 붙여넣기 (`Cmd+V` 또는 `Ctrl+V`)
2. 우측 하단 **"Run"** 버튼 클릭 (또는 `Ctrl+Enter`)
3. ✅ 성공 메시지 확인:
   ```
   Success. No rows returned
   ```
   또는
   ```
   Success. X rows affected
   ```

### 2-4. 테이블 생성 확인

1. 좌측 메뉴에서 **"Table Editor"** 클릭
2. 다음 3개 테이블이 생성되었는지 확인:
   - ✅ `rooms` - 강의실 정보
   - ✅ `participants` - 참여자 정보
   - ✅ `stickies` - 질문 보드 정보

---

## 3. Realtime 설정 확인

### 3-1. Replication 메뉴 열기

1. 좌측 메뉴에서 **"Database"** 클릭
2. 하위 메뉴에서 **"Replication"** 클릭

### 3-2. Realtime 활성화

다음 3개 테이블의 토글 버튼이 **ON (파란색)**인지 확인:

- ✅ `rooms` - 실시간 방 정보 업데이트
- ✅ `participants` - 실시간 참여자 상태 업데이트
- ✅ `stickies` - 실시간 질문 보드 업데이트

**만약 OFF (회색)라면:**
- 각 테이블 옆의 토글 버튼을 클릭하여 ON으로 변경

### 3-3. 확인 완료

모든 테이블이 활성화되면 Realtime 설정이 완료됩니다.

---

## 4. API 키 확인 및 복사

### 4-1. Project Settings 열기

1. 좌측 하단의 **⚙️ 아이콘 (Project Settings)** 클릭
2. 좌측 메뉴에서 **"API"** 클릭

### 4-2. Project URL 복사

**Project URL** 섹션에서:
- `https://xxxxxxxxxxxxx.supabase.co` 형식의 URL 확인
- **복사 버튼** 클릭하여 클립보드에 복사
- 또는 URL 전체를 드래그하여 선택 후 복사 (`Cmd+C` 또는 `Ctrl+C`)

**예시:**
```
https://abcdefghijklmnop.supabase.co
```

### 4-3. anon public Key 복사

**Project API keys** 섹션에서:
- **`anon` `public`** 키 찾기 (⚠️ `service_role` 키가 아님!)
- `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` 형식의 긴 문자열
- **복사 버튼** 클릭하여 클립보드에 복사

**예시:**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTY0NTE5MjgwMCwiZXhwIjoxOTYwNzY4ODAwf0.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 4-4. 값 저장

복사한 두 값을 메모장이나 텍스트 파일에 임시로 저장해두세요:
```
URL: https://abcdefghijklmnop.supabase.co
Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 5. 환경 변수 설정

### 5-1. .env.local 파일 찾기

프로젝트 루트 디렉토리에서 `.env.local` 파일을 찾습니다:
```
/Users/john/Live--Class-HUD/.env.local
```

**파일이 보이지 않는다면:**
- VS Code나 다른 에디터에서 "Show Hidden Files" 옵션 활성화
- 또는 터미널에서 `ls -la` 명령어로 확인

### 5-2. .env.local 파일 편집

1. `.env.local` 파일을 텍스트 에디터로 열기
2. 현재 내용 확인 (더미 값이 설정되어 있을 수 있음):

```env
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

3. **실제 Supabase 값으로 교체:**

```env
NEXT_PUBLIC_SUPABASE_URL=https://여기에-실제-URL-붙여넣기.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=여기에-실제-anon-key-붙여넣기
```

**예시:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTY0NTE5MjgwMCwiZXhwIjoxOTYwNzY4ODAwf0.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 5-3. 주의사항

- ✅ **공백 없이** 정확히 입력
- ✅ **따옴표 없이** 입력 (따옴표를 붙이면 안 됩니다!)
- ✅ URL은 `https://`로 시작하고 `.supabase.co`로 끝나야 함
- ✅ Key는 `eyJ`로 시작하는 긴 문자열
- ✅ 파일 저장 (`Cmd+S` 또는 `Ctrl+S`)

### 5-4. 파일 저장 확인

저장 후 파일 내용 확인:
```bash
cat .env.local
```

출력 예시:
```
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 6. 서버 재시작 및 확인

### 6-1. 현재 서버 종료

터미널에서 실행 중인 개발 서버를 종료합니다:

**방법 1: 터미널에서 직접**
- 서버가 실행 중인 터미널 창에서 `Ctrl+C` 누르기

**방법 2: 프로세스 종료**
```bash
pkill -f "next dev"
```

### 6-2. 서버 재시작

프로젝트 루트 디렉토리에서:

```bash
npm run dev
```

### 6-3. 서버 시작 확인

터미널에 다음 메시지가 표시되면 성공:

```
▲ Next.js 14.2.33
- Local:        http://localhost:3000
- Environments: .env.local

✓ Ready in XXXXms
```

### 6-4. 브라우저에서 확인

1. 브라우저에서 **http://localhost:3000** 접속
2. **노란색 경고 카드가 사라졌는지** 확인
3. **닉네임 입력 후 "방 만들기" 버튼 클릭**
4. ✅ **방이 생성되고 강의실로 이동**되면 성공!

---

## 7. 문제 해결

### 문제 1: "네트워크 연결에 실패했습니다"

**원인:**
- `.env.local` 파일에 더미 값이 남아있음
- Supabase URL이 잘못됨

**해결:**
1. `.env.local` 파일 확인
2. 실제 Supabase URL과 Key가 정확히 입력되었는지 확인
3. 공백이나 따옴표가 없는지 확인
4. 서버 재시작

### 문제 2: "데이터베이스 테이블이 존재하지 않습니다"

**원인:**
- SQL 스키마가 실행되지 않음

**해결:**
1. Supabase 대시보드 > SQL Editor로 이동
2. `supabase/schema-auto.sql` 파일 내용 다시 실행
3. 성공 메시지 확인
4. Table Editor에서 테이블 생성 확인

### 문제 3: "인증에 실패했습니다"

**원인:**
- 잘못된 API Key 사용
- `service_role` 키를 사용함 (❌ 잘못됨)
- `anon` 키를 사용해야 함 (✅ 올바름)

**해결:**
1. Supabase > Project Settings > API로 이동
2. **`anon` `public`** 키를 다시 복사
3. `.env.local` 파일에 정확히 입력
4. 서버 재시작

### 문제 4: 실시간 업데이트가 작동하지 않음

**원인:**
- Realtime이 활성화되지 않음

**해결:**
1. Supabase > Database > Replication으로 이동
2. `rooms`, `participants`, `stickies` 테이블의 토글이 모두 ON인지 확인
3. OFF라면 클릭하여 활성화

### 문제 5: 환경 변수가 로드되지 않음

**원인:**
- 서버를 재시작하지 않음
- `.env.local` 파일 위치가 잘못됨

**해결:**
1. 서버 완전히 종료 (`Ctrl+C`)
2. 프로젝트 루트 디렉토리에서 `.env.local` 파일 위치 확인
3. 서버 재시작 (`npm run dev`)

### 문제 6: 타입 에러 발생

**원인:**
- TypeScript 타입 정의 문제

**해결:**
- 실제 Supabase가 설정되면 자동으로 해결됩니다
- 타입 에러는 무시하고 진행해도 됩니다 (실행 시 정상 작동)

---

## ✅ 완료 체크리스트

설정이 완료되었는지 확인하세요:

- [ ] Supabase 프로젝트 생성 완료
- [ ] SQL 스키마 실행 완료 (3개 테이블 생성 확인)
- [ ] Realtime 활성화 완료 (3개 테이블 모두 ON)
- [ ] API URL과 Key 복사 완료
- [ ] `.env.local` 파일에 실제 값 입력 완료
- [ ] 서버 재시작 완료
- [ ] 브라우저에서 노란색 경고 카드가 사라짐
- [ ] 방 생성 테스트 성공
- [ ] 방 입장 테스트 성공

---

## 🎉 완료!

모든 체크리스트를 완료했다면 Class-Sync가 정상적으로 작동합니다!

### 다음 단계

1. **방 만들기**: 닉네임 입력 후 "강의실 만들기" 클릭
2. **방 코드 공유**: 생성된 방 코드를 학생들에게 공유
3. **실시간 기능 테스트**: 
   - 신호등 버튼 클릭 (이해도 표현)
   - 질문 작성 (익명 질문 보드)
   - 집중 확인 (강사만 가능)

---

## 📚 추가 리소스

- [Supabase 공식 문서](https://supabase.com/docs)
- [Next.js 환경 변수 가이드](https://nextjs.org/docs/basic-features/environment-variables)
- 프로젝트 `SETUP.md` 파일 참고

---

**문제가 계속되면:**
1. 브라우저 콘솔 확인 (F12 > Console)
2. 터미널 에러 메시지 확인
3. Supabase 대시보드에서 로그 확인 (Project Settings > Logs)

