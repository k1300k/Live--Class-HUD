'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { supabase } from '@/lib/supabase'
import { useUserStore, useFocusCheckStore } from '@/lib/store'
import { useParticipantsRealtime, useStickiesRealtime, useRoomEventsRealtime } from '@/lib/hooks/useRealtime'
import { useHeartbeat } from '@/lib/hooks/useHeartbeat'
import { getSupabaseErrorMessage } from '@/lib/supabase-check'
import { TrafficLight } from './_components/TrafficLight'
import { StatsChart } from './_components/StatsChart'
import { FocusModal } from './_components/FocusModal'
import { StickyBoard } from './_components/StickyBoard'
import { LogOut, Zap, Copy, Check, AlertCircle } from 'lucide-react'

export default function RoomPage() {
  const params = useParams()
  const router = useRouter()
  const roomCode = params.roomCode as string

  const { userId, nickname, isHost, clearUser } = useUserStore()
  const { setFocusCheck } = useFocusCheckStore()
  
  const [roomId, setRoomId] = useState<string | null>(null)
  const [participantId, setParticipantId] = useState<string | null>(null)
  const [currentStatus, setCurrentStatus] = useState<'green' | 'yellow' | 'red'>('green')
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 초기 로드 및 참여자 설정
  useEffect(() => {
    const initRoom = async () => {
      if (!roomCode) return

      try {
        // 방 정보 가져오기
        const { data: room, error: roomError } = await (supabase as any)
          .from('rooms')
          .select('*')
          .eq('room_code', roomCode.toUpperCase())
          .eq('is_active', true)
          .single()

        if (roomError) {
          const errorMessage = getSupabaseErrorMessage(roomError)
          setError(errorMessage || '방 정보를 불러올 수 없습니다.')
          setTimeout(() => {
            router.push('/')
          }, 3000)
          return
        }

        if (!room) {
          setError('존재하지 않는 방입니다.')
          setTimeout(() => {
            router.push('/')
          }, 3000)
          return
        }

        setRoomId(room.id)

        // 현재 사용자의 참여자 정보 가져오기
        if (nickname) {
          const { data: participant } = await (supabase as any)
            .from('participants')
            .select('*')
            .eq('room_id', room.id)
            .eq('nickname', nickname)
            .order('last_heartbeat', { ascending: false })
            .limit(1)
            .single()

          if (participant) {
            setParticipantId(participant.id)
            setCurrentStatus(participant.status)
          }
        }
      } catch (err: any) {
        console.error('Failed to initialize room:', err)
        const errorMessage = getSupabaseErrorMessage(err)
        setError(errorMessage || '방 초기화에 실패했습니다.')
      } finally {
        setLoading(false)
      }
    }

    initRoom()
  }, [roomCode, nickname, router])

  // 실시간 구독 설정
  useParticipantsRealtime(roomId || '')
  useStickiesRealtime(roomId || '')
  
  // Heartbeat 전송
  useHeartbeat(participantId)

  // 집중 확인 이벤트 구독
  const handleFocusCheckEvent = useCallback((event: string) => {
    if (event === 'focus_check') {
      setFocusCheck(true, Date.now())
    }
  }, [setFocusCheck])

  useRoomEventsRealtime(roomId || '', handleFocusCheckEvent)

  // 집중 확인 시작 (강사 전용)
  const handleStartFocusCheck = async () => {
    if (!roomId || !isHost) return

    try {
      const { error } = await (supabase as any)
        .from('rooms')
        .update({ event_trigger: 'focus_check' })
        .eq('id', roomId)

      if (error) throw error

      // 강사 자신도 모달 표시
      setFocusCheck(true, Date.now())

      // 이벤트 트리거 초기화 (다음 이벤트를 위해)
      setTimeout(async () => {
        await (supabase as any)
          .from('rooms')
          .update({ event_trigger: null })
          .eq('id', roomId)
      }, 6000)
    } catch (err: any) {
      console.error('Failed to start focus check:', err)
      const errorMessage = getSupabaseErrorMessage(err)
      alert(`집중 확인 시작 실패: ${errorMessage}`)
    }
  }

  // 집중 확인 응답 처리
  const handleFocusResponse = async (success: boolean) => {
    if (!participantId) return

    try {
      const { data: participant } = await (supabase as any)
        .from('participants')
        .select('focus_score')
        .eq('id', participantId)
        .single()

      if (participant) {
        const newScore = success
          ? Math.min(100, participant.focus_score + 5)
          : Math.max(0, participant.focus_score - 10)

        await (supabase as any)
          .from('participants')
          .update({ focus_score: newScore })
          .eq('id', participantId)
      }
    } catch (err: any) {
      console.error('Failed to update focus score:', err)
      // 집중 점수 업데이트 실패는 조용히 처리 (사용자 경험 방해 최소화)
    }
  }

  // 방 코드 복사
  const handleCopyRoomCode = () => {
    navigator.clipboard.writeText(roomCode.toUpperCase())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // 나가기
  const handleLeave = async () => {
    try {
      if (participantId) {
        await (supabase as any).from('participants').delete().eq('id', participantId)
      }
    } catch (err) {
      console.error('Failed to remove participant:', err)
      // 나가기 실패해도 계속 진행
    } finally {
      clearUser()
      router.push('/')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600">강의실에 입장 중...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-red-900 mb-2">오류 발생</h2>
            <p className="text-red-700 mb-4">{error}</p>
            <p className="text-sm text-red-600 mb-4">
              잠시 후 메인 페이지로 이동합니다...
            </p>
            <Button onClick={() => router.push('/')} variant="outline">
              메인으로 돌아가기
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Class-Sync</h1>
              <p className="text-sm text-gray-600">
                {nickname}님 • {isHost ? '강사' : '학생'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* 방 코드 */}
              <Button
                variant="outline"
                onClick={handleCopyRoomCode}
                className="flex items-center gap-2"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-green-600" />
                    <span>복사됨!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span className="font-mono font-bold">
                      {roomCode.toUpperCase()}
                    </span>
                  </>
                )}
              </Button>

              {/* 집중 확인 버튼 (강사만) */}
              {isHost && (
                <Button onClick={handleStartFocusCheck} className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  집중 확인
                </Button>
              )}

              {/* 나가기 */}
              <Button variant="ghost" onClick={handleLeave}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* 왼쪽: 통계 (강사만) + 공지 */}
          <div className="lg:col-span-1 space-y-6">
            {isHost && <StatsChart />}
            
            <Card>
              <CardHeader>
                <CardTitle>안내</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-gray-600">
                <p>🚦 우측 하단의 신호등으로 이해도를 표현하세요</p>
                <p>💭 익명으로 자유롭게 질문하세요</p>
                <p>👍 좋은 질문에 좋아요를 눌러주세요</p>
                {isHost && (
                  <p className="text-blue-600 font-semibold">
                    ⚡ 집중 확인 버튼으로 학생들의 집중도를 체크하세요
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* 오른쪽: 질문 보드 */}
          <div className="lg:col-span-2">
            <StickyBoard roomId={roomId || ''} />
          </div>
        </div>
      </main>

      {/* 신호등 (학생만 또는 강사도 사용 가능) */}
      {participantId && (
        <TrafficLight participantId={participantId} currentStatus={currentStatus} />
      )}

      {/* 집중 확인 모달 */}
      <FocusModal onResponse={handleFocusResponse} />
    </div>
  )
}

