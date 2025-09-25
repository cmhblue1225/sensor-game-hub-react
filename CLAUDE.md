# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# 센서 게임 허브 React 프로젝트

## 프로젝트 개요
센서 데이터를 활용한 게임 허브 시스템을 React로 개발하는 졸업작품 프로젝트입니다.

## 개발 환경
- **플랫폼**: MacBook Pro M4 Pro (14core CPU, 20core GPU)
- **언어**: TypeScript/JavaScript, React
- **위치**: `/Users/dev/졸업작품/sensor-game-hub-react`
- **Supabase 프로젝트**: `fhbkqlehdfmrxlofuyos` (Supabase MCP 연결됨)
- **문서 인코딩**: 모든 .md 파일은 UTF-8 인코딩으로 작성 필수

## 프로젝트 초기 설정 가이드

### 1. React 프로젝트 생성 시 권장사항
```bash
# Vite를 사용한 React + TypeScript 프로젝트 생성
npm create vite@latest . -- --template react-ts

# 또는 Next.js 사용
npx create-next-app@latest . --typescript --tailwind --app
```

### 2. 센서 게임 허브 특화 라이브러리
```bash
# 센서 데이터 처리
npm install @types/web-bluetooth web-serial-api

# 게임 엔진/물리 엔진
npm install three @types/three @react-three/fiber @react-three/drei
npm install matter-js @types/matter-js

# 실시간 데이터 처리
npm install socket.io-client ws

# UI/UX 라이브러리
npm install @radix-ui/react-* lucide-react
npm install framer-motion

# 상태 관리
npm install zustand @tanstack/react-query

# 차트/시각화
npm install recharts d3 @types/d3
```

### 3. 센서 데이터 아키텍처 권장 구조
```
src/
├── components/
│   ├── sensors/          # 센서 관련 컴포넌트
│   ├── games/           # 게임 컴포넌트
│   ├── charts/          # 데이터 시각화
│   └── ui/              # 공통 UI 컴포넌트
├── hooks/
│   ├── useSensorData.ts # 센서 데이터 관리
│   ├── useGameEngine.ts # 게임 로직
│   └── useWebSocket.ts  # 실시간 통신
├── services/
│   ├── sensorApi.ts     # 센서 API 통신
│   ├── gameEngine.ts    # 게임 엔진 로직
│   └── dataProcessor.ts # 데이터 처리 로직
├── types/
│   ├── sensor.ts        # 센서 데이터 타입
│   ├── game.ts          # 게임 관련 타입
│   └── api.ts           # API 응답 타입
└── utils/
    ├── sensorUtils.ts   # 센서 유틸리티
    ├── gameUtils.ts     # 게임 유틸리티
    └── dataValidation.ts # 데이터 검증
```

## 개발 시 고려사항

### 센서 데이터 처리
- **실시간 데이터 스트리밍**: WebSocket 또는 WebRTC 활용
- **데이터 검증**: 센서 값의 범위와 정확성 검증
- **캘리브레이션**: 센서 초기화 및 보정 기능 구현
- **에러 핸들링**: 센서 연결 실패 및 데이터 손실 처리

### 게임 엔진 통합
- **물리 엔진**: Matter.js 또는 Cannon.js 활용
- **렌더링**: Canvas API, WebGL, 또는 Three.js 활용
- **게임 루프**: requestAnimationFrame 최적화
- **상태 동기화**: 센서 입력과 게임 상태 실시간 동기화

### 성능 최적화
- **센서 데이터 스로틀링**: 불필요한 업데이트 방지
- **메모리 관리**: 게임 오브젝트 생명주기 관리
- **배터리 효율**: 모바일 환경에서 센서 사용량 최적화

### 보안 및 권한
- **센서 접근 권한**: getUserMedia, Bluetooth, Serial API 권한 처리
- **HTTPS 요구사항**: 센서 API는 HTTPS 환경에서만 동작
- **Cross-Origin 정책**: 센서 데이터 전송 시 CORS 설정

## 권장 개발 워크플로우

