# Class-Sync 🎓

실시간 온라인 강의 인터랙션 플랫폼입니다. Zoom 강의 중 수강생의 이해도를 실시간으로 시각화하고, 익명 피드백을 통해 상호작용을 극대화합니다.

## 주요 기능

### 🚦 실시간 신호등
- 학생들이 이해도를 색깔(초록/노랑/빨강)로 실시간 표현
- 강사는 파이 차트로 전체 이해도 현황 확인

### ⚡ 집중력 체크
- 강사가 집중도를 확인하는 미니 게임 시작
- 5초 안에 버튼 클릭으로 응답
- 성공/실패에 따라 집중 점수 업데이트

### 💭 익명 질문 보드
- 익명으로 자유롭게 질문 작성
- 실시간으로 모든 참여자에게 공유
- 좋아요 기능으로 중요한 질문 강조

## 기술 스택

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **UI Components**: Shadcn UI
- **Backend & Database**: Supabase (PostgreSQL + Realtime)
- **State Management**: Zustand
- **Animation**: Framer Motion
- **Icons**: Lucide React

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. Supabase 설정

1. [Supabase](https://supabase.com)에서 새 프로젝트 생성
2. SQL Editor에서 `supabase/schema.sql` 파일의 내용을 실행
3. Project Settings > API에서 다음 값 확인:
   - `Project URL`
   - `anon/public key`

### 3. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 내용을 입력:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어주세요.

## 프로젝트 구조

```
/app
  /page.tsx                 # 랜딩 페이지 (방 생성/입장)
  /[roomCode]              # 강의실
    /page.tsx              # 강의실 메인
    /_components/
      /TrafficLight.tsx    # 신호등 컴포넌트
      /FocusModal.tsx      # 집중 확인 모달
      /StickyBoard.tsx     # 질문 보드
      /StatsChart.tsx      # 통계 차트 (강사용)
/components/ui/            # Shadcn UI 컴포넌트
/lib
  /supabase.ts            # Supabase 클라이언트
  /store.ts               # Zustand 스토어
  /client-utils.ts        # 클라이언트 유틸리티
  /hooks/
    /useRealtime.ts       # 실시간 구독 훅
    /useHeartbeat.ts      # Heartbeat 훅
/types
  /database.ts            # 데이터베이스 타입
```

## 사용 방법

### 강사

1. 메인 페이지에서 닉네임 입력
2. "강의실 만들기" 클릭
3. 생성된 방 코드를 학생들에게 공유
4. 우측 상단 "집중 확인" 버튼으로 집중도 체크
5. 실시간 이해도 통계 확인

### 학생

1. 메인 페이지에서 닉네임 입력
2. 강사로부터 받은 방 코드 입력
3. "입장하기" 클릭
4. 우측 하단 신호등으로 이해도 표현
5. 익명으로 질문 작성 및 좋아요

## 테스트

```bash
npm test
```

## 라이선스

MIT License

## 기여

이슈 및 풀 리퀘스트를 환영합니다!

