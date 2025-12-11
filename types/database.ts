export interface Room {
  id: string
  room_code: string
  created_at: string
  host_id: string | null
  is_active: boolean
  event_trigger?: string | null // 집중 확인 등의 이벤트 트리거용
}

export interface Participant {
  id: string
  room_id: string
  nickname: string
  status: 'green' | 'yellow' | 'red'
  last_heartbeat: string
  focus_score: number
}

export interface Sticky {
  id: string
  room_id: string
  content: string
  category: 'question' | 'chat' | 'feedback'
  x_position: number
  y_position: number
  likes: number
  created_at: string
}

export type StatusColor = 'green' | 'yellow' | 'red'

export type Database = {
  public: {
    Tables: {
      rooms: {
        Row: Room
        Insert: Omit<Room, 'id' | 'created_at'>
        Update: Partial<Omit<Room, 'id' | 'created_at'>>
      }
      participants: {
        Row: Participant
        Insert: Omit<Participant, 'id' | 'last_heartbeat' | 'focus_score'>
        Update: Partial<Omit<Participant, 'id'>>
      }
      stickies: {
        Row: Sticky
        Insert: Omit<Sticky, 'id' | 'created_at' | 'likes'>
        Update: Partial<Omit<Sticky, 'id' | 'created_at'>>
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
