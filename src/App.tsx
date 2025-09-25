import { useState } from 'react'
import { useGameStore, useSessionStore, useUIStore } from './stores'
import { GameHub } from './components/GameHub'
import { SensorClient } from './components/SensorClient'

function App() {
  const [currentPage, setCurrentPage] = useState<'test' | 'gamehub' | 'sensor'>('test')
  const [count, setCount] = useState(0)

  // Test store access
  const { gameState, score, setGameType } = useGameStore()
  const { connected, getSensorCount } = useSessionStore()
  const { theme, addNotification, toggleTheme } = useUIStore()

  if (currentPage === 'gamehub') {
    return <GameHub />
  }

  if (currentPage === 'sensor') {
    return <SensorClient sessionCode="6878" playerName="테스트 플레이어" />
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-surface border-b border-slate-700 px-6 py-4">
        <h1 className="text-2xl font-bold text-text-primary">
          🎮 Sensor Game Hub React
        </h1>
        <p className="text-text-secondary mt-1">
          Modern React-based sensor game platform
        </p>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="card max-w-lg w-full text-center">
          <h2 className="text-3xl font-bold text-text-primary mb-4">
            🎯 Phase 2 Complete!
          </h2>

          <p className="text-text-secondary mb-8">
            핵심 시스템이 완료되었습니다: Socket.IO, 세션 관리, 센서 처리, 상태 관리
            <br />
            Zustand 스토어와 React 훅들이 통합되었습니다.
          </p>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setCount((count) => count + 1)}
                className="btn btn-primary"
              >
                카운터: {count}
              </button>

              <button
                onClick={() => toggleTheme()}
                className="btn btn-secondary"
              >
                테마: {theme}
              </button>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => setGameType('solo')}
                className="btn btn-outline w-full"
              >
                게임 타입 설정 (Solo)
              </button>

              <button
                onClick={() => addNotification({
                  type: 'success',
                  title: '테스트 알림',
                  message: 'Zustand 스토어가 정상 작동합니다!'
                })}
                className="btn btn-accent w-full"
              >
                알림 테스트
              </button>

              <button
                onClick={() => setCurrentPage('gamehub')}
                className="btn btn-primary w-full"
              >
                🎮 게임 허브로 이동
              </button>

              <button
                onClick={() => setCurrentPage('sensor')}
                className="btn btn-secondary w-full"
              >
                📱 센서 컨트롤러 테스트
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-card rounded-lg">
              <h3 className="text-lg font-semibold text-text-primary mb-2">
                ✅ Phase 2 완료
              </h3>
              <ul className="text-text-secondary text-sm space-y-1">
                <li>• Socket.IO 클라이언트 연동</li>
                <li>• 세션 관리 시스템</li>
                <li>• 센서 데이터 처리</li>
                <li>• Zustand 상태 관리</li>
                <li>• iOS 13+ 센서 권한</li>
              </ul>
            </div>

            <div className="p-4 bg-card rounded-lg">
              <h3 className="text-lg font-semibold text-text-primary mb-2">
                📊 현재 상태
              </h3>
              <ul className="text-text-secondary text-sm space-y-1">
                <li>• 게임 상태: <span className="text-accent">{gameState}</span></li>
                <li>• 점수: <span className="text-accent">{score}</span></li>
                <li>• 연결됨: <span className="text-accent">{connected ? '🟢' : '🔴'}</span></li>
                <li>• 센서 수: <span className="text-accent">{getSensorCount()}</span></li>
                <li>• 테마: <span className="text-accent">{theme}</span></li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-slate-700 px-6 py-4 text-center">
        <p className="text-text-muted text-sm">
          Sensor Game Hub v6.0 → React 변환 프로젝트
        </p>
      </footer>
    </div>
  )
}

export default App