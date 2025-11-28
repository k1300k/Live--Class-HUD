/**
 * Zustand 스토어 테스트
 */

import { useUserStore, useRoomStore, useFocusCheckStore } from '@/lib/store'
import type { Participant, Sticky } from '@/types/database'

describe('useUserStore', () => {
  beforeEach(() => {
    // 각 테스트 전에 스토어 초기화
    useUserStore.setState({
      userId: null,
      nickname: null,
      roomCode: null,
      isHost: false,
    })
  })

  it('should initialize with null values', () => {
    const state = useUserStore.getState()
    expect(state.userId).toBeNull()
    expect(state.nickname).toBeNull()
    expect(state.roomCode).toBeNull()
    expect(state.isHost).toBe(false)
  })

  it('should set user data correctly', () => {
    const { setUser } = useUserStore.getState()
    setUser('user123', '홍길동', 'AB12', true)

    const state = useUserStore.getState()
    expect(state.userId).toBe('user123')
    expect(state.nickname).toBe('홍길동')
    expect(state.roomCode).toBe('AB12')
    expect(state.isHost).toBe(true)
  })

  it('should clear user data', () => {
    const { setUser, clearUser } = useUserStore.getState()
    
    // 먼저 데이터 설정
    setUser('user123', '홍길동', 'AB12', true)
    
    // 데이터 삭제
    clearUser()

    const state = useUserStore.getState()
    expect(state.userId).toBeNull()
    expect(state.nickname).toBeNull()
    expect(state.roomCode).toBeNull()
    expect(state.isHost).toBe(false)
  })
})

describe('useRoomStore', () => {
  beforeEach(() => {
    useRoomStore.setState({
      participants: [],
      stickies: [],
    })
  })

  describe('Participants management', () => {
    const mockParticipant: Participant = {
      id: 'p1',
      room_id: 'room1',
      nickname: '참여자1',
      status: 'green',
      last_heartbeat: new Date().toISOString(),
      focus_score: 100,
    }

    it('should add participant', () => {
      const { addParticipant } = useRoomStore.getState()
      addParticipant(mockParticipant)

      const state = useRoomStore.getState()
      expect(state.participants).toHaveLength(1)
      expect(state.participants[0]).toEqual(mockParticipant)
    })

    it('should update participant', () => {
      const { addParticipant, updateParticipant } = useRoomStore.getState()
      addParticipant(mockParticipant)
      
      updateParticipant('p1', { status: 'red', focus_score: 90 })

      const state = useRoomStore.getState()
      expect(state.participants[0].status).toBe('red')
      expect(state.participants[0].focus_score).toBe(90)
      expect(state.participants[0].nickname).toBe('참여자1') // 다른 필드는 유지
    })

    it('should remove participant', () => {
      const { addParticipant, removeParticipant } = useRoomStore.getState()
      addParticipant(mockParticipant)
      
      removeParticipant('p1')

      const state = useRoomStore.getState()
      expect(state.participants).toHaveLength(0)
    })

    it('should set participants list', () => {
      const participants: Participant[] = [
        { ...mockParticipant, id: 'p1', nickname: '참여자1' },
        { ...mockParticipant, id: 'p2', nickname: '참여자2' },
      ]

      const { setParticipants } = useRoomStore.getState()
      setParticipants(participants)

      const state = useRoomStore.getState()
      expect(state.participants).toHaveLength(2)
    })
  })

  describe('Stickies management', () => {
    const mockSticky: Sticky = {
      id: 's1',
      room_id: 'room1',
      content: '질문입니다',
      category: 'question',
      x_position: 0,
      y_position: 0,
      likes: 0,
      created_at: new Date().toISOString(),
    }

    it('should add sticky', () => {
      const { addSticky } = useRoomStore.getState()
      addSticky(mockSticky)

      const state = useRoomStore.getState()
      expect(state.stickies).toHaveLength(1)
      expect(state.stickies[0]).toEqual(mockSticky)
    })

    it('should update sticky', () => {
      const { addSticky, updateSticky } = useRoomStore.getState()
      addSticky(mockSticky)
      
      updateSticky('s1', { likes: 5 })

      const state = useRoomStore.getState()
      expect(state.stickies[0].likes).toBe(5)
      expect(state.stickies[0].content).toBe('질문입니다') // 다른 필드는 유지
    })

    it('should remove sticky', () => {
      const { addSticky, removeSticky } = useRoomStore.getState()
      addSticky(mockSticky)
      
      removeSticky('s1')

      const state = useRoomStore.getState()
      expect(state.stickies).toHaveLength(0)
    })

    it('should set stickies list', () => {
      const stickies: Sticky[] = [
        { ...mockSticky, id: 's1', content: '질문1' },
        { ...mockSticky, id: 's2', content: '질문2' },
      ]

      const { setStickies } = useRoomStore.getState()
      setStickies(stickies)

      const state = useRoomStore.getState()
      expect(state.stickies).toHaveLength(2)
    })
  })
})

describe('useFocusCheckStore', () => {
  beforeEach(() => {
    useFocusCheckStore.setState({
      isActive: false,
      startTime: null,
    })
  })

  it('should initialize with inactive state', () => {
    const state = useFocusCheckStore.getState()
    expect(state.isActive).toBe(false)
    expect(state.startTime).toBeNull()
  })

  it('should activate focus check with start time', () => {
    const { setFocusCheck } = useFocusCheckStore.getState()
    const now = Date.now()
    
    setFocusCheck(true, now)

    const state = useFocusCheckStore.getState()
    expect(state.isActive).toBe(true)
    expect(state.startTime).toBe(now)
  })

  it('should deactivate focus check', () => {
    const { setFocusCheck } = useFocusCheckStore.getState()
    
    // 먼저 활성화
    setFocusCheck(true, Date.now())
    
    // 비활성화
    setFocusCheck(false)

    const state = useFocusCheckStore.getState()
    expect(state.isActive).toBe(false)
    expect(state.startTime).toBeNull()
  })
})

