# 🎮 Sensor Game Hub v6.0 - 게임 구현 가이드

## 📋 게임 시스템 개요

### 게임 카테고리 분류
- **Solo Games (1명)**: 개인 플레이, 목표 달성형 게임
- **Dual Games (2명)**: 협력형 게임, 공동 목표 달성
- **Multi Games (3-8명)**: 경쟁형 게임, 실시간 리더보드

### 게임 개발 플로우
1. **게임 아이디어 설계** → 센서 활용 방식 결정
2. **game.json 메타데이터** 작성
3. **GAME_TEMPLATE.html** 복사 및 수정
4. **게임 로직 구현** → SessionSDK 활용
5. **테스트 및 디버깅**
6. **서버 재스캔** → 게임 목록 업데이트

## 🗂️ 기존 게임 분석

### 1. Solo Game (solo/)
**기본 1인 게임 템플릿**

#### 게임 메타데이터
```json
{
  "id": "solo",
  "title": "Solo Sensor Game",
  "gameType": "solo",
  "maxPlayers": 1,
  "sensors": ["orientation", "motion"],
  "difficulty": "easy",
  "featured": true,
  "tags": ["target", "collection", "combo", "precision"]
}
```

#### 핵심 특징
- **센서 활용**: 기울기 센서로 공 이동 제어
- **게임 목표**: 파란색 목표 수집, 빨간색 장애물 회피
- **점수 시스템**: 연속 수집 시 콤보 보너스
- **UI 요소**: 점수 패널, 콤보 표시, 게임 상태 표시

#### 센서 데이터 처리
```javascript
sdk.on('sensor-data', (event) => {
    const data = event.detail || event;

    // 기울기 데이터 처리
    if (data.data.orientation) {
        const { beta, gamma } = data.data.orientation;

        // 공 이동 (beta: 앞뒤, gamma: 좌우)
        ball.velocity.x = gamma * sensitivity * 0.3;
        ball.velocity.z = beta * sensitivity * 0.3;
    }

    // 가속도 데이터 처리 (특수 동작)
    if (data.data.acceleration) {
        const { x, y, z } = data.data.acceleration;
        const magnitude = Math.sqrt(x*x + y*y + z*z);

        // 흔들기 감지
        if (magnitude > shakeThreshold) {
            triggerSpecialAction();
        }
    }
});
```

### 2. Multi Player Game (multi/)
**8명 실시간 경쟁 게임**

#### 게임 메타데이터
```json
{
  "id": "multi",
  "title": "Multi Player Arena",
  "gameType": "multi",
  "maxPlayers": 8,
  "sensors": ["orientation", "motion"],
  "difficulty": "hard",
  "tags": ["multiplayer", "competitive", "realtime", "leaderboard"],
  "gameSettings": {
    "gameTime": 60,
    "targetCount": 10,
    "maxSensitivity": 1.5
  }
}
```

#### 핵심 특징
- **다중 플레이어**: 최대 8명 동시 플레이
- **실시간 순위**: 실시간 리더보드 업데이트
- **제한 시간**: 60초 타이머 시스템
- **플레이어 식별**: `player1`, `player2`, ... `player8`

#### 멀티플레이어 처리 로직
```javascript
const players = new Map(); // sensorId -> player object

sdk.on('sensor-connected', (event) => {
    const connection = event.detail || event;

    // 새 플레이어 생성
    players.set(connection.sensorId, {
        id: connection.sensorId,
        position: getRandomStartPosition(),
        score: 0,
        color: getPlayerColor(connection.sensorId),
        lastUpdate: Date.now()
    });

    updatePlayerCount();
});

sdk.on('sensor-data', (event) => {
    const data = event.detail || event;
    const player = players.get(data.sensorId);

    if (player && data.data.orientation) {
        // 플레이어별 개별 처리
        updatePlayerPosition(player, data.data.orientation);
        updateLeaderboard();
    }
});
```

### 3. Dual Game 패턴
**2명 협력 게임 구현**

#### 센서 식별 시스템
```javascript
const sensors = {
    sensor1: null,  // 첫 번째 센서
    sensor2: null   // 두 번째 센서
};

sdk.on('sensor-connected', (event) => {
    const connection = event.detail || event;

    // 센서 역할 할당
    if (connection.sensorId === 'sensor1') {
        sensors.sensor1 = { role: 'controller', color: '#3b82f6' };
    } else if (connection.sensorId === 'sensor2') {
        sensors.sensor2 = { role: 'navigator', color: '#10b981' };
    }
});

// 협력 로직 예시
sdk.on('sensor-data', (event) => {
    const data = event.detail || event;

    if (data.sensorId === 'sensor1') {
        // 첫 번째 센서: 주 조작
        handleMainControl(data.data);
    } else if (data.sensorId === 'sensor2') {
        // 두 번째 센서: 보조 조작
        handleSecondaryControl(data.data);
    }
});
```

