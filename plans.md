# 🚀 Sensor Game Hub React 변환 프로젝트 상세 구현 계획

## 📋 프로젝트 개요

### 🎯 변환 목표
**기존 Node.js Express + Socket.IO 기반 Sensor Game Hub v6.0을 React 18+ 기반 모던 웹 애플리케이션으로 완전 변환**

- **100% 기능 보존**: 모든 센서 게임(12+), AI 시스템, 세션 관리 시스템 유지
- **기술 스택 모던화**: React 18, TypeScript 5+, Vite 5+, Tailwind CSS 3+
- **사용자 경험 향상**: 반응형 디자인, PWA 지원, 성능 최적화
- **개발자 경험 개선**: 컴포넌트 기반 아키텍처, 타입 안정성

### 📚 참고 문서
- `docs/01_TECHNICAL_DOCUMENTATION.md` - 현재 시스템 기술 세부사항
- `docs/02_GAME_IMPLEMENTATION_GUIDE.md` - 게임 구현 패턴 및 센서 처리
- `docs/03_CLAUDE_CODE_PROMPT.md` - React 변환 요구사항
- `docs/README.md` - 종합 가이드 및 성공 기준

---

## 🗓️ 5단계 구현 로드맵 (체크박스 todos)

### Phase 1: 프로젝트 기반 구조 구축 (1일차) 🟡
- [x] **docs 문서 분석 완료** - 기술 문서, 게임 가이드, React 요구사항 파악
- [x] **상세 계획 수립** - plans.md 업데이트
- [ ] **React + TypeScript + Vite 프로젝트 초기화**
  - [ ] `npm create vite@latest . -- --template react-ts` 실행
  - [ ] 기본 프로젝트 구조 정리
  - [ ] package.json 의존성 정의
- [ ] **핵심 라이브러리 설치 및 설정**
  - [ ] Tailwind CSS 설치 및 설정
  - [ ] UI 라이브러리 (Headless UI, Radix UI) 설치
  - [ ] 상태 관리 (Zustand, React Query) 설치
  - [ ] Socket.IO 클라이언트 설치
  - [ ] 기타 유틸리티 라이브러리
- [ ] **기본 프로젝트 구조 생성**
  - [ ] src/ 디렉토리 구조 생성
  - [ ] TypeScript 타입 정의 기본 구조
  - [ ] Tailwind CSS 설정 및 커스텀 색상 팔레트
- [ ] **라우팅 시스템 기본 구성**
  - [ ] React Router 설정
  - [ ] 기본 페이지 라우트 정의
- [ ] **환경 변수 설정**
  - [ ] .env 파일 생성
  - [ ] Supabase 연결 정보 추가 (`fhbkqlehdfmrxlofuyos`)
  - [ ] 개발/프로덕션 환경 구분

### Phase 2: 핵심 시스템 구현 (2일차)
- [ ] **Socket.IO 연동 시스템 (useSocket 훅)**
  - [ ] Socket.IO 클라이언트 연결 관리
  - [ ] 연결 상태 추적 및 오류 처리
  - [ ] 자동 재연결 로직 구현 (최대 5회)
  - [ ] 이벤트 리스너 관리 시스템
  - [ ] CustomEvent 패턴 호환성 보장 (event.detail || event)
- [ ] **세션 관리 시스템 (useSession 훅)**
  - [ ] 4자리 세션 코드 생성 시스템
  - [ ] 게임별 독립 세션 (solo/dual/multi) 구현
  - [ ] 세션 생성/연결/종료 로직
  - [ ] 30분 타임아웃 및 자동 정리
  - [ ] IP당 세션 수 제한 (10개) 처리
- [ ] **센서 데이터 처리 시스템 (useSensor 훅)**
  - [ ] iOS 13+ 센서 권한 요청 로직 완전 재현
  - [ ] DeviceMotionEvent, DeviceOrientationEvent 처리
  - [ ] 센서 데이터 수집 및 스로틀링 (50ms 간격)
  - [ ] orientation/acceleration/rotationRate 데이터 처리
  - [ ] 센서 시뮬레이터 (개발/테스트용)
