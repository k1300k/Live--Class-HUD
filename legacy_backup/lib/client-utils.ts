import { v4 as uuidv4 } from 'uuid'

/**
 * 브라우저에서 사용자 ID를 가져오거나 생성합니다.
 */
export function getUserId(): string {
  if (typeof window === 'undefined') return ''
  
  let userId = localStorage.getItem('class-sync-user-id')
  if (!userId) {
    userId = uuidv4()
    localStorage.setItem('class-sync-user-id', userId)
  }
  return userId
}

/**
 * 4자리 랜덤 방 코드를 생성합니다.
 */
export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // 혼동 가능한 문자 제외
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

/**
 * 마지막 heartbeat로부터 경과 시간을 계산하여 활성 사용자인지 확인합니다.
 */
export function isUserActive(lastHeartbeat: string): boolean {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)
  return new Date(lastHeartbeat) > fiveMinutesAgo
}

/**
 * 상태 색상에 따른 통계를 계산합니다.
 */
export function calculateStatusStats(participants: Array<{ status: string; last_heartbeat: string }>) {
  const activeParticipants = participants.filter(p => isUserActive(p.last_heartbeat))
  
  const stats = {
    green: 0,
    yellow: 0,
    red: 0,
    total: activeParticipants.length,
  }

  activeParticipants.forEach(p => {
    if (p.status === 'green') stats.green++
    else if (p.status === 'yellow') stats.yellow++
    else if (p.status === 'red') stats.red++
  })

  return stats
}

