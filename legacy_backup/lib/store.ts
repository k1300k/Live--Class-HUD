import { create } from 'zustand'
import type { Participant, Sticky, StatusColor } from '@/types/database'

interface UserState {
  userId: string | null
  nickname: string | null
  roomCode: string | null
  isHost: boolean
  setUser: (userId: string, nickname: string, roomCode: string, isHost: boolean) => void
  clearUser: () => void
}

interface RoomState {
  participants: Participant[]
  stickies: Sticky[]
  setParticipants: (participants: Participant[]) => void
  addParticipant: (participant: Participant) => void
  updateParticipant: (id: string, data: Partial<Participant>) => void
  removeParticipant: (id: string) => void
  setStickies: (stickies: Sticky[]) => void
  addSticky: (sticky: Sticky) => void
  updateSticky: (id: string, data: Partial<Sticky>) => void
  removeSticky: (id: string) => void
}

interface FocusCheckState {
  isActive: boolean
  startTime: number | null
  setFocusCheck: (isActive: boolean, startTime?: number) => void
}

export const useUserStore = create<UserState>((set) => ({
  userId: null,
  nickname: null,
  roomCode: null,
  isHost: false,
  setUser: (userId, nickname, roomCode, isHost) =>
    set({ userId, nickname, roomCode, isHost }),
  clearUser: () => set({ userId: null, nickname: null, roomCode: null, isHost: false }),
}))

export const useRoomStore = create<RoomState>((set) => ({
  participants: [],
  stickies: [],
  setParticipants: (participants) => set({ participants }),
  addParticipant: (participant) =>
    set((state) => ({ participants: [...state.participants, participant] })),
  updateParticipant: (id, data) =>
    set((state) => ({
      participants: state.participants.map((p) =>
        p.id === id ? { ...p, ...data } : p
      ),
    })),
  removeParticipant: (id) =>
    set((state) => ({
      participants: state.participants.filter((p) => p.id !== id),
    })),
  setStickies: (stickies) => set({ stickies }),
  addSticky: (sticky) =>
    set((state) => ({ stickies: [...state.stickies, sticky] })),
  updateSticky: (id, data) =>
    set((state) => ({
      stickies: state.stickies.map((s) => (s.id === id ? { ...s, ...data } : s)),
    })),
  removeSticky: (id) =>
    set((state) => ({
      stickies: state.stickies.filter((s) => s.id !== id),
    })),
}))

export const useFocusCheckStore = create<FocusCheckState>((set) => ({
  isActive: false,
  startTime: null,
  setFocusCheck: (isActive, startTime) => set({ isActive, startTime: startTime || null }),
}))