- [ ] **상태 관리 시스템 (Zustand 스토어)**
  - [ ] gameStore: 게임 상태, 플레이어 정보, 통계
  - [ ] sessionStore: 세션 정보, 연결 상태
  - [ ] uiStore: UI 상태, 모달, 로딩 상태
  - [ ] 스토어간 연동 및 데이터 동기화

### Phase 3: 게임 시스템 개발 (3일차)
- [ ] **메인 페이지 및 게임 허브**
  - [ ] 홈페이지 (게임 목록, 소개)
  - [ ] 게임 허브 페이지 (카테고리별 게임 선택)
  - [ ] 게임 카드 컴포넌트 (메타데이터 표시)
  - [ ] 검색 및 필터링 기능
- [ ] **센서 클라이언트 페이지**
  - [ ] 세션 코드 입력 인터페이스
  - [ ] QR 코드 스캔 기능
  - [ ] 센서 권한 요청 UI
  - [ ] 실시간 센서 데이터 시각화
  - [ ] 연결 상태 표시 및 오류 처리
- [ ] **게임 캔버스 시스템**
  - [ ] HTML5 Canvas 기반 렌더링 시스템
  - [ ] 게임 루프 구현 (60fps)
  - [ ] 게임 객체 관리 시스템
  - [ ] 충돌 감지 및 물리 엔진 연동
- [ ] **게임별 컴포넌트 구현**
  - [ ] Solo Game 컴포넌트 (1명 플레이)
  - [ ] Multi Game 컴포넌트 (3-8명 플레이)
  - [ ] Dual Game 컴포넌트 (2명 협력)
  - [ ] 게임별 특화 로직 및 UI
- [ ] **UI/UX 컴포넌트**
  - [ ] 점수 패널 (실시간 업데이트)
  - [ ] 게임 상태 표시 (대기/준비/플레이/완료)
  - [ ] 세션 모달 (QR 코드, 연결 정보)
  - [ ] 게임오버 모달 (결과, 재시작)
  - [ ] 설정 패널 (감도 조절, 옵션)

### Phase 4: AI 시스템 연동 (4일차)
- [ ] **Supabase 연동 시스템**
  - [ ] 프로젝트 연결 (`fhbkqlehdfmrxlofuyos`)
  - [ ] PostgreSQL + pgvector 연동
  - [ ] 4개 테이블 연동 (game_knowledge, game_generation_history, user_feedback, ai_assistant_sessions)
  - [ ] 벡터 검색 API 구현
- [ ] **AI 어시스턴트 페이지**
  - [ ] 채팅 인터페이스 구현
  - [ ] RAG 기반 응답 시스템 연동
  - [ ] 대화 이력 관리 (Supabase 연동)
  - [ ] Claude API 연동 및 오류 처리
  - [ ] 실시간 타이핑 효과
- [ ] **AI 게임 생성기**
  - [ ] 게임 생성 요청 인터페이스
  - [ ] 생성된 게임 미리보기
  - [ ] 게임 코드 다운로드 기능
  - [ ] 생성 이력 관리
  - [ ] 사용자 피드백 시스템
- [ ] **대화형 게임 생성**
  - [ ] 단계별 게임 생성 마법사
  - [ ] 실시간 미리보기
  - [ ] 센서 타입 선택 및 설정
  - [ ] 게임 테스트 환경

### Phase 5: 최적화 및 완성 (5일차)
- [ ] **성능 최적화**
  - [ ] 코드 스플리팅 (게임별 lazy loading)
  - [ ] React.memo, useMemo, useCallback 최적화
  - [ ] 번들 크기 분석 및 최적화
  - [ ] 센서 데이터 처리 최적화
- [ ] **PWA 지원**
  - [ ] 서비스 워커 설정
  - [ ] 웹 앱 매니페스트 작성
  - [ ] 오프라인 지원 (게임 캐싱)
  - [ ] 홈 화면 설치 기능
- [ ] **모바일 최적화**
  - [ ] 터치 제스처 지원
  - [ ] 화면 방향 대응
  - [ ] 햅틱 피드백 (진동 API)
  - [ ] 모바일 UI/UX 최적화
