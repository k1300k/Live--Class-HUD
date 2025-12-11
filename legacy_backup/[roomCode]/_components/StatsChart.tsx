'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useRoomStore } from '@/lib/store'
import { calculateStatusStats } from '@/lib/client-utils'
import { Users } from 'lucide-react'

export function StatsChart() {
  const participants = useRoomStore((state) => state.participants)

  const stats = useMemo(() => {
    return calculateStatusStats(participants)
  }, [participants])

  const total = stats.total

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5" />
          실시간 이해도 통계
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
          <Users className="w-4 h-4" />
          <span>활성 참여자: {total}명</span>
        </div>

        {/* 파이 차트 영역 */}
        <div className="flex justify-center">
          <div className="relative w-48 h-48">
            <svg viewBox="0 0 100 100" className="transform -rotate-90">
              {total > 0 ? (
                <>
                  {/* Green */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#22c55e"
                    strokeWidth="20"
                    strokeDasharray={`${(stats.green / total) * 251.2} 251.2`}
                  />
                  {/* Yellow */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#eab308"
                    strokeWidth="20"
                    strokeDasharray={`${(stats.yellow / total) * 251.2} 251.2`}
                    strokeDashoffset={-((stats.green / total) * 251.2)}
                  />
                  {/* Red */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#ef4444"
                    strokeWidth="20"
                    strokeDasharray={`${(stats.red / total) * 251.2} 251.2`}
                    strokeDashoffset={-(((stats.green + stats.yellow) / total) * 251.2)}
                  />
                </>
              ) : (
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#e5e7eb"
                  strokeWidth="20"
                />
              )}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-800">{total}</div>
                <div className="text-xs text-gray-500">참여자</div>
              </div>
            </div>
          </div>
        </div>

        {/* 범례 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-green-500" />
              <span className="text-sm">이해했어요</span>
            </div>
            <span className="font-semibold">{stats.green}명</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-yellow-500" />
              <span className="text-sm">애매해요</span>
            </div>
            <span className="font-semibold">{stats.yellow}명</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-red-500" />
              <span className="text-sm">모르겠어요</span>
            </div>
            <span className="font-semibold">{stats.red}명</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

