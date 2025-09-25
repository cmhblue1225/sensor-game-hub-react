# 🚀 React 변환 프롬프트 - Sensor Game Hub v6.0

## 📋 프로젝트 변환 개요

기존 Node.js Express + Socket.IO 기반의 Sensor Game Hub v6.0을 최신 React 18+ 기반의 모던 웹 애플리케이션으로 완전히 변환해주세요.

### 🎯 변환 목표
- **기술 스택 모던화**: React 18, TypeScript, Vite 기반
- **완전한 기능 보존**: 기존의 모든 게임 기능과 AI 시스템 유지
- **향상된 사용자 경험**: 모던 UI/UX와 반응형 디자인
- **확장 가능한 아키텍처**: 컴포넌트 기반 모듈화

## 🛠️ 기술 스택 요구사항

### Frontend 스택
```json
{
  "framework": "React 18+",
  "language": "TypeScript 5+",
  "build": "Vite 5+",
  "styling": "Tailwind CSS 3+ + Emotion/Styled Components",
  "state": "Zustand + React Query",
  "routing": "React Router 6+",
  "ui": "Headless UI + Radix UI",
  "animation": "Framer Motion",
  "icons": "Lucide React",
  "forms": "React Hook Form + Zod"
}
```

### Backend 유지사항
```json
{
  "api": "기존 Express API 서버 유지",
  "websocket": "Socket.IO 연동 유지",
  "database": "Supabase 연동 유지",
  "ai": "Claude + OpenAI API 연동 유지"
}
```

## 📁 프로젝트 구조

```
sensor-game-hub-react/
├── src/
│   ├── components/          # 재사용 가능한 컴포넌트
│   │   ├── ui/             # 기본 UI 컴포넌트
│   │   ├── game/           # 게임 관련 컴포넌트
│   │   ├── sensor/         # 센서 관련 컴포넌트
│   │   └── layout/         # 레이아웃 컴포넌트
│   ├── pages/              # 페이지 컴포넌트
│   │   ├── Home.tsx
│   │   ├── GameHub.tsx
│   │   ├── GamePage.tsx
│   │   ├── SensorClient.tsx
│   │   ├── AIAssistant.tsx
│   │   └── GameGenerator.tsx
│   ├── hooks/              # 커스텀 훅
│   │   ├── useSocket.ts
│   │   ├── useSession.ts
│   │   ├── useSensor.ts
│   │   └── useGame.ts
│   ├── stores/             # Zustand 상태 관리
│   │   ├── gameStore.ts
│   │   ├── sessionStore.ts
│   │   └── uiStore.ts
│   ├── lib/                # 유틸리티 라이브러리
│   │   ├── socket.ts
│   │   ├── sensor.ts
│   │   ├── game.ts
│   │   └── api.ts
│   ├── types/              # TypeScript 타입 정의
│   │   ├── game.ts
│   │   ├── sensor.ts
│   │   └── api.ts
│   ├── games/              # 게임별 컴포넌트
│   │   ├── SoloGame/
│   │   ├── MultiGame/
│   │   └── GameTemplate/
│   └── styles/             # 스타일 관련
│       ├── globals.css
│       └── components.css
├── public/                 # 정적 파일
├── server/                 # 기존 Express 서버 (수정 최소화)
├── docs/                   # 문서
└── package.json
```

## 🔧 핵심 컴포넌트 구현 요구사항

### 1. Socket.IO 연동 (useSocket 훅)

```typescript
// src/hooks/useSocket.ts
interface UseSocketOptions {
  url?: string;
  autoConnect?: boolean;
  reconnection?: boolean;
}

export function useSocket(options: UseSocketOptions = {}) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Socket.IO 연결 관리
  // 이벤트 리스너 관리
  // 재연결 로직
  // 오류 처리

  return {
    socket,
    connected,
    error,
    emit: (event: string, data: any) => socket?.emit(event, data),
    on: (event: string, handler: Function) => socket?.on(event, handler),
    off: (event: string, handler: Function) => socket?.off(event, handler)
  };
}
```

### 2. 세션 관리 (useSession 훅)

```typescript
// src/hooks/useSession.ts
interface Session {
  id: string;
  code: string;
  gameType: 'solo' | 'dual' | 'multi';
  maxSensors: number;
  connectedSensors: number;
  state: 'waiting' | 'ready' | 'playing' | 'finished';
}

export function useSession(gameId: string, gameType: GameType) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createSession = async () => {
    // 세션 생성 로직 (기존 SessionSDK 참조)
  };

  const startGame = async () => {
    // 게임 시작 로직
  };

  return {
    session,
    loading,
    error,
    createSession,
    startGame
  };
}
```

