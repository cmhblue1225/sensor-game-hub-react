# 🚀 Sensor Game Hub v6.0 - 기술 문서

## 📋 프로젝트 개요

### 프로젝트 정보
- **프로젝트명**: Sensor Game Hub v6.0
- **설명**: 모바일 센서 기반 실시간 게임 플랫폼 (AI 챗봇 통합 버전)
- **주요 기능**: 게임별 독립 세션 시스템, 실시간 센서 데이터 처리, AI 기반 게임 생성
- **개발 환경**: Node.js 16+, Express.js, Socket.IO, Supabase

### 핵심 아키텍처

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Game Client   │◄──►│   Game Server   │◄──►│ Sensor Client   │
│   (Browser)     │    │ (Express+Socket)│    │   (Mobile)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   Supabase DB   │
                    │ + Vector Store  │
                    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  External APIs  │
                    │ Claude + OpenAI │
                    └─────────────────┘
```

## 🔧 서버 시스템 (Node.js + Express)

### 메인 서버 클래스 (server/index.js)

```javascript
class GameServer {
    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.io = socketIo(this.server, {
            cors: { origin: "*", methods: ["GET", "POST"] },
            transports: ['websocket', 'polling']
        });

        // 핵심 모듈들
        this.sessionManager = new SessionManager();
        this.gameScanner = new GameScanner();
        this.aiAssistant = null; // 지연 초기화
        this.aiGameGenerator = null; // 지연 초기화

        this.setupMiddleware();
        this.setupRoutes();
        this.setupSocketHandlers();
    }
}
```

### 핵심 미들웨어 설정
```javascript
setupMiddleware() {
    this.app.use(helmet({
        contentSecurityPolicy: false,
        crossOriginEmbedderPolicy: false
    }));
    this.app.use(compression());
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.static(path.join(__dirname, '../public')));
}
```

## 🎮 세션 관리 시스템 (SessionManager)

### 핵심 설정
```javascript
this.config = {
    sessionTimeout: 30 * 60 * 1000, // 30분
    cleanupInterval: 5 * 60 * 1000,  // 5분마다 정리
    maxSessionsPerIP: 10,            // IP당 최대 세션 수
    sessionCodeLength: 4             // 4자리 숫자 코드
};
```

### 세션 데이터 구조
```javascript
const session = {
    id: sessionId,                   // 고유 세션 ID
    code: sessionCode,               // 4자리 숫자 코드 (사용자용)
    gameId: gameId,                  // 게임 식별자
    gameType: gameType,              // 'solo', 'dual', 'multi'
    host: {
        socketId: hostSocketId,
        ip: hostIP,
        connectedAt: Date.now()
    },
    sensors: new Map(),              // sensorId -> sensor data
    state: 'waiting',                // 'waiting', 'ready', 'playing', 'finished'
    createdAt: Date.now(),
    lastActivity: Date.now(),
    maxSensors: this.getMaxSensors(gameType)
};
```

### 게임 타입별 센서 수 제한
```javascript
getMaxSensors(gameType) {
    switch (gameType) {
        case 'solo': return 1;
        case 'dual': return 2;
        case 'multi': return 8;
        default: return 1;
    }
}
```

### 센서 ID 생성 규칙
```javascript
generateSensorId(session, sensorIndex) {
    switch (session.gameType) {
        case 'solo': return 'sensor';
        case 'dual': return sensorIndex === 0 ? 'sensor1' : 'sensor2';
        case 'multi': return `player${sensorIndex + 1}`;
        default: return `sensor${sensorIndex + 1}`;
    }
}
```

## 🕹️ 클라이언트 SDK (SessionSDK)

### SDK 초기화 패턴
```javascript
const sdk = new SessionSDK({
    gameId: 'game-name',
    gameType: 'solo',  // 'solo', 'dual', 'multi'
    serverUrl: window.location.origin,
    autoReconnect: true,
    maxReconnectAttempts: 5,
    debug: false
});
```

### 핵심 이벤트 플로우
1. **서버 연결**: `sdk.connect()` → `'connected'` 이벤트
2. **세션 생성**: `sdk.createSession()` → `'session-created'` 이벤트
3. **센서 연결**: `sdk.connectSensor(sessionCode)` → `'sensor-connected'` 이벤트
4. **게임 시작**: `sdk.startGame()` → `'game-started'` 이벤트

### 중요: CustomEvent 처리 패턴
```javascript
// 반드시 이 패턴을 사용해야 함 (event.detail || event)
sdk.on('session-created', (event) => {
    const session = event.detail || event;  // 필수!
    displaySessionInfo(session);
});

