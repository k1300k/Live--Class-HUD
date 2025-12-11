'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/supabase'
import type { StatusColor } from '@/types/database'

interface TrafficLightProps {
  participantId: string
  currentStatus: StatusColor
}

export function TrafficLight({ participantId, currentStatus }: TrafficLightProps) {
  const [status, setStatus] = useState<StatusColor>(currentStatus)
  const [loading, setLoading] = useState(false)

  const handleStatusChange = async (newStatus: StatusColor) => {
    if (loading) return

    setLoading(true)
    setStatus(newStatus)

    try {
      const { error } = await (supabase as any)
        .from('participants')
        .update({ status: newStatus })
        .eq('id', participantId)

      if (error) throw error
    } catch (err) {
      console.error('Failed to update status:', err)
      // 실패 시 원래 상태로 복원
      setStatus(currentStatus)
    } finally {
      setLoading(false)
    }
  }

  const buttonConfig = [
    {
      color: 'green' as StatusColor,
      label: '이해했어요',
      emoji: '✅',
      bgColor: 'bg-green-500 hover:bg-green-600',
      activeColor: 'bg-green-600 ring-4 ring-green-300',
    },
    {
      color: 'yellow' as StatusColor,
      label: '애매해요',
      emoji: '🤔',
      bgColor: 'bg-yellow-500 hover:bg-yellow-600',
      activeColor: 'bg-yellow-600 ring-4 ring-yellow-300',
    },
    {
      color: 'red' as StatusColor,
      label: '모르겠어요',
      emoji: '❌',
      bgColor: 'bg-red-500 hover:bg-red-600',
      activeColor: 'bg-red-600 ring-4 ring-red-300',
    },
  ]

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-4 space-y-3">
        <p className="text-sm font-semibold text-gray-700 text-center">
          이해도
        </p>
        {buttonConfig.map((config) => (
          <motion.div
            key={config.color}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              onClick={() => handleStatusChange(config.color)}
              disabled={loading}
              className={`w-full h-16 text-lg font-bold text-white transition-all ${
                status === config.color ? config.activeColor : config.bgColor
              }`}
            >
              <span className="mr-2 text-2xl">{config.emoji}</span>
              {config.label}
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