### 4. 특수 게임 사례들

#### A. Tilt Maze (tilt-maze/)
- **특징**: 미로 탐색 게임
- **센서 활용**: 정밀한 기울기 제어
- **도전 요소**: 벽 충돌 감지, 경로 최적화

#### B. Cake Delivery (cake-delivery/)
- **특징**: 배달 시뮬레이션
- **센서 활용**: 균형 유지, 속도 조절
- **게임 요소**: 시간 제한, 아이템 보호

#### C. Flash React Battle (flash-react-battle-sensor-game/)
- **특징**: 반응속도 테스트
- **센서 활용**: 빠른 동작 감지
- **경쟁 요소**: 반응 시간 측정, 정확도 평가

## 📝 게임 개발 패턴

### 1. 필수 게임 구조

#### 기본 HTML 템플릿 구조
```html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🎮 My Sensor Game</title>
    <!-- CSS 스타일 -->
</head>
<body>
    <!-- 게임 캔버스 -->
    <canvas id="gameCanvas"></canvas>

    <!-- UI 오버레이 -->
    <div class="game-ui">
        <!-- 점수 패널 -->
        <!-- 상태 패널 -->
        <!-- 컨트롤 패널 -->
    </div>

    <!-- 모달 (세션, 게임오버 등) -->

    <!-- 스크립트 -->
    <script src="/socket.io/socket.io.js"></script>
    <script src="/js/SessionSDK.js"></script>
    <script>
        // 게임 로직
    </script>
</body>
</html>
```

#### 핵심 CSS 변수 시스템
```css
:root {
    /* 기본 색상 */
    --primary: #3b82f6;
    --secondary: #8b5cf6;
    --success: #10b981;
    --warning: #f59e0b;
    --error: #ef4444;

    /* 배경 및 표면 */
    --background: #0f172a;
    --surface: #1e293b;
    --card: #334155;

    /* 텍스트 */
    --text-primary: #f8fafc;
    --text-secondary: #cbd5e1;
    --text-muted: #94a3b8;

    /* 기타 */
    --border: #475569;
    --gradient: linear-gradient(135deg, var(--primary), var(--secondary));
}
```

### 2. SessionSDK 활용 패턴

#### 기본 초기화 패턴
```javascript
// 1. SDK 초기화
const sdk = new SessionSDK({
    gameId: 'my-game',
    gameType: 'solo',  // 'solo', 'dual', 'multi'
    debug: true
});

// 2. 상태 변수
let gameState = 'waiting'; // 'waiting', 'ready', 'playing', 'finished'
let gameSession = null;

// 3. 연결 완료 후 세션 생성
sdk.on('connected', () => {
    console.log('서버 연결 완료');
    createSession();
});

// 4. 세션 생성 함수
async function createSession() {
    try {
        gameSession = await sdk.createSession();
        displaySessionInfo(gameSession);
    } catch (error) {
        showError('세션 생성 실패: ' + error.message);
    }
}
```

#### 이벤트 처리 패턴 (중요!)
```javascript
// 반드시 (event.detail || event) 패턴 사용!
sdk.on('session-created', (event) => {
    const session = event.detail || event;  // 필수!
    displaySessionInfo(session);
});

sdk.on('sensor-connected', (event) => {
    const connection = event.detail || event;  // 필수!
    handleSensorConnected(connection);
});

sdk.on('sensor-data', (event) => {
    const data = event.detail || event;  // 필수!
    processSensorData(data);
});

sdk.on('game-ready', (event) => {
    const gameInfo = event.detail || event;  // 필수!
    startGame();
});
```

### 3. 센서 데이터 활용 패턴

#### 기울기 센서 (Orientation) 처리
```javascript
function processSensorData(data) {
    if (data.data.orientation) {
        const { alpha, beta, gamma } = data.data.orientation;

        // alpha: 0-360° (나침반 방향)
        // beta: -180~180° (앞뒤 기울기)
        // gamma: -90~90° (좌우 기울기)

        // 게임 객체 이동
        player.velocity.x = gamma * sensitivity * 0.3;
        player.velocity.z = beta * sensitivity * 0.3;

        // 기울기 각도 표시
        updateOrientationDisplay(alpha, beta, gamma);
    }
}
```