sdk.on('sensor-data', (event) => {
    const data = event.detail || event;     // 필수!
    processSensorData(data);
});
```

## 📱 센서 데이터 시스템

### 센서 데이터 구조
```javascript
{
    sensorId: "sensor",              // 센서 식별자
    gameType: "solo",                // 게임 타입
    data: {
        orientation: {               // 기울기 센서
            alpha: 45.0,            // 회전 (0-360°)
            beta: 15.0,             // 앞뒤 기울기 (-180~180°)
            gamma: -30.0            // 좌우 기울기 (-90~90°)
        },
        acceleration: {              // 가속도 센서
            x: 0.1,                 // 좌우 가속도 (m/s²)
            y: -9.8,                // 상하 가속도 (m/s²)
            z: 0.2                  // 앞뒤 가속도 (m/s²)
        },
        rotationRate: {              // 회전 속도
            alpha: 0.5,             // Z축 회전 속도 (°/s)
            beta: -1.2,             // X축 회전 속도 (°/s)
            gamma: 0.8              // Y축 회전 속도 (°/s)
        }
    },
    timestamp: 1641234567890
}
```

### 센서 데이터 수집 (SensorCollector)
```javascript
class SensorCollector {
    constructor(options = {}) {
        this.options = {
            throttle: options.throttle || 50,    // 50ms 간격
            sensitivity: options.sensitivity || 1,
            ...options
        };
    }

    async start() {
        // iOS 13+ 권한 요청
        if (typeof DeviceMotionEvent.requestPermission === 'function') {
            const permission = await DeviceMotionEvent.requestPermission();
            if (permission !== 'granted') {
                throw new Error('센서 권한이 거부되었습니다.');
            }
        }

        // 이벤트 리스너 등록
        window.addEventListener('devicemotion', this.handleDeviceMotion.bind(this));
        window.addEventListener('deviceorientation', this.handleDeviceOrientation.bind(this));
    }
}
```

## 🌐 WebSocket 이벤트 시스템

### 서버 → 클라이언트 이벤트
```javascript
// 세션 관련
'session-created'        // 세션 생성 완료
'sensor-connected'       // 센서 연결됨
'sensor-disconnected'    // 센서 연결 해제
'game-ready'            // 게임 준비 완료
'game-started'          // 게임 시작됨

// 데이터 관련
'sensor-data'           // 센서 데이터 수신
'sensor-update'         // 센서 상태 업데이트

// 오류 관련
'sensor-error'          // 센서 오류
'host-disconnected'     // 호스트 연결 해제
```

### 클라이언트 → 서버 이벤트
```javascript
// 세션 관리
'create-session'        // 세션 생성 요청
'connect-sensor'        // 센서 연결 요청
'start-game'           // 게임 시작 요청

// 데이터 전송
'sensor-data'          // 센서 데이터 전송

// 유틸리티
'ping'                 // 핑 테스트
```

### 이벤트 응답 형식
```javascript
// 성공 응답
{
    success: true,
    session: { sessionId, sessionCode, gameType, maxSensors },
    // 또는 connection: { sessionId, sensorId, ... }
}

