'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { supabase } from '@/lib/supabase'
import { generateRoomCode, getUserId } from '@/lib/client-utils'
import { useUserStore } from '@/lib/store'
import { getSupabaseErrorMessage, checkSupabaseConnection } from '@/lib/supabase-check'
import { SupabaseWarning } from '@/components/SupabaseWarning'
import { Video, Users } from 'lucide-react'

export default function HomePage() {
  const router = useRouter()
  const setUser = useUserStore((state) => state.setUser)
  
  const [nickname, setNickname] = useState('')
  const [roomCode, setRoomCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [supabaseStatus, setSupabaseStatus] = useState(checkSupabaseConnection())

  // Supabase 설정 상태 확인
  useEffect(() => {
    setSupabaseStatus(checkSupabaseConnection())
  }, [])

  const handleCreateRoom = async () => {
    if (!nickname.trim()) {
      setError('닉네임을 입력해주세요')
      return
    }

    // Supabase 설정 확인
    const status = checkSupabaseConnection()
    if (!status.isConfigured) {
      setError(status.message)
      return
    }

    setLoading(true)
    setError('')

    try {
      const userId = getUserId()
      const newRoomCode = generateRoomCode()

      // 방 생성
      const { data: room, error: roomError } = await (supabase as any)
        .from('rooms')
        // @ts-ignore - Supabase 타입 추론 문제 (실제 실행 시에는 정상 작동)
        .insert({
          room_code: newRoomCode,
          host_id: userId,
          is_active: true,
        })
        .select()
        .single()

      if (roomError) throw roomError
      if (!room) throw new Error('방 생성에 실패했습니다.')

      // 강사를 참여자로 추가
      const { error: participantError } = await (supabase as any)
        .from('participants')
        // @ts-ignore - Supabase 타입 추론 문제 (실제 실행 시에는 정상 작동)
        .insert({
          // @ts-ignore
          room_id: room.id,
          nickname: nickname.trim(),
          status: 'green',
        })

      if (participantError) throw participantError

      // 사용자 정보 저장
      setUser(userId, nickname.trim(), newRoomCode, true)

      // 강의실로 이동
      router.push(`/${newRoomCode}`)
    } catch (err: any) {
      console.error('Failed to create room:', err)
      const errorMessage = getSupabaseErrorMessage(err)
      setError(errorMessage || '방 생성에 실패했습니다. 다시 시도해주세요.')
    } finally {
      setLoading(false)
    }
  }

  const handleJoinRoom = async () => {
    if (!nickname.trim()) {
      setError('닉네임을 입력해주세요')
      return
    }

    if (!roomCode.trim()) {
      setError('방 코드를 입력해주세요')
      return
    }

    // Supabase 설정 확인
    const status = checkSupabaseConnection()
    if (!status.isConfigured) {
      setError(status.message)
      return
    }

    setLoading(true)
    setError('')

    try {
      const userId = getUserId()
      const upperRoomCode = roomCode.trim().toUpperCase()

      // 방 존재 여부 확인
      const { data: room, error: roomError } = await (supabase as any)
        .from('rooms')
        .select()
        .eq('room_code', upperRoomCode)
        .eq('is_active', true)
        .single()

      if (roomError || !room) {
        setError('존재하지 않는 방 코드입니다')
        return
      }

      // 참여자로 추가
      const { error: participantError } = await (supabase as any)
        .from('participants')
        // @ts-ignore - Supabase 타입 추론 문제 (실제 실행 시에는 정상 작동)
        .insert({
          // @ts-ignore
          room_id: room.id,
          nickname: nickname.trim(),
          status: 'green',
        })

      if (participantError) throw participantError

      // 사용자 정보 저장
      setUser(userId, nickname.trim(), upperRoomCode, false)

      // 강의실로 이동
      router.push(`/${upperRoomCode}`)
    } catch (err: any) {
      console.error('Failed to join room:', err)
      const errorMessage = getSupabaseErrorMessage(err)
      
      // 방이 존재하지 않는 경우와 다른 에러 구분
      if (err?.code === 'PGRST116' || err?.message?.includes('No rows')) {
        setError('존재하지 않는 방 코드입니다. 방 코드를 확인해주세요.')
      } else {
        setError(errorMessage || '방 입장에 실패했습니다. 다시 시도해주세요.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-8">
        {/* 헤더 */}
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-bold text-gray-900">Class-Sync</h1>
          <p className="text-xl text-gray-600">
            실시간 강의 인터랙션 플랫폼
          </p>
          <p className="text-sm text-gray-500">
            로그인 없이 닉네임만으로 3초 안에 입장하세요
          </p>
        </div>

        {/* 닉네임 입력 */}
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>닉네임 설정</CardTitle>
            <CardDescription>강의실에서 사용할 닉네임을 입력하세요</CardDescription>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="닉네임 (예: 홍길동)"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
            />
          </CardContent>
        </Card>

        {/* 방 생성 / 입장 카드 */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* 방 만들기 */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Video className="w-6 h-6 text-blue-600" />
                <CardTitle>방 만들기</CardTitle>
              </div>
              <CardDescription>
                새로운 강의실을 생성하고 강사로 입장합니다
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={handleCreateRoom}
                disabled={loading}
                className="w-full"
                size="lg"
              >
                {loading ? '생성 중...' : '강의실 만들기'}
              </Button>
            </CardContent>
          </Card>

          {/* 방 입장 */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Users className="w-6 h-6 text-green-600" />
                <CardTitle>방 입장</CardTitle>
              </div>
              <CardDescription>
                방 코드를 입력하여 강의실에 입장합니다
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="방 코드 (예: AB12)"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={4}
              />
              <Button
                onClick={handleJoinRoom}
                disabled={loading}
                variant="secondary"
                className="w-full"
                size="lg"
              >
                {loading ? '입장 중...' : '입장하기'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Supabase 설정 경고 */}
        {!supabaseStatus.isConfigured && (
          <div className="max-w-4xl mx-auto">
            <SupabaseWarning
              message={supabaseStatus.message}
              hasPlaceholder={supabaseStatus.hasPlaceholder}
            />
          </div>
        )}

        {/* 에러 메시지 */}
        {error && (
          <div className="max-w-md mx-auto">
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              <div className="flex items-start gap-3">
                <span className="text-red-500 text-xl">⚠️</span>
                <div className="flex-1">
                  <p className="font-semibold mb-2">오류 발생</p>
                  <p className="text-sm leading-relaxed">{error}</p>
                  {error.includes('Supabase') && (
                    <div className="mt-3 pt-3 border-t border-red-200">
                      <p className="text-xs text-red-600">
                        💡 <code className="bg-red-100 px-1 rounded">.env.local</code> 파일을 확인하고 실제 Supabase 값을 입력해주세요.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 기능 소개 */}
        <div className="grid md:grid-cols-3 gap-4 mt-12">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">🚦 실시간 신호등</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-600">
              이해도를 색깔로 표현하여 실시간으로 공유하세요
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">⚡ 집중 확인</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-600">
              강사가 집중도를 체크하는 미니 게임을 진행할 수 있어요
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">💭 익명 질문</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-600">
              부담 없이 익명으로 질문하고 좋아요를 눌러보세요
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