### 3. 센서 데이터 처리 (useSensor 훅)

```typescript
// src/hooks/useSensor.ts
interface SensorData {
  orientation?: {
    alpha: number;
    beta: number;
    gamma: number;
  };
  acceleration?: {
    x: number;
    y: number;
    z: number;
  };
  rotationRate?: {
    alpha: number;
    beta: number;
    gamma: number;
  };
}

export function useSensor(options: SensorOptions = {}) {
  const [sensorData, setSensorData] = useState<SensorData>({});
  const [permission, setPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const [active, setActive] = useState(false);

  const requestPermission = async () => {
    // iOS 13+ 권한 요청 처리
  };

  const startSensorCollection = () => {
    // 센서 데이터 수집 시작 (기존 SensorCollector 참조)
  };

  const stopSensorCollection = () => {
    // 센서 데이터 수집 중지
  };

  return {
    sensorData,
    permission,
    active,
    requestPermission,
    startSensorCollection,
    stopSensorCollection
  };
}
```

### 4. 게임 상태 관리 (Zustand)

```typescript
// src/stores/gameStore.ts
interface GameState {
  currentGame: Game | null;
  gameSession: Session | null;
  players: Map<string, Player>;
  gameStats: GameStats;
  gameState: 'waiting' | 'ready' | 'playing' | 'paused' | 'finished';
}

interface GameActions {
  setCurrentGame: (game: Game) => void;
  updatePlayer: (playerId: string, data: Partial<Player>) => void;
  updateGameStats: (stats: Partial<GameStats>) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  // 상태 초기화
  // 액션 구현
}));
```

### 5. UI 컴포넌트 구현

#### A. 게임 허브 페이지
```typescript
// src/pages/GameHub.tsx
export function GameHub() {
  const { games, loading, error } = useGames();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <Hero />

        <section className="mt-12">
          <h2 className="text-3xl font-bold text-white mb-8">
            🎮 게임 선택
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {games.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                onClick={() => navigate(`/games/${game.id}`)}
              />
            ))}
          </div>
        </section>

        <AISection />
      </main>
    </div>
  );
}
```

#### B. 게임 페이지
```typescript
// src/pages/GamePage.tsx
export function GamePage() {
  const { gameId } = useParams();
  const { game, loading } = useGame(gameId);
  const session = useSession(gameId, game?.gameType);
  const socket = useSocket();

  if (loading) return <LoadingSpinner />;
  if (!game) return <NotFound />;

  return (
    <div className="h-screen overflow-hidden">
      {/* 게임 캔버스 */}
      <GameCanvas game={game} session={session.session} />

      {/* UI 오버레이 */}
      <GameUI>
        <ScorePanel />
        <StatusPanel />
        <ControlPanel />
      </GameUI>

      {/* 모달들 */}
      <SessionModal
        session={session.session}
        onStartGame={session.startGame}
      />
      <GameOverModal />
    </div>
  );
}
```

#### C. 센서 클라이언트
```typescript
// src/pages/SensorClient.tsx
export function SensorClient() {
  const [sessionCode, setSessionCode] = useState('');
  const sensor = useSensor();
  const socket = useSocket();
  const [connection, setConnection] = useState(null);

  const connectToSession = async () => {
    // 세션 연결 로직 (기존 sensor.html 참조)
  };

  const sendSensorData = useCallback(() => {
    if (connection && sensor.sensorData) {
      socket.emit('sensor-data', {
        sessionCode: connection.sessionCode,
        sensorId: connection.sensorId,
        sensorData: sensor.sensorData
      });
    }
  }, [connection, sensor.sensorData, socket]);

  // 50ms 간격으로 센서 데이터 전송
  useInterval(sendSensorData, 50);

  return (
    <div className="h-screen bg-gradient-to-br from-blue-900 to-purple-900 flex items-center justify-center p-4">
      {!connection ? (
        <SessionConnectForm
          sessionCode={sessionCode}
          onSessionCodeChange={setSessionCode}
          onConnect={connectToSession}
        />
      ) : (
        <SensorDisplay
          sensorData={sensor.sensorData}
          connection={connection}
        />
      )}
    </div>
  );
}
```

### 6. 게임 컴포넌트 개발

