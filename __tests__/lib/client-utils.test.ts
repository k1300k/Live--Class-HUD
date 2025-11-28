/**
 * client-utils.ts 유틸리티 함수 테스트
 */

import { generateRoomCode, isUserActive, calculateStatusStats } from '@/lib/client-utils'

describe('generateRoomCode', () => {
  it('should generate a 4-character room code', () => {
    const code = generateRoomCode()
    expect(code).toHaveLength(4)
  })

  it('should generate uppercase room code', () => {
    const code = generateRoomCode()
    expect(code).toEqual(code.toUpperCase())
  })

  it('should only contain valid characters', () => {
    const code = generateRoomCode()
    const validChars = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/
    expect(code).toMatch(validChars)
  })

  it('should generate different codes on multiple calls', () => {
    const codes = new Set()
    for (let i = 0; i < 100; i++) {
      codes.add(generateRoomCode())
    }
    // 100개 중 최소 95개는 달라야 함 (중복 가능성 있지만 매우 낮음)
    expect(codes.size).toBeGreaterThan(95)
  })
})

describe('isUserActive', () => {
  it('should return true for recent heartbeat', () => {
    const recentTime = new Date(Date.now() - 1000).toISOString() // 1초 전
    expect(isUserActive(recentTime)).toBe(true)
  })

  it('should return true for heartbeat within 5 minutes', () => {
    const fourMinutesAgo = new Date(Date.now() - 4 * 60 * 1000).toISOString()
    expect(isUserActive(fourMinutesAgo)).toBe(true)
  })

  it('should return false for heartbeat older than 5 minutes', () => {
    const sixMinutesAgo = new Date(Date.now() - 6 * 60 * 1000).toISOString()
    expect(isUserActive(sixMinutesAgo)).toBe(false)
  })

  it('should return false for very old heartbeat', () => {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()
    expect(isUserActive(oneHourAgo)).toBe(false)
  })
})

describe('calculateStatusStats', () => {
  it('should return zero stats for empty array', () => {
    const stats = calculateStatusStats([])
    expect(stats).toEqual({
      green: 0,
      yellow: 0,
      red: 0,
      total: 0,
    })
  })

  it('should correctly count green status', () => {
    const participants = [
      { status: 'green', last_heartbeat: new Date().toISOString() },
      { status: 'green', last_heartbeat: new Date().toISOString() },
      { status: 'yellow', last_heartbeat: new Date().toISOString() },
    ]
    const stats = calculateStatusStats(participants)
    expect(stats.green).toBe(2)
    expect(stats.yellow).toBe(1)
    expect(stats.red).toBe(0)
    expect(stats.total).toBe(3)
  })

  it('should correctly count all status types', () => {
    const participants = [
      { status: 'green', last_heartbeat: new Date().toISOString() },
      { status: 'yellow', last_heartbeat: new Date().toISOString() },
      { status: 'red', last_heartbeat: new Date().toISOString() },
    ]
    const stats = calculateStatusStats(participants)
    expect(stats.green).toBe(1)
    expect(stats.yellow).toBe(1)
    expect(stats.red).toBe(1)
    expect(stats.total).toBe(3)
  })

  it('should exclude inactive users (heartbeat older than 5 minutes)', () => {
    const sixMinutesAgo = new Date(Date.now() - 6 * 60 * 1000).toISOString()
    const participants = [
      { status: 'green', last_heartbeat: new Date().toISOString() }, // active
      { status: 'yellow', last_heartbeat: sixMinutesAgo }, // inactive
      { status: 'red', last_heartbeat: new Date().toISOString() }, // active
    ]
    const stats = calculateStatusStats(participants)
    expect(stats.green).toBe(1)
    expect(stats.yellow).toBe(0) // inactive user excluded
    expect(stats.red).toBe(1)
    expect(stats.total).toBe(2) // only active users
  })

  it('should handle mixed active and inactive users', () => {
    const oldTime = new Date(Date.now() - 10 * 60 * 1000).toISOString()
    const recentTime = new Date().toISOString()
    
    const participants = [
      { status: 'green', last_heartbeat: recentTime },
      { status: 'green', last_heartbeat: oldTime },
      { status: 'yellow', last_heartbeat: recentTime },
      { status: 'yellow', last_heartbeat: oldTime },
      { status: 'red', last_heartbeat: recentTime },
    ]
    
    const stats = calculateStatusStats(participants)
    expect(stats.green).toBe(1)
    expect(stats.yellow).toBe(1)
    expect(stats.red).toBe(1)
    expect(stats.total).toBe(3)
  })
})

