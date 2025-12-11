import { useEffect } from 'react'
import { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { useRoomStore } from '@/lib/store'
import type { Participant, Sticky } from '@/types/database'

/**
 * Participants 테이블의 실시간 변경사항을 구독합니다.
 */
export function useParticipantsRealtime(roomId: string) {
  const { addParticipant, updateParticipant, removeParticipant } = useRoomStore()

  useEffect(() => {
    if (!roomId) return

    let channel: RealtimeChannel

    const setupSubscription = async () => {
      // 초기 데이터 로드
      const { data: initialData } = await (supabase as any)
        .from('participants')
        .select('*')
        .eq('room_id', roomId)

      if (initialData) {
        useRoomStore.setState({ participants: initialData as Participant[] })
      }

      // 실시간 구독 설정
      channel = supabase
        .channel(`participants-${roomId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'participants',
            filter: `room_id=eq.${roomId}`,
          },
          (payload) => {
            addParticipant(payload.new as Participant)
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'participants',
            filter: `room_id=eq.${roomId}`,
          },
          (payload) => {
            const updated = payload.new as Participant
            updateParticipant(updated.id, updated)
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'DELETE',
            schema: 'public',
            table: 'participants',
            filter: `room_id=eq.${roomId}`,
          },
          (payload) => {
            removeParticipant((payload.old as Participant).id)
          }
        )
        .subscribe()
    }

    setupSubscription()

    return () => {
      if (channel) {
        supabase.removeChannel(channel)
      }
    }
  }, [roomId, addParticipant, updateParticipant, removeParticipant])
}

/**
 * Stickies 테이블의 실시간 변경사항을 구독합니다.
 */
export function useStickiesRealtime(roomId: string) {
  const { addSticky, updateSticky, removeSticky } = useRoomStore()

  useEffect(() => {
    if (!roomId) return

    let channel: RealtimeChannel

    const setupSubscription = async () => {
      // 초기 데이터 로드
      const { data: initialData } = await (supabase as any)
        .from('stickies')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: false })

      if (initialData) {
        useRoomStore.setState({ stickies: initialData as Sticky[] })
      }

      // 실시간 구독 설정
      channel = supabase
        .channel(`stickies-${roomId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'stickies',
            filter: `room_id=eq.${roomId}`,
          },
          (payload) => {
            addSticky(payload.new as Sticky)
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'stickies',
            filter: `room_id=eq.${roomId}`,
          },
          (payload) => {
            const updated = payload.new as Sticky
            updateSticky(updated.id, updated)
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'DELETE',
            schema: 'public',
            table: 'stickies',
            filter: `room_id=eq.${roomId}`,
          },
          (payload) => {
            removeSticky((payload.old as Sticky).id)
          }
        )
        .subscribe()
    }

    setupSubscription()

    return () => {
      if (channel) {
        supabase.removeChannel(channel)
      }
    }
  }, [roomId, addSticky, updateSticky, removeSticky])
}

/**
 * Rooms 테이블의 event_trigger 변경사항을 구독합니다. (집중 확인용)
 */
export function useRoomEventsRealtime(roomId: string, onEventTrigger: (event: string) => void) {
  useEffect(() => {
    if (!roomId) return

    let channel: RealtimeChannel

    const setupSubscription = () => {
      channel = supabase
        .channel(`room-events-${roomId}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'rooms',
            filter: `id=eq.${roomId}`,
          },
          (payload) => {
            const room = payload.new as any
            if (room.event_trigger) {
              onEventTrigger(room.event_trigger)
            }
          }
        )
        .subscribe()
    }

    setupSubscription()

    return () => {
      if (channel) {
        supabase.removeChannel(channel)
      }
    }
  }, [roomId, onEventTrigger])
}