#### A. 게임 캔버스 컴포넌트
```typescript
// src/components/game/GameCanvas.tsx
interface GameCanvasProps {
  game: Game;
  session: Session | null;
}

export function GameCanvas({ game, session }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoop = useRef<GameLoop | null>(null);

  useEffect(() => {
    if (!canvasRef.current || !session) return;

    // 게임 루프 초기화 (기존 게임 로직 참조)
    gameLoop.current = new GameLoop(canvasRef.current, game, session);
    gameLoop.current.start();

    return () => {
      gameLoop.current?.stop();
    };
  }, [game, session]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{
        background: 'linear-gradient(135deg, #0f172a, #1e293b)'
      }}
    />
  );
}
```

#### B. 게임별 특화 컴포넌트
```typescript
// src/games/SoloGame/SoloGame.tsx
export function SoloGame() {
  const gameStore = useGameStore();
  const socket = useSocket();

  useEffect(() => {
    // Solo 게임 로직 (기존 solo/index.html 참조)
    socket.on('sensor-data', (data) => {
      // 센서 데이터 처리
      const sensorData = data.detail || data;
      gameStore.updatePlayer('sensor', sensorData);
    });

    return () => {
      socket.off('sensor-data');
    };
  }, [socket, gameStore]);

  return (
    <GameCanvas game={SOLO_GAME_CONFIG} />
  );
}
```

### 7. AI 시스템 연동

#### A. AI 어시스턴트 페이지
```typescript
// src/pages/AIAssistant.tsx
export function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const { mutate: sendMessage } = useMutation({
    mutationFn: (message: string) => api.chat(message),
    onSuccess: (response) => {
      setMessages(prev => [...prev, {
        type: 'assistant',
        content: response.message,
        timestamp: Date.now()
      }]);
    }
  });

  return (
    <div className="h-screen flex flex-col">
      <Header title="🤖 AI 어시스턴트" />

      <main className="flex-1 flex flex-col">
        <ChatMessages messages={messages} />
        <ChatInput onSend={sendMessage} loading={loading} />
      </main>
    </div>
  );
}
```

#### B. AI 게임 생성기
```typescript
// src/pages/GameGenerator.tsx
export function GameGenerator() {
  const [userInput, setUserInput] = useState('');
  const [generatedGame, setGeneratedGame] = useState(null);
  const { mutate: generateGame, isPending } = useMutation({
    mutationFn: (input: string) => api.generateGame(input),
    onSuccess: (game) => setGeneratedGame(game)
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">🎯 AI 게임 생성기</h1>

        <GameGenerationForm
          input={userInput}
          onInputChange={setUserInput}
          onGenerate={() => generateGame(userInput)}
          loading={isPending}
        />

        {generatedGame && (
          <GeneratedGamePreview
            game={generatedGame}
            onDownload={() => downloadGame(generatedGame)}
          />
        )}
      </div>
    </div>
  );
}
```

## 🔄 기존 기능 보존 요구사항

### 1. 세션 관리 시스템
- ✅ 4자리 세션 코드 생성
- ✅ 게임별 독립 세션 (solo/dual/multi)
- ✅ 자동 세션 정리 (30분 타임아웃)
- ✅ IP당 세션 수 제한 (10개)

### 2. 센서 데이터 처리
- ✅ 50ms 간격 실시간 전송
- ✅ iOS 13+ 권한 요청 처리
- ✅ orientation/acceleration/rotationRate 지원
- ✅ 센서 데이터 스로틀링 및 최적화

### 3. WebSocket 통신
- ✅ Socket.IO 연동 유지
- ✅ 모든 기존 이벤트 지원
- ✅ 자동 재연결 로직
- ✅ CustomEvent 패턴 호환성

### 4. 게임 시스템
- ✅ 기존 모든 게임 포팅 (solo, multi, 특수 게임들)
- ✅ 게임 메타데이터 시스템 (game.json)
- ✅ 동적 게임 로딩
- ✅ 게임별 설정 및 커스터마이징

### 5. AI 기능
- ✅ RAG 기반 AI 어시스턴트
- ✅ AI 게임 생성기
- ✅ 대화형 게임 생성
- ✅ Supabase 벡터 저장소 연동

## 🎨 UI/UX 개선 요구사항

### 1. 디자인 시스템
```typescript
// Tailwind CSS 커스텀 색상 팔레트
const theme = {
  colors: {
    primary: '#3b82f6',
    secondary: '#8b5cf6',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    background: '#0f172a',
    surface: '#1e293b',
    card: '#334155'
  }
}
```

### 2. 반응형 디자인
- **모바일 우선**: 센서 클라이언트 최적화
- **태블릿 지원**: 게임 허브 및 AI 페이지
- **데스크톱 확장**: 대시보드 및 개발자 도구