#### 가속도 센서 (Acceleration) 처리
```javascript
function processSensorData(data) {
    if (data.data.acceleration) {
        const { x, y, z } = data.data.acceleration;

        // 가속도 크기 계산
        const magnitude = Math.sqrt(x*x + y*y + z*z);

        // 흔들기 감지
        if (magnitude > shakeThreshold) {
            triggerShakeAction();
            lastShakeTime = Date.now();
        }

        // 방향별 가속도 활용
        if (Math.abs(x) > tapThreshold) {
            handleHorizontalTap(x > 0 ? 'right' : 'left');
        }
    }
}
```

#### 회전 속도 (RotationRate) 처리
```javascript
function processSensorData(data) {
    if (data.data.rotationRate) {
        const { alpha, beta, gamma } = data.data.rotationRate;

        // 회전 속도 (degrees/second)
        // alpha: Z축 회전 (기기 평면 회전)
        // beta: X축 회전 (앞뒤 회전)
        // gamma: Y축 회전 (좌우 회전)

        // 스핀 동작 감지
        if (Math.abs(alpha) > spinThreshold) {
            triggerSpinAction(alpha > 0 ? 'clockwise' : 'counterclockwise');
        }
    }
}
```

### 4. 게임 상태 관리 패턴

#### 게임 루프 구조
```javascript
class GameLoop {
    constructor() {
        this.running = false;
        this.lastTime = 0;
        this.fps = 60;
        this.frameTime = 1000 / this.fps;
    }

    start() {
        this.running = true;
        this.lastTime = performance.now();
        this.loop();
    }

    loop() {
        if (!this.running) return;

        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastTime;

        if (deltaTime >= this.frameTime) {
            this.update(deltaTime);
            this.render();
            this.lastTime = currentTime;
        }

        requestAnimationFrame(() => this.loop());
    }

    update(deltaTime) {
        // 게임 로직 업데이트
        updateGameObjects(deltaTime);
        checkCollisions();
        updateUI();
    }

    render() {
        // 렌더링
        clearCanvas();
        drawGameObjects();
        drawUI();
    }
}
```

#### 점수 및 진행 상황 관리
```javascript
const gameStats = {
    score: 0,
    combo: 0,
    maxCombo: 0,
    startTime: null,
    gameTime: 0,
    targetsCollected: 0,
    totalTargets: 0
};

function updateScore(points, comboBonus = false) {
    if (comboBonus) {
        gameStats.combo++;
        points *= Math.min(gameStats.combo, 5); // 최대 5배
    } else {
        gameStats.combo = 0;
    }

    gameStats.score += points;
    gameStats.maxCombo = Math.max(gameStats.maxCombo, gameStats.combo);

    updateScoreDisplay();
}
```

### 5. UI 컴포넌트 패턴

#### 모달 시스템
```javascript
class Modal {
    constructor(id) {
        this.element = document.getElementById(id);
        this.isOpen = false;
    }

    show(content) {
        this.element.innerHTML = content;
        this.element.classList.add('show');
        this.isOpen = true;
    }

    hide() {
        this.element.classList.remove('show');
        this.isOpen = false;
    }
}

// 사용 예시
const sessionModal = new Modal('sessionModal');
const gameOverModal = new Modal('gameOverModal');
```

#### QR 코드 생성 및 표시
```javascript
async function displaySessionInfo(session) {
    const sessionCode = session.sessionCode;
    const sensorUrl = `${window.location.origin}/sensor.html?session=${sessionCode}`;

    // QR 코드 생성
    try {
        const qrContainer = await QRCodeGenerator.generateElement(sensorUrl, 200);
        document.getElementById('qr-container').appendChild(qrContainer);
    } catch (error) {
        console.error('QR 코드 생성 실패:', error);
    }

    // 세션 정보 표시
    document.getElementById('session-code').textContent = sessionCode;
    document.getElementById('sensor-url').textContent = sensorUrl;
}
```

### 6. 게임별 맞춤 패턴

#### Solo Game 패턴
```javascript
const soloGamePattern = {
    maxPlayers: 1,
    sensorId: 'sensor',

    init() {
        this.player = createPlayer();
        this.targets = [];
        this.obstacles = [];
        this.generateTargets();
    },

    processSensorData(data) {
        // 단일 센서 데이터 처리
        this.player.updateFromSensor(data.data);
    },

    update(deltaTime) {
        this.player.update(deltaTime);
        this.checkTargetCollisions();
        this.checkObstacleCollisions();
    }
};
```

#### Multi Game 패턴
```javascript
const multiGamePattern = {
    maxPlayers: 8,
    players: new Map(),

    init() {
        this.leaderboard = [];
        this.gameTimer = 60000; // 60초
    },

    onSensorConnected(connection) {
        // 새 플레이어 추가
        this.players.set(connection.sensorId, {
            id: connection.sensorId,
            position: this.getRandomStartPosition(),
            score: 0,
            color: this.getPlayerColor(connection.sensorId)
        });

        this.updatePlayerCount();
    },

    processSensorData(data) {
        // 플레이어별 개별 처리
        const player = this.players.get(data.sensorId);
        if (player) {
            player.updateFromSensor(data.data);
            this.updateLeaderboard();
        }
    }
};
```

