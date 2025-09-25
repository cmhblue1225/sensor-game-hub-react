// GameHub - Main Game Selection and Session Management Component
// Based on docs/01_TECHNICAL_DOCUMENTATION.md and docs/02_GAME_IMPLEMENTATION_GUIDE.md

import { useState } from 'react';
import { useGameStore, useSessionStore, useUIStore } from '../stores';

// Mock game data (will be replaced with AI system in Phase 4)
const MOCK_GAMES = [
  {
    id: 'ball-balance',
    title: '볼 밸런스',
    description: '기울기를 조절하여 공을 목표 지점으로 이동시키세요',
    difficulty: 'easy' as const,
    gameType: 'solo' as const,
    duration: 60,
    sensors: ['orientation'],
    icon: '⚽',
    category: 'balance'
  },
  {
    id: 'shake-collector',
    title: '셰이크 컬렉터',
    description: '흔들기로 아이템을 수집하고 점수를 획득하세요',
    difficulty: 'medium' as const,
    gameType: 'solo' as const,
    duration: 90,
    sensors: ['acceleration'],
    icon: '📱',
    category: 'action'
  },
  {
    id: 'dual-race',
    title: '듀얼 레이스',
    description: '2명의 플레이어가 경주하는 게임',
    difficulty: 'medium' as const,
    gameType: 'dual' as const,
    duration: 120,
    sensors: ['orientation', 'acceleration'],
    icon: '🏁',
    category: 'racing'
  },
  {
    id: 'multi-party',
    title: '멀티 파티',
    description: '최대 8명이 함께 즐기는 파티 게임',
    difficulty: 'hard' as const,
    gameType: 'multi' as const,
    duration: 180,
    sensors: ['orientation', 'acceleration', 'rotationRate'],
    icon: '🎉',
    category: 'party'
  }
];

export const GameHub = () => {
  const [selectedGame, setSelectedGame] = useState(MOCK_GAMES[0]);
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);

  // Store hooks
  const {
    initializeGame,
    gameState,
    isGameActive,
    canStartGame
  } = useGameStore();

  const {
    session,
    isSessionReady,
    connectedSensors,
    connected
  } = useSessionStore();

  const {
    addNotification,
    theme,
    setCurrentView
  } = useUIStore();

  // Mock socket connection for testing
  const mockSocket = { connected: false };

  // Handle game selection
  const handleGameSelect = (game: typeof MOCK_GAMES[0]) => {
    setSelectedGame(game);
    initializeGame(game.id, game.gameType, {
      enableSound: true,
      enableHaptic: true,
      difficulty: game.difficulty,
      theme: 'default'
    });

    addNotification({
      type: 'info',
      title: '게임 선택됨',
      message: `${game.title}가 선택되었습니다.`,
      duration: 2000
    });
  };

  // Handle session creation (mock for now)
  const handleCreateSession = async () => {
    try {
      setIsCreatingSession(true);

      // Mock session creation
      const mockSessionCode = Math.floor(1000 + Math.random() * 9000).toString();
      const mockSensorUrl = `http://localhost:5173/sensor?session=${mockSessionCode}`;

      setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(mockSensorUrl)}`);

      addNotification({
        type: 'success',
        title: '세션 생성됨 (테스트)',
        message: `세션 코드: ${mockSessionCode}`,
        duration: 5000
      });

      // Mock session object for display
      // This will be replaced with real session management in later phases

    } catch (error) {
      addNotification({
        type: 'error',
        title: '세션 생성 실패',
        message: '테스트 모드에서 세션을 생성할 수 없습니다.',
        duration: 5000
      });
    } finally {
      setIsCreatingSession(false);
    }
  };

  // Handle game start (mock for now)
  const handleStartGame = async () => {
    addNotification({
      type: 'info',
      title: '게임 시작 준비',
      message: `${selectedGame.title} 시작 준비 중... (Phase 4에서 구현 예정)`,
      duration: 3000
    });

    // Navigate to game canvas view
    setCurrentView('game-canvas');
  };

  // Get difficulty color
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-400';
      case 'medium': return 'text-yellow-400';
      case 'hard': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  // Get game type display
  const getGameTypeDisplay = (gameType: string) => {
    switch (gameType) {
      case 'solo': return '1인용';
      case 'dual': return '2인용';
      case 'multi': return '멀티(최대 8인)';
      default: return gameType;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-surface border-b border-border px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">
              🎮 게임 허브
            </h1>
            <p className="text-text-secondary mt-1">
              게임을 선택하고 친구들과 함께 플레이하세요
            </p>
          </div>

          {/* Connection Status */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${mockSocket.connected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-sm text-text-secondary">
                {mockSocket.connected ? '연결됨' : '테스트 모드'}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Game Selection */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold text-text-primary mb-4">
              🎯 게임 선택
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MOCK_GAMES.map((game) => (
                <div
                  key={game.id}
                  className={`card cursor-pointer transition-all duration-200 hover:scale-105 ${
                    selectedGame.id === game.id
                      ? 'ring-2 ring-accent bg-accent/10'
                      : 'hover:border-accent/50'
                  }`}
                  onClick={() => handleGameSelect(game)}
                >
                  <div className="flex items-start space-x-4">
                    <div className="text-4xl">{game.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-text-primary mb-2">
                        {game.title}
                      </h3>
                      <p className="text-text-secondary text-sm mb-3">
                        {game.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-xs">
                          <span className={`font-medium ${getDifficultyColor(game.difficulty)}`}>
                            {game.difficulty.toUpperCase()}
                          </span>
                          <span className="text-text-muted">
                            {getGameTypeDisplay(game.gameType)}
                          </span>
                          <span className="text-text-muted">
                            {game.duration}초
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Session Management */}
          <div className="space-y-6">
            {/* Selected Game Info */}
            <div className="card">
              <h3 className="text-lg font-semibold text-text-primary mb-4">
                선택된 게임
              </h3>

              <div className="flex items-center space-x-3 mb-4">
                <div className="text-3xl">{selectedGame.icon}</div>
                <div>
                  <h4 className="font-medium text-text-primary">
                    {selectedGame.title}
                  </h4>
                  <p className="text-sm text-text-secondary">
                    {getGameTypeDisplay(selectedGame.gameType)}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-secondary">난이도:</span>
                  <span className={getDifficultyColor(selectedGame.difficulty)}>
                    {selectedGame.difficulty}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">플레이 시간:</span>
                  <span className="text-text-primary">{selectedGame.duration}초</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">사용 센서:</span>
                  <span className="text-text-primary">{selectedGame.sensors.length}개</span>
                </div>
              </div>
            </div>

            {/* Session Control */}
            <div className="card">
              <h3 className="text-lg font-semibold text-text-primary mb-4">
                세션 관리
              </h3>

              {!session ? (
                <button
                  onClick={handleCreateSession}
                  disabled={isCreatingSession}
                  className="btn btn-primary w-full"
                >
                  {isCreatingSession ? '세션 생성중...' : '새 세션 생성 (테스트)'}
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-card rounded-lg">
                    <div className="text-center mb-2">
                      <h4 className="text-lg font-bold text-accent">
                        {session.code}
                      </h4>
                      <p className="text-sm text-text-secondary">세션 코드</p>
                    </div>

                    {qrCodeUrl && (
                      <div className="text-center mb-3">
                        <img
                          src={qrCodeUrl}
                          alt="QR Code"
                          className="mx-auto rounded-lg"
                        />
                        <p className="text-xs text-text-muted mt-2">
                          QR 코드로 센서 연결 (테스트)
                        </p>
                      </div>
                    )}

                    <div className="text-center text-sm">
                      <p className="text-text-secondary mb-1">
                        연결된 센서: <span className="text-accent font-medium">{connectedSensors.length}</span>
                      </p>
                      <p className="text-text-muted">
                        테스트 모드 - 실제 센서 연결은 Phase 4에서 구현됩니다
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleStartGame}
                    className="btn btn-accent w-full"
                  >
                    게임 시작! (테스트)
                  </button>

                  <p className="text-sm text-text-muted text-center">
                    현재 테스트 모드로 작동 중입니다
                  </p>
                </div>
              )}
            </div>

            {/* Debug Info */}
            {theme !== 'auto' && (
              <div className="card bg-card border-dashed border-2">
                <h4 className="text-sm font-medium text-text-primary mb-2">
                  🛠️ 디버그 정보
                </h4>
                <div className="text-xs text-text-muted space-y-1">
                  <div>소켓 연결: {mockSocket.connected ? '✅' : '❌ (테스트 모드)'}</div>
                  <div>게임 상태: {gameState}</div>
                  <div>세션 준비: {isSessionReady ? '✅' : '❌'}</div>
                  <div>게임 시작 가능: {canStartGame() ? '✅' : '❌'}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};