1. **센서 연결 테스트**: 먼저 센서 데이터 수신 확인
2. **데이터 시각화**: 받은 데이터를 차트로 표시하여 검증
3. **게임 로직 구현**: 센서 데이터를 게임 입력으로 매핑
4. **UI/UX 개선**: 사용자 경험 최적화
5. **성능 테스트**: 다양한 환경에서 테스트

## 테스트 전략
- **센서 시뮬레이터**: 실제 센서 없이도 개발 가능하도록 Mock 데이터 생성
- **크로스 브라우저 테스트**: WebAPI 지원 범위 확인
- **모바일 테스트**: 터치 및 모바일 센서 대응
- **성능 프로파일링**: Chrome DevTools Performance 탭 활용

## 배포 고려사항
- **HTTPS 배포 필수**: 센서 API 사용을 위한 보안 프로토콜 요구
- **PWA 지원**: 모바일 앱과 같은 경험 제공
- **센서 호환성**: 다양한 디바이스 센서 지원 범위 문서화

## Supabase 데이터베이스 연동

### 프로젝트 정보
- **프로젝트 ID**: `fhbkqlehdfmrxlofuyos`
- **MCP 연결**: Supabase MCP가 설정되어 있음
- **인증**: Supabase Auth 사용 권장
- **실시간**: Supabase Realtime으로 센서 데이터 스트리밍

### 데이터베이스 스키마 권장 구조
```sql
-- 사용자 테이블
CREATE TABLE users (
  id UUID REFERENCES auth.users ON DELETE CASCADE,
  username TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  PRIMARY KEY (id)
);

-- 센서 데이터 테이블
CREATE TABLE sensor_data (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  sensor_type TEXT NOT NULL,
  data JSONB NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 게임 세션 테이블
CREATE TABLE game_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  game_type TEXT NOT NULL,
  score INTEGER,
  duration INTEGER,
  sensor_data_used JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Supabase MCP 사용법
```typescript
// Claude Code에서 Supabase MCP 툴 사용 시
// mcp__supabase__execute_sql 툴을 통해 직접 SQL 실행 가능
// mcp__supabase__list_tables 툴로 테이블 목록 확인
// mcp__supabase__get_project 툴로 프로젝트 정보 조회
```

## 작업 일관성 유지 시스템

### 필수 워크플로우
1. **작업 시작 전**: `plans.md` 파일의 해당 체크박스 항목 확인
2. **작업 진행 중**: 해당 항목에 🟡 진행 표시 추가
3. **작업 완료 후**: 체크박스 체크 (☑️) 및 `plans.md` 업데이트

### plans.md 관리 규칙
- 모든 주요 작업은 체크박스로 관리
- 작업 전후 상태를 명확히 표시
- 새로운 작업 발견 시 즉시 해당 섹션에 추가
- 우선순위 변경 시 "다음 우선작업" 섹션 업데이트

### Claude Code 인스턴스 간 일관성
- `plans.md`를 통해 이전 작업 상태 파악
- Supabase MCP로 실시간 데이터베이스 상태 확인
- CLAUDE.md의 가이드라인 준수

## 문서 작성 규칙

### UTF-8 인코딩 필수
- **모든 .md 파일은 UTF-8 인코딩으로 작성**
- 한글 텍스트 깨짐 방지를 위해 반드시 준수
- VS Code에서 파일 생성 시 자동으로 UTF-8로 설정되지만 확인 필요

### 파일 인코딩 확인 방법
```bash
# 파일 인코딩 확인
file -I filename.md

# VS Code에서 인코딩 변경
# 1. 파일 열기 → 상태바에서 인코딩 클릭
# 2. "Reopen with Encoding" 또는 "Save with Encoding" 선택
# 3. UTF-8 선택
```

### 문서 작성 시 주의사항
- **한글 문서**: 반드시 UTF-8 인코딩 사용
- **영문 문서**: UTF-8 권장 (ASCII와 호환)
- **특수문자**: 이모지, 기호 등도 UTF-8에서 올바르게 표시
- **Git 커밋**: UTF-8 인코딩된 파일만 커밋

### IDE 설정 권장사항
```json
// VS Code settings.json
{
  "files.encoding": "utf8",
  "files.autoGuessEncoding": false
}
```