- [ ] **테스트 및 검증**
  - [ ] 단위 테스트 작성 (Jest + Testing Library)
  - [ ] 통합 테스트 (Socket.IO 연동)
  - [ ] E2E 테스트 (게임 플로우)
  - [ ] 크로스 브라우저 테스트
  - [ ] 모바일 디바이스 테스트
- [ ] **배포 및 문서화**
  - [ ] 프로덕션 빌드 설정
  - [ ] 배포 스크립트 작성
  - [ ] 사용자 가이드 작성
  - [ ] 개발자 문서 업데이트

---

## 🔧 기술 스택 세부 사항

### Frontend 핵심 라이브러리
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "typescript": "^5.0.0",
    "@vitejs/plugin-react": "^4.0.0",
    "tailwindcss": "^3.3.0",
    "@headlessui/react": "^1.7.0",
    "@radix-ui/react-*": "latest",
    "zustand": "^4.4.0",
    "@tanstack/react-query": "^4.29.0",
    "react-router-dom": "^6.14.0",
    "socket.io-client": "^4.7.0",
    "framer-motion": "^10.12.0",
    "lucide-react": "^0.263.0",
    "@supabase/supabase-js": "^2.48.0"
  }
}
```

### 프로젝트 구조
```
src/
├── components/          # 재사용 가능한 컴포넌트
│   ├── ui/             # 기본 UI 컴포넌트 (Button, Input, Modal 등)
│   ├── game/           # 게임 관련 컴포넌트 (Canvas, ScorePanel 등)
│   ├── sensor/         # 센서 관련 컴포넌트 (SensorDisplay, PermissionRequest 등)
│   └── layout/         # 레이아웃 컴포넌트 (Header, Navigation 등)
├── pages/              # 페이지 컴포넌트
│   ├── Home.tsx        # 홈페이지
│   ├── GameHub.tsx     # 게임 허브
│   ├── GamePage.tsx    # 개별 게임 페이지
│   ├── SensorClient.tsx # 센서 클라이언트
│   ├── AIAssistant.tsx # AI 어시스턴트
│   └── GameGenerator.tsx # AI 게임 생성기
├── hooks/              # 커스텀 훅
│   ├── useSocket.ts    # Socket.IO 연동
│   ├── useSession.ts   # 세션 관리
│   ├── useSensor.ts    # 센서 데이터 처리
│   └── useGame.ts      # 게임 상태 관리
├── stores/             # Zustand 상태 관리
│   ├── gameStore.ts    # 게임 상태
│   ├── sessionStore.ts # 세션 상태
│   └── uiStore.ts      # UI 상태
├── lib/                # 유틸리티 라이브러리
│   ├── socket.ts       # Socket.IO 설정
│   ├── sensor.ts       # 센서 유틸리티
│   ├── game.ts         # 게임 로직 유틸리티
│   └── api.ts          # API 호출
├── types/              # TypeScript 타입 정의
│   ├── game.ts         # 게임 관련 타입
│   ├── sensor.ts       # 센서 데이터 타입
│   └── api.ts          # API 응답 타입
├── games/              # 게임별 특화 컴포넌트
│   ├── SoloGame/       # Solo 게임
│   ├── MultiGame/      # Multi 게임
│   └── DualGame/       # Dual 게임
└── styles/             # 스타일 파일
    ├── globals.css     # 전역 스타일
    └── components.css  # 컴포넌트 스타일