### 3. 애니메이션 및 상호작용
- **Framer Motion**: 페이지 전환 및 컴포넌트 애니메이션
- **로딩 상태**: 스켈레톤 UI 및 스피너
- **마이크로 인터랙션**: 버튼 호버, 카드 애니메이션

## 🔒 보안 및 성능

### 1. 보안 강화
- **환경 변수**: API 키 및 설정 보호
- **입력 검증**: Zod 스키마 기반 검증
- **XSS 방지**: DOMPurify 적용

### 2. 성능 최적화
- **코드 스플리팅**: 게임별 lazy loading
- **메모이제이션**: React.memo, useMemo, useCallback
- **번들 최적화**: Vite 빌드 최적화

## 📱 모바일 최적화

### 1. PWA 기능
```json
{
  "workbox": "서비스 워커 자동 생성",
  "manifest": "웹 앱 매니페스트",
  "offline": "오프라인 게임 지원",
  "install": "홈 화면 추가 지원"
}
```

### 2. 터치 최적화
- **제스처 지원**: 스와이프, 핀치, 탭
- **햅틱 피드백**: 진동 API 활용
- **화면 방향**: 세로/가로 모드 대응

## 🧪 테스트 요구사항

### 1. 단위 테스트
```typescript
// Jest + Testing Library
describe('useSession', () => {
  it('should create session correctly', () => {
    // 테스트 로직
  });
});
```

### 2. 통합 테스트
- **Socket.IO 연동**: 실제 서버와 통신 테스트
- **센서 시뮬레이션**: 모의 센서 데이터 테스트
- **게임 로직**: 게임 상태 변화 테스트

## 📦 배포 설정

### 1. 개발 환경
```bash
# 개발 서버 실행
npm run dev

# 타입 체크
npm run type-check

# 린트
npm run lint
```

### 2. 프로덕션 빌드
```bash
# 빌드
npm run build

# 프리뷰
npm run preview

# 서버와 함께 실행
npm run build && npm run start:server
```

## 🚀 구현 단계

### Phase 1: 기반 구조 (1일차)
1. React + TypeScript + Vite 프로젝트 초기화
2. 기본 라우팅 및 레이아웃 구성
3. Tailwind CSS 및 UI 라이브러리 설정
4. Socket.IO 연동 기본 구조

### Phase 2: 핵심 기능 (2일차)
1. 세션 관리 시스템 구현
2. 센서 데이터 처리 시스템
3. 게임 허브 페이지 구현
4. 센서 클라이언트 페이지 구현

### Phase 3: 게임 시스템 (3일차)
1. 게임 캔버스 컴포넌트 개발
2. Solo/Multi 게임 포팅
3. 게임별 특화 컴포넌트 구현
4. 게임 상태 관리 완성

### Phase 4: AI 기능 (4일차)
1. AI 어시스턴트 페이지 구현
2. AI 게임 생성기 포팅
3. Supabase 연동 완성
4. 대화형 인터페이스 구현

### Phase 5: 최적화 및 완성 (5일차)
1. 성능 최적화 및 번들 분석
2. 모바일 최적화 및 PWA 설정
3. 테스트 코드 작성
4. 문서화 및 배포 준비

## 🔍 특별 주의사항

### 1. CustomEvent 호환성 유지
```typescript
// 기존 패턴 유지 필수
const handleEvent = (event: any) => {
  const data = event.detail || event;  // 이 패턴 반드시 유지!
  processData(data);
};
```

### 2. 센서 권한 처리
```typescript
// iOS 13+ 권한 요청 로직 완전 재현
if (typeof DeviceMotionEvent.requestPermission === 'function') {
  const permission = await DeviceMotionEvent.requestPermission();
  if (permission !== 'granted') {
    throw new Error('센서 권한이 거부되었습니다.');
  }
}
```

### 3. 게임 상태 동기화
모든 게임의 실시간 상태 동기화가 기존과 동일하게 작동해야 합니다.

### 4. 서버 API 호환성
기존 Express API의 모든 엔드포인트와 응답 형식을 그대로 유지하세요.

---

이 프롬프트를 기반으로 현재 Node.js 기반 Sensor Game Hub v6.0을 최신 React 18+ 애플리케이션으로 완전히 변환하되, **모든 기존 기능과 호환성을 100% 유지**하면서 **모던한 사용자 경험**을 제공하는 웹 애플리케이션을 개발해주세요.

특히 센서 데이터 처리, WebSocket 통신, AI 시스템 연동 부분은 기존 구현과 정확히 동일하게 작동해야 하며, 게임 플레이 경험에는 전혀 차이가 없어야 합니다.