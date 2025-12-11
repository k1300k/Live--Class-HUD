'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { useFocusCheckStore } from '@/lib/store'
import { Zap } from 'lucide-react'

interface FocusModalProps {
  onResponse: (success: boolean) => void
}

export function FocusModal({ onResponse }: FocusModalProps) {
  const { isActive, startTime, setFocusCheck } = useFocusCheckStore()
  const [countdown, setCountdown] = useState(5)
  const [responded, setResponded] = useState(false)

  useEffect(() => {
    if (!isActive || !startTime) return

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime
      const remaining = Math.max(0, 5 - Math.floor(elapsed / 1000))
      setCountdown(remaining)

      if (remaining === 0 && !responded) {
        // 시간 초과
        onResponse(false)
        setFocusCheck(false)
      }
    }, 100)

    return () => clearInterval(interval)
  }, [isActive, startTime, responded, onResponse, setFocusCheck])

  const handleClick = () => {
    if (responded) return
    
    setResponded(true)
    onResponse(true)
    
    // 1초 후 모달 닫기
    setTimeout(() => {
      setFocusCheck(false)
      setResponded(false)
    }, 1000)
  }

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl p-12 text-center space-y-6 max-w-md"
          >
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 10, -10, 0],
              }}
              transition={{
                duration: 0.5,
                repeat: Infinity,
              }}
            >
              <Zap className="w-24 h-24 mx-auto text-yellow-300" />
            </motion.div>

            <h2 className="text-4xl font-bold text-white">집중력 체크!</h2>
            
            <motion.div
              className="text-8xl font-bold text-white"
              animate={{
                scale: countdown <= 2 ? [1, 1.1, 1] : 1,
              }}
              transition={{
                duration: 0.3,
                repeat: countdown <= 2 ? Infinity : 0,
              }}
            >
              {countdown}
            </motion.div>

            <p className="text-xl text-white/90">
              {responded ? '성공! 👏' : '아래 버튼을 클릭하세요!'}
            </p>

            {!responded && (
              <Button
                onClick={handleClick}
                size="lg"
                className="w-full h-20 text-2xl font-bold bg-white text-purple-600 hover:bg-gray-100 hover:scale-105 transition-transform"
              >
                클릭!
              </Button>
            )}

            {responded && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-6xl"
              >
                🎉
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