// 오류 응답
{
    success: false,
    error: "오류 메시지"
}
```

## 🗄️ Supabase 데이터베이스

### 프로젝트 정보
- **프로젝트 ID**: `rwkgktwdljsddowcxphc`
- **프로젝트명**: `sensorchatbot`
- **리전**: `ap-northeast-2` (서울)
- **PostgreSQL 버전**: 17.4.1

### 테이블 구조

#### 1. game_knowledge (400개 레코드)
RAG 시스템의 핵심 벡터 저장소
```sql
CREATE TABLE game_knowledge (
    id BIGSERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    embedding VECTOR,                    -- pgvector 확장
    metadata JSONB,
    document_type VARCHAR,
    source_file VARCHAR,
    chunk_index INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 2. game_generation_history
AI 게임 생성 이력
```sql
CREATE TABLE game_generation_history (
    id BIGSERIAL PRIMARY KEY,
    generation_id VARCHAR UNIQUE,       -- 생성 고유 ID
    user_input TEXT,                    -- 사용자 요청
    game_spec JSONB,                    -- 게임 사양
    game_code TEXT,                     -- 생성된 코드
    game_metadata JSONB,                -- 게임 메타데이터
    validation_result JSONB,            -- 검증 결과
    generation_time INTEGER,            -- 생성 소요 시간 (ms)
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 3. user_feedback
사용자 피드백
```sql
CREATE TABLE user_feedback (
    id BIGSERIAL PRIMARY KEY,
    generation_id VARCHAR REFERENCES game_generation_history(generation_id),
    feedback_type VARCHAR CHECK (feedback_type IN ('thumbs_up', 'thumbs_down', 'comment')),
    feedback_content TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 4. ai_assistant_sessions
AI 어시스턴트 세션
```sql
CREATE TABLE ai_assistant_sessions (
    id BIGSERIAL PRIMARY KEY,
    session_id VARCHAR UNIQUE,
    conversation_history JSONB[] DEFAULT '{}',  -- 대화 이력 배열
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_activity TIMESTAMPTZ DEFAULT NOW()
);
```

### pgvector 벡터 검색
```sql
-- 유사도 검색 쿼리
SELECT content, metadata,
  1 - (embedding <=> '[...vector...]'::vector) as similarity
FROM game_knowledge
WHERE 1 - (embedding <=> '[...vector...]'::vector) > 0.7
ORDER BY similarity DESC
LIMIT 5;
```

## 🤖 AI 시스템

### AIAssistant 설정
```javascript
this.config = {
    claudeApiKey: process.env.CLAUDE_API_KEY,
    openaiApiKey: process.env.OPENAI_API_KEY,
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseKey: process.env.SUPABASE_ANON_KEY,
    embeddingModel: 'text-embedding-3-small',
    claudeModel: 'claude-3-haiku-20240307',
    chunkSize: 1000,
    chunkOverlap: 200,
    maxTokens: 4000
};
```

### RAG 파이프라인
1. **문서 임베딩**: OpenAI `text-embedding-3-small` 모델 사용
2. **벡터 저장**: Supabase + pgvector 확장
3. **검색**: 코사인 유사도 기반 벡터 검색
4. **생성**: Claude API (`claude-3-haiku-20240307`)

### DocumentEmbedder
게임 개발 문서 자동 임베딩 시스템
```javascript
class DocumentEmbedder {
    async embedDocument(filePath, content) {
        const chunks = await this.chunkDocument(content);
        const embeddings = await this.createEmbeddings(chunks);
        await this.storeInSupabase(filePath, chunks, embeddings);
    }
}
```

## 🎮 게임 시스템

### 게임 스캐너 (GameScanner)
```javascript
class GameScanner {
    async scanGames() {
        const gamesDir = path.join(__dirname, '../public/games');
        const gameFolders = await fs.readdir(gamesDir);

        for (const folder of gameFolders) {
            const gameJsonPath = path.join(gamesDir, folder, 'game.json');
            if (await this.fileExists(gameJsonPath)) {
                const gameData = JSON.parse(await fs.readFile(gameJsonPath, 'utf8'));
                this.games.set(gameData.id, {
                    ...gameData,
                    path: `/games/${folder}`,
                    folderName: folder
                });
            }
        }
    }
}
```

### 게임 메타데이터 구조 (game.json)
```json
{
  "id": "solo",
  "title": "Solo Sensor Game",
  "description": "1개 센서로 플레이하는 공 조작 게임",
  "category": "solo",
  "icon": "🎯",
  "version": "6.0.0",
  "author": "Sensor Game Hub Team",
  "created": "2025-01-01T00:00:00Z",
  "sensors": ["orientation", "motion"],
  "maxPlayers": 1,
  "difficulty": "easy",
  "status": "active",
  "featured": true,
  "tags": ["target", "collection", "combo", "precision"],
  "instructions": [
    "모바일을 기울여서 공을 조작하세요",
    "파란색 목표를 수집하여 점수를 획득하세요"
  ],
  "controls": {
    "tilt": "공 이동",
    "motion": "특수 동작"
  }
}
```

## 🔗 HTTP API 엔드포인트

### 기본 라우트
```javascript
// 게임 허브 홈페이지
GET  /                      // 동적 게임 목록 페이지

// AI 시스템
GET  /ai-assistant         // AI 채팅 어시스턴트 페이지
GET  /ai-game-generator    // AI 게임 생성기 페이지
GET  /interactive-game-generator // 대화형 게임 생성기
POST /api/ai/chat          // AI 채팅 API
POST /api/ai/generate-game // AI 게임 생성 API

// 게임 관리
GET  /api/games            // 게임 목록 조회
POST /api/admin/rescan     // 게임 재스캔
GET  /api/stats           // 서버 통계

// 게임 페이지
GET  /games/:gameId       // 특정 게임 페이지
GET  /sensor.html         // 통합 센서 클라이언트

// 개발자 도구
GET  /developer-guide     // 개발자 가이드 페이지
```

### API 응답 형식
```javascript
// 게임 목록 응답
{
  games: [
    {
      id: "solo",
      title: "Solo Sensor Game",
      description: "1개 센서로 플레이하는...",
      path: "/games/solo",
      icon: "🎯",
      featured: true,
      // ... 기타 메타데이터
    }
  ],
  total: 12,
  categories: ["solo", "dual", "multi"]
}

// 서버 통계 응답
{
  uptime: "2h 15m",
  totalSessions: 5,
  activeSessions: 2,
  totalGames: 12,
  gameTypes: { solo: 3, dual: 1, multi: 1 },
  version: "6.0.0"
}
```

## 🛡️ 보안 및 성능

### 보안 설정
```javascript
// Helmet 보안 미들웨어
this.app.use(helmet({
    contentSecurityPolicy: false,        // 개발 편의상 비활성화
    crossOriginEmbedderPolicy: false
}));

// CORS 설정
this.app.use(cors());

// Rate Limiting (세션 관리자에서)
maxSessionsPerIP: 10                     // IP당 최대 세션 수
```

### 성능 최적화
```javascript
// Gzip 압축
this.app.use(compression());

// 센서 데이터 스로틀링
throttle: 50,                           // 50ms 간격

// 자동 세션 정리
cleanupInterval: 5 * 60 * 1000,         // 5분마다
sessionTimeout: 30 * 60 * 1000,         // 30분 타임아웃
```

## 📦 의존성 패키지

### package.json 핵심 의존성
```json
{
  "dependencies": {
    "@anthropic-ai/sdk": "^0.30.1",
    "@langchain/anthropic": "^0.3.7",
    "@langchain/community": "^0.3.20",
    "@langchain/openai": "^0.3.16",
    "@supabase/supabase-js": "^2.48.0",
    "archiver": "^7.0.1",
    "compression": "^1.7.4",
    "cors": "^2.8.5",
    "express": "^4.18.2",
    "helmet": "^7.0.0",
    "jsdom": "^26.1.0",
    "langchain": "^0.3.7",
    "openai": "^4.71.1",
    "socket.io": "^4.7.2"
  }
}
```

## 🌍 환경 변수

### 필수 환경 변수
```bash
# 서버 설정
PORT=3000

# Supabase 설정
SUPABASE_URL=https://rwkgktwdljsddowcxphc.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key

# AI API 키
CLAUDE_API_KEY=your_claude_api_key
OPENAI_API_KEY=your_openai_api_key

# 선택적 설정
NODE_ENV=development
DEBUG=true
```

## 🚀 배포 및 실행

### 로컬 개발
```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
# 또는
npm start

# 서버 접속
http://localhost:3000
```

### 프로덕션 배포
1. **환경 변수 설정**: 모든 필수 환경 변수 구성
2. **Supabase 설정**: 벡터 저장소 및 테이블 생성
3. **AI API 키**: Claude, OpenAI API 키 설정
4. **포트 설정**: `PORT` 환경 변수 또는 기본값 3000

### 초기 설정 순서
1. Supabase 프로젝트 생성 및 pgvector 활성화
2. 필요한 테이블 생성 (SQL 스크립트 실행)
3. AI API 키 발급 및 설정
4. 환경 변수 파일 구성 (.env)
5. 서버 실행 및 동작 확인

이 기술 문서는 Sensor Game Hub v6.0의 모든 기술적 세부사항을 포함하며, React 변환 시 필요한 모든 구현 정보를 제공합니다.