```

---

## 🚨 중요 호환성 보장 요구사항

### 1. CustomEvent 패턴 유지 (필수!)
```typescript
// 기존 패턴을 React에서도 동일하게 유지
sdk.on('sensor-data', (event) => {
    const data = event.detail || event;  // 이 패턴 반드시 유지!
    processSensorData(data);
});
```

### 2. iOS 센서 권한 처리 완전 재현
```typescript
// iOS 13+ 권한 요청 로직을 정확히 재현
if (typeof DeviceMotionEvent.requestPermission === 'function') {
    const permission = await DeviceMotionEvent.requestPermission();
    if (permission !== 'granted') {
        throw new Error('센서 권한이 거부되었습니다.');
    }
}
```

### 3. 센서 데이터 처리 정확성
- **50ms 간격** 센서 데이터 전송 주기 유지
- **orientation/acceleration/rotationRate** 모든 센서 타입 지원
- **데이터 형식** 기존과 100% 동일하게 유지

### 4. 세션 관리 시스템 완전 호환
- **4자리 숫자 코드** 생성 알고리즘 동일
- **게임별 독립 세션** (solo/dual/multi) 구조 보존
- **30분 타임아웃** 및 **5분 간격 정리** 로직 유지
- **IP당 10개 세션** 제한 정책 적용

### 5. WebSocket 이벤트 100% 호환
```typescript
// 기존 서버의 모든 이벤트를 동일하게 지원
const socketEvents = [
    'session-created', 'sensor-connected', 'sensor-disconnected',
    'game-ready', 'game-started', 'sensor-data', 'sensor-update',
    'sensor-error', 'host-disconnected'
];
```

---

## 📊 성공 기준 및 검증 방법

### 기능적 요구사항 ✅
- [ ] **모든 기존 게임 동일 작동**: 12+ 게임의 플레이 경험 100% 재현
- [ ] **센서 데이터 정확도**: 기존 대비 오차 0% (orientation, acceleration, rotationRate)
- [ ] **AI 시스템 완전 동작**: RAG 기반 어시스턴트, 게임 생성기 모든 기능
- [ ] **세션 관리 완벽 호환**: 4자리 코드, 타임아웃, 정리 시스템

### 성능 요구사항 ⚡
- [ ] **초기 로딩 시간**: 3초 이내 (메인 페이지)
- [ ] **센서 데이터 지연**: 50ms ± 10ms 이내
- [ ] **메모리 사용량**: 기존 대비 30% 이내
- [ ] **번들 크기**: 전체 2MB 이내 (gzip)

### 호환성 요구사항 🌐
- [ ] **크로스 브라우저**: Chrome, Safari, Firefox, Edge 최신 3버전
- [ ] **모바일 지원**: iOS Safari, Android Chrome 완벽 지원
- [ ] **PWA 기능**: 설치 가능, 오프라인 지원
- [ ] **반응형 디자인**: 320px ~ 2560px 모든 해상도

---

## 📝 작업 일관성 유지 규칙

### 작업 전 체크리스트
1. [ ] 현재 plans.md의 체크박스 상태 확인
2. [ ] 관련 docs/ 문서 재검토
3. [ ] 작업할 Phase와 항목 명확히 식별
4. [ ] Supabase MCP 연결 (`fhbkqlehdfmrxlofuyos`) 확인

### 작업 중 체크리스트
1. [ ] 작업 시작 시 해당 항목 옆에 🟡 (진행중) 표시 추가
2. [ ] 호환성 요구사항 지속적 검증
3. [ ] 단위별 테스트 및 검증
4. [ ] 블로커나 이슈 발견 시 별도 항목으로 추가

### 작업 후 체크리스트
1. [ ] 완료된 항목에 체크박스 체크 (☑️)
2. [ ] plans.md 파일 업데이트
3. [ ] 다음 Phase 작업 우선순위 재검토
4. [ ] 새로 발견된 작업이 있으면 해당 Phase에 추가

---

## 🎯 현재 우선작업 (Top 3)

### 🔥 즉시 시작할 작업
1. **React + TypeScript + Vite 프로젝트 초기화** (Phase 1)
   - 기본 프로젝트 구조 설정
   - 핵심 의존성 설치
   - 환경 변수 및 TypeScript 설정

2. **핵심 라이브러리 설치 및 설정** (Phase 1)
   - Tailwind CSS + UI 라이브러리
   - Socket.IO 클라이언트
   - 상태 관리 라이브러리

3. **프로젝트 구조 생성 및 기본 설정** (Phase 1)
   - src/ 디렉토리 구조 생성
   - TypeScript 타입 정의 기본 틀
   - 라우팅 시스템 기본 구성

---

*이 계획서는 docs/ 디렉토리의 모든 기술 문서를 기반으로 작성되었으며, 기존 Sensor Game Hub v6.0의 모든 기능을 100% 보존하면서 React 18+ 기반의 모던 웹 애플리케이션으로 변환하는 것을 목표로 합니다.*