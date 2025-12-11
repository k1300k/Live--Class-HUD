import { useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'

/**
 * 주기적으로 heartbeat를 전송하여 사용자가 활성 상태임을 알립니다.
 */
export function useHeartbeat(participantId: string | null, intervalMs: number = 30000) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!participantId) return

    const sendHeartbeat = async () => {
      await (supabase as any)
        .from('participants')
        .update({ last_heartbeat: new Date().toISOString() })
        .eq('id', participantId)
    }

    // 즉시 한 번 실행
    sendHeartbeat()

    // 주기적으로 실행
    intervalRef.current = setInterval(sendHeartbeat, intervalMs)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [participantId, intervalMs])
}