## 🛠️ 게임 템플릿 (GAME_TEMPLATE.html)

### 템플릿 구조 분석
```html
<!-- 1. 메타데이터 및 스타일 -->
<head>
    <title>🎮 My Sensor Game</title>
    <!-- CSS 변수 시스템 -->
    <!-- 반응형 스타일 -->
    <!-- UI 컴포넌트 스타일 -->
</head>

<!-- 2. 게임 캔버스 -->
<canvas id="gameCanvas"></canvas>

<!-- 3. UI 오버레이 -->
<div class="game-ui">
    <!-- 점수 패널 (좌상단) -->
    <div class="ui-panel score-panel">
        <div class="score-title">점수</div>
        <div class="score-value" id="scoreValue">0</div>
    </div>

    <!-- 상태 패널 (우상단) -->
    <div class="ui-panel status-panel">
        <div class="status-indicator" id="connectionStatus">연결 대기</div>
    </div>
</div>

<!-- 4. 모달들 -->
<div id="sessionModal" class="modal">...</div>
<div id="gameOverModal" class="modal">...</div>

<!-- 5. 게임 로직 스크립트 -->
<script>
    // SessionSDK 초기화
    // 이벤트 처리
    // 게임 로직
</script>
```

### 템플릿 활용 가이드
1. **GAME_TEMPLATE.html 복사**
2. **게임 제목 및 ID 수정**
3. **게임별 CSS 변수 조정** (색상, 크기 등)
4. **캔버스 크기 및 UI 배치 조정**
5. **SessionSDK 설정** (gameId, gameType)
6. **센서 데이터 처리 로직 구현**
7. **게임별 고유 기능 추가**

## 🔧 개발 도구 및 유틸리티

### 1. 센서 디버깅
```javascript
// 센서 데이터 시각화
function debugSensorData(data) {
    console.table({
        'Orientation Alpha': data.orientation?.alpha?.toFixed(2) || 'N/A',
        'Orientation Beta': data.orientation?.beta?.toFixed(2) || 'N/A',
        'Orientation Gamma': data.orientation?.gamma?.toFixed(2) || 'N/A',
        'Acceleration X': data.acceleration?.x?.toFixed(2) || 'N/A',
        'Acceleration Y': data.acceleration?.y?.toFixed(2) || 'N/A',
        'Acceleration Z': data.acceleration?.z?.toFixed(2) || 'N/A'
    });
}
```

### 2. 성능 모니터링
```javascript
class PerformanceMonitor {
    constructor() {
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fps = 0;
    }

    update() {
        this.frameCount++;
        const currentTime = performance.now();

        if (currentTime - this.lastTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.lastTime = currentTime;

            // FPS 표시 업데이트
            document.getElementById('fps').textContent = `${this.fps} FPS`;
        }
    }
}
```

### 3. 게임 상태 저장/복원
```javascript
const gameState = {
    save() {
        const state = {
            score: gameStats.score,
            level: currentLevel,
            settings: gameSettings
        };
        localStorage.setItem('sensorGameState', JSON.stringify(state));
    },

    load() {
        const saved = localStorage.getItem('sensorGameState');
        if (saved) {
            const state = JSON.parse(saved);
            gameStats.score = state.score || 0;
            currentLevel = state.level || 1;
            gameSettings = { ...gameSettings, ...state.settings };
        }
    }
};
```

## 🚀 배포 및 테스트

### 게임 추가 체크리스트
- [ ] game.json 메타데이터 작성 완료
- [ ] index.html 구현 완료
- [ ] SessionSDK 초기화 및 이벤트 처리 구현
- [ ] 센서 데이터 처리 로직 구현
- [ ] UI 반응형 디자인 적용
- [ ] 오류 처리 및 예외 상황 대응
- [ ] 로컬 테스트 완료
- [ ] 모바일 센서 테스트 완료
- [ ] 성능 최적화 완료

### 디버깅 가이드
1. **연결 문제**: 브라우저 콘솔에서 WebSocket 연결 상태 확인
2. **센서 문제**: iOS에서 HTTPS 및 권한 설정 확인
3. **성능 문제**: 렌더링 최적화 및 메모리 누수 검사
4. **호환성 문제**: 다양한 모바일 기기에서 테스트

이 게임 구현 가이드는 기존 게임들의 패턴을 분석하여 새로운 게임 개발 시 참고할 수 있는 모든 정보를 제공합니다.