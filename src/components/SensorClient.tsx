// SensorClient - Mobile Sensor Controller Component
// Based on docs/02_GAME_IMPLEMENTATION_GUIDE.md

import { useState, useEffect } from 'react';
import { useSensor } from '../hooks/useSensor';
import { useUIStore } from '../stores';

interface SensorClientProps {
  sessionCode?: string;
  playerName?: string;
  onConnectionChange?: (connected: boolean) => void;
}

export const SensorClient = ({
  sessionCode: propSessionCode,
  playerName = '플레이어',
  onConnectionChange
}: SensorClientProps) => {
  // Get session code from URL params if not provided as prop
  const urlParams = new URLSearchParams(window.location.search);
  const sessionCode = propSessionCode || urlParams.get('session') || '';

  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [playerColor, setPlayerColor] = useState('#3B82F6');

  // UI Store
  const { addNotification, theme } = useUIStore();

  // Sensor Hook with iOS 13+ support
  const sensorHook = useSensor({
    throttle: 50, // 50ms as per docs requirement
    sensitivity: 1,
    enableOrientation: true,
    enableMotion: true,
    enableRotationRate: true,
    debug: true,
    mockMode: false // Use real sensors when available
  });

  const {
    sensorData,
    permission,
    active: sensorActive,
    supported: sensorSupported,
    error: sensorError,
    gestures,
    requestPermission,
    startSensorCollection,
    stopSensorCollection,
    calibrate
  } = sensorHook;

  // Random player colors
  const PLAYER_COLORS = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B',
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
  ];

  // Initialize player color
  useEffect(() => {
    const randomColor = PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)];
    setPlayerColor(randomColor);
  }, []);

  // Handle connection to game session
  const handleConnect = async () => {
    if (!sessionCode) {
      addNotification({
        type: 'error',
        title: '세션 코드 없음',
        message: '올바른 세션 코드를 입력해주세요.',
        duration: 3000
      });
      return;
    }

    setIsConnecting(true);
    setConnectionStatus('connecting');

    try {
      // Request sensor permissions first
      if (!permission.granted) {
        addNotification({
          type: 'info',
          title: '센서 권한 요청',
          message: '센서 사용을 위해 권한이 필요합니다.',
          duration: 3000
        });

        const permissionResult = await requestPermission();

        if (!permissionResult.granted) {
          throw new Error('센서 권한이 거부되었습니다.');
        }
      }

      // Start sensor collection
      await startSensorCollection();

      // Mock connection success (real socket connection will be implemented in Phase 4)
      setTimeout(() => {
        setConnectionStatus('connected');
        onConnectionChange?.(true);

        addNotification({
          type: 'success',
          title: '연결 완료!',
          message: `세션 ${sessionCode}에 성공적으로 연결되었습니다.`,
          duration: 5000
        });

        setIsConnecting(false);
      }, 1500);

    } catch (error) {
      setConnectionStatus('disconnected');
      onConnectionChange?.(false);

      addNotification({
        type: 'error',
        title: '연결 실패',
        message: error instanceof Error ? error.message : '연결에 실패했습니다.',
        duration: 5000
      });

      setIsConnecting(false);
    }
  };

  // Handle disconnection
  const handleDisconnect = () => {
    stopSensorCollection();
    setConnectionStatus('disconnected');
    onConnectionChange?.(false);

    addNotification({
      type: 'info',
      title: '연결 종료',
      message: '세션 연결이 종료되었습니다.',
      duration: 3000
    });
  };

  // Get connection status display
  const getConnectionDisplay = () => {
    switch (connectionStatus) {
      case 'connecting':
        return { text: '연결 중...', color: 'text-yellow-400', bg: 'bg-yellow-500' };
      case 'connected':
        return { text: '연결됨', color: 'text-green-400', bg: 'bg-green-500' };
      default:
        return { text: '연결 안됨', color: 'text-red-400', bg: 'bg-red-500' };
    }
  };

  const connectionDisplay = getConnectionDisplay();

  // Format sensor data for display
  const formatSensorValue = (value: number) => value.toFixed(2);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-surface border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-text-primary">
              🎮 센서 컨트롤러
            </h1>
            <p className="text-sm text-text-secondary">
              {sessionCode ? `세션: ${sessionCode}` : '세션 코드를 입력하세요'}
            </p>
          </div>

          {/* Connection Status */}
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${connectionDisplay.bg}`} />
            <span className={`text-sm ${connectionDisplay.color}`}>
              {connectionDisplay.text}
            </span>
          </div>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* Player Info */}
        <div className="card">
          <div className="flex items-center space-x-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
              style={{ backgroundColor: playerColor }}
            >
              {playerName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">{playerName}</h3>
              <p className="text-sm text-text-secondary">
                {sensorSupported ? '센서 지원됨' : '센서 미지원'}
              </p>
            </div>
          </div>
        </div>

        {/* Connection Control */}
        <div className="card">
          <h3 className="font-semibold text-text-primary mb-3">연결 제어</h3>

          {connectionStatus === 'disconnected' ? (
            <button
              onClick={handleConnect}
              disabled={isConnecting || !sessionCode || !sensorSupported}
              className="btn btn-primary w-full"
            >
              {isConnecting ? '연결 중...' : '게임 세션에 연결'}
            </button>
          ) : (
            <button
              onClick={handleDisconnect}
              className="btn btn-secondary w-full"
            >
              연결 끊기
            </button>
          )}

          {!sessionCode && (
            <p className="text-sm text-text-muted mt-2 text-center">
              올바른 QR 코드를 스캔하거나 URL을 통해 접속하세요
            </p>
          )}

          {!sensorSupported && (
            <p className="text-sm text-red-400 mt-2 text-center">
              ⚠️ 이 디바이스는 센서를 지원하지 않습니다
            </p>
          )}
        </div>

        {/* Sensor Status */}
        {sensorSupported && (
          <div className="card">
            <h3 className="font-semibold text-text-primary mb-3">센서 상태</h3>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-text-secondary">권한:</span>
                <span className={`ml-2 ${permission.granted ? 'text-green-400' : 'text-red-400'}`}>
                  {permission.granted ? '허용됨' : permission.denied ? '거부됨' : '대기중'}
                </span>
              </div>
              <div>
                <span className="text-text-secondary">활성:</span>
                <span className={`ml-2 ${sensorActive ? 'text-green-400' : 'text-gray-400'}`}>
                  {sensorActive ? '활성' : '비활성'}
                </span>
              </div>
            </div>

            {sensorError && (
              <p className="text-sm text-red-400 mt-2">
                ⚠️ {sensorError}
              </p>
            )}

            {sensorActive && (
              <button
                onClick={calibrate}
                className="btn btn-outline mt-3 w-full"
              >
                🎯 센서 보정
              </button>
            )}
          </div>
        )}

        {/* Live Sensor Data */}
        {sensorActive && connectionStatus === 'connected' && (
          <div className="space-y-4">
            {/* Orientation Data */}
            {sensorData.orientation && (
              <div className="card">
                <h4 className="font-medium text-text-primary mb-2">🧭 방향 센서</h4>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="text-center">
                    <div className="text-text-secondary">Alpha</div>
                    <div className="text-accent font-mono">
                      {formatSensorValue(sensorData.orientation.alpha)}°
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-text-secondary">Beta</div>
                    <div className="text-accent font-mono">
                      {formatSensorValue(sensorData.orientation.beta)}°
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-text-secondary">Gamma</div>
                    <div className="text-accent font-mono">
                      {formatSensorValue(sensorData.orientation.gamma)}°
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Acceleration Data */}
            {sensorData.acceleration && (
              <div className="card">
                <h4 className="font-medium text-text-primary mb-2">🏃‍♂️ 가속도 센서</h4>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="text-center">
                    <div className="text-text-secondary">X축</div>
                    <div className="text-accent font-mono">
                      {formatSensorValue(sensorData.acceleration.x)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-text-secondary">Y축</div>
                    <div className="text-accent font-mono">
                      {formatSensorValue(sensorData.acceleration.y)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-text-secondary">Z축</div>
                    <div className="text-accent font-mono">
                      {formatSensorValue(sensorData.acceleration.z)}
                    </div>
                  </div>
                </div>

                <div className="mt-2 text-center">
                  <span className="text-text-secondary text-sm">크기: </span>
                  <span className="text-accent font-mono">
                    {formatSensorValue(gestures.magnitude)}
                  </span>
                </div>
              </div>
            )}

            {/* Gesture Detection */}
            <div className="card">
              <h4 className="font-medium text-text-primary mb-2">✋ 제스처 감지</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className={`p-3 rounded-lg text-center ${gestures.shake ? 'bg-accent text-white' : 'bg-card'}`}>
                  <div className="text-2xl mb-1">📳</div>
                  <div className="text-sm">흔들기</div>
                </div>
                <div className={`p-3 rounded-lg text-center ${gestures.tap.detected ? 'bg-accent text-white' : 'bg-card'}`}>
                  <div className="text-2xl mb-1">👆</div>
                  <div className="text-sm">
                    탭 {gestures.tap.direction && `(${gestures.tap.direction})`}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="card border-dashed border-2">
          <h4 className="font-medium text-text-primary mb-2">💡 사용법</h4>
          <ul className="text-sm text-text-secondary space-y-1">
            <li>1. QR 코드를 스캔하거나 링크를 클릭하세요</li>
            <li>2. "게임 세션에 연결" 버튼을 누르세요</li>
            <li>3. 센서 권한을 허용하세요 (iOS 13+에서 필요)</li>
            <li>4. 디바이스를 움직여 게임을 제어하세요</li>
          </ul>
        </div>

        {/* Debug Info */}
        {theme !== 'auto' && connectionStatus === 'connected' && (
          <div className="card bg-card border-dashed border-2">
            <h4 className="text-sm font-medium text-text-primary mb-2">
              🛠️ 디버그 정보
            </h4>
            <div className="text-xs text-text-muted space-y-1">
              <div>세션 코드: {sessionCode}</div>
              <div>플레이어 색상: {playerColor}</div>
              <div>센서 지원: {sensorSupported ? '✅' : '❌'}</div>
              <div>권한 상태: {permission.granted ? '허용' : permission.denied ? '거부' : '대기'}</div>
              <div>센서 활성: {sensorActive ? '✅' : '❌'}</div>
              <div>마지막 업데이트: {new Date().toLocaleTimeString()}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};