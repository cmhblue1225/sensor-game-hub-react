# 📚 Sensor Game Hub v6.0 - React 변환 문서

## 🎯 문서 개요

이 문서 모음은 **Sensor Game Hub v6.0**을 Node.js/Express 기반에서 **React 18+ 기반의 모던 웹 애플리케이션**으로 완전히 변환하기 위해 작성되었습니다.

### 📋 문서 구성

#### 1. [기술 문서 (01_TECHNICAL_DOCUMENTATION.md)](./01_TECHNICAL_DOCUMENTATION.md)
**현재 시스템의 모든 기술적 세부사항**
- 서버 아키텍처 (Express + Socket.IO)
- 클라이언트 SDK (SessionSDK) 완전 분석
- 센서 데이터 처리 시스템
- Supabase 데이터베이스 구조 (4개 테이블)
- AI 시스템 (Claude + OpenAI) 연동 방식
- WebSocket 이벤트 플로우
- HTTP API 엔드포인트 명세

#### 2. [게임 구현 가이드 (02_GAME_IMPLEMENTATION_GUIDE.md)](./02_GAME_IMPLEMENTATION_GUIDE.md)
**기존 게임들의 구현 패턴 및 개발 방법론**
- Solo/Dual/Multi 게임 분석
- 센서 데이터 활용 패턴
- 게임 템플릿 시스템 (GAME_TEMPLATE.html)
- SessionSDK 활용 방법
- UI 컴포넌트 패턴
- 개발 및 디버깅 가이드

#### 3. [Claude Code 프롬프트 (03_CLAUDE_CODE_PROMPT.md)](./03_CLAUDE_CODE_PROMPT.md)
**React 변환을 위한 구체적 지시사항**
- React 18+ 기술 스택 정의
- 프로젝트 구조 설계
- 핵심 컴포넌트 구현 요구사항
- 기존 기능 100% 보존 조건
- UI/UX 개선 방향
- 5단계 구현 로드맵

## 🎮 프로젝트 개요

### 현재 상태 (Node.js 기반)
```
Express Server + Socket.IO
├── SessionManager (세션 관리)
├── GameScanner (동적 게임 로딩)
├── AIAssistant (RAG 기반 AI)
├── SensorCollector (센서 데이터 수집)
└── 12+ 센서 게임들
```

### 변환 목표 (React 기반)
```
React 18 + TypeScript + Vite
├── Modern UI/UX (Tailwind CSS)
├── State Management (Zustand + React Query)
├── Component Architecture (Modular Design)
├── Mobile Optimization (PWA)
└── 100% Feature Preservation
```

## 🚀 변환 프로세스

### 준비 단계
1. **현재 시스템 완전 이해**: 3개 문서 숙지 필수
2. **개발 환경 준비**: Node.js 16+, 최신 개발 도구
3. **기존 서버 유지**: Express API 서버는 최소 수정

### 변환 단계 (5일 계획)
1. **Day 1**: React 기반 구조 및 Socket.IO 연동
2. **Day 2**: 세션 관리 및 센서 시스템 구현
3. **Day 3**: 게임 시스템 및 캔버스 구현
4. **Day 4**: AI 시스템 및 Supabase 연동
5. **Day 5**: 최적화, 테스트, 배포 준비

## 🔧 핵심 기술 요구사항

### Frontend 스택
```json
{
  "React": "18+",
  "TypeScript": "5+",
  "Vite": "5+",
  "Tailwind CSS": "3+",
  "Zustand": "상태 관리",
  "React Query": "서버 상태",
  "Socket.IO Client": "WebSocket 통신",
  "Framer Motion": "애니메이션"
}
```

### 호환성 보장
- ✅ **모든 센서 데이터 처리 로직 유지**
- ✅ **WebSocket 이벤트 100% 호환**
- ✅ **CustomEvent 패턴 보존** (중요!)
- ✅ **iOS 센서 권한 처리 동일**
- ✅ **게임 플레이 경험 동일**

## 💡 특별 주의사항

### 1. CustomEvent 처리 패턴 (필수!)
```javascript
// 기존 패턴 - 반드시 유지!
sdk.on('sensor-data', (event) => {
    const data = event.detail || event;  // 이 패턴 필수!
    processSensorData(data);
});
```

### 2. 센서 권한 요청 (iOS 13+)
```javascript
// iOS 권한 처리 로직 완전 재현 필요
if (typeof DeviceMotionEvent.requestPermission === 'function') {
    const permission = await DeviceMotionEvent.requestPermission();
    // ...
}
```

### 3. 세션 코드 시스템
- **4자리 숫자 코드** 유지
- **게임별 독립 세션** 구조 보존
- **자동 정리 시스템** (30분 타임아웃) 유지

## 📊 프로젝트 통계

### 현재 시스템 규모
- **게임 수**: 12개 이상
- **센서 타입**: 3가지 (orientation, acceleration, rotationRate)
- **게임 타입**: 3가지 (solo, dual, multi)
- **동시 세션**: IP당 10개 제한
- **AI 문서**: 400개 벡터 임베딩
- **데이터베이스**: 4개 핵심 테이블

### 성능 요구사항
- **센서 데이터**: 50ms 간격 실시간 전송
- **WebSocket**: 자동 재연결 (최대 5회)
- **세션 정리**: 5분 간격 자동 정리
- **모바일 최적화**: PWA 지원

## 🔍 품질 보장

### 테스트 커버리지
- **단위 테스트**: 모든 훅과 유틸리티
- **통합 테스트**: Socket.IO 연동
- **E2E 테스트**: 전체 게임 플로우
- **모바일 테스트**: 실제 디바이스 검증

### 성능 최적화
- **코드 스플리팅**: 게임별 lazy loading
- **번들 분석**: webpack-bundle-analyzer
- **메모이제이션**: React 성능 최적화
- **PWA 최적화**: 서비스 워커, 캐싱

## 🎯 성공 기준

### 기능적 요구사항
- [ ] 모든 기존 게임이 동일하게 작동
- [ ] 센서 데이터 처리 정확도 100%
- [ ] AI 시스템 완전 동작
- [ ] 모바일 센서 클라이언트 완벽 구동

### 비기능적 요구사항
- [ ] 로딩 시간 3초 이내
- [ ] 모든 주요 브라우저 지원
- [ ] 모바일 반응형 완벽 지원
- [ ] PWA 설치 및 오프라인 지원

## 🚀 시작하기

### 1. 문서 학습 (필수)
이 3개 문서를 **완전히 숙지**한 후 개발을 시작하세요:
1. 기술 문서 → 시스템 이해
2. 게임 가이드 → 구현 패턴 파악
3. Claude Code 프롬프트 → 구체적 요구사항

### 2. Claude Code와 함께
이 문서들을 Claude Code에게 제공하고 React 변환을 요청하세요:

```
"이 3개 문서를 바탕으로 Sensor Game Hub v6.0을 React로 변환해주세요.
모든 기능을 100% 보존하면서 최신 React 생태계를 활용한 모던한 웹 애플리케이션으로
만들어주세요."
```

### 3. 단계별 진행
Claude Code 프롬프트의 5단계 로드맵을 따라 체계적으로 진행하세요.

---

**🎮 이 문서들은 현재 완벽히 작동하는 Sensor Game Hub v6.0의 모든 기술적 세부사항을 담고 있습니다. React 변환 후에도 동일한 사용자 경험과 기능을 제공할 수 있도록 세심하게 작성되었습니다.**