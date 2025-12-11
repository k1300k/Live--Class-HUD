'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { useRoomStore } from '@/lib/store'
import { supabase } from '@/lib/supabase'
import { MessageSquare, ThumbsUp, Send } from 'lucide-react'

interface StickyBoardProps {
  roomId: string
}

export function StickyBoard({ roomId }: StickyBoardProps) {
  const stickies = useRoomStore((state) => state.stickies)
  const [newContent, setNewContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newContent.trim() || isSubmitting) return

    setIsSubmitting(true)

    try {
      const { error } = await (supabase as any)
        .from('stickies')
        .insert({
          room_id: roomId,
          content: newContent.trim(),
          category: 'question',
          x_position: 0,
          y_position: 0,
        } as any)

      if (error) throw error

      setNewContent('')
    } catch (err) {
      console.error('Failed to post sticky:', err)
      alert('질문 등록에 실패했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleLike = async (stickyId: string, currentLikes: number) => {
    try {
      const { error } = await (supabase as any)
        .from('stickies')
        .update({ likes: currentLikes + 1 } as any)
        .eq('id', stickyId)

      if (error) throw error
    } catch (err) {
      console.error('Failed to like sticky:', err)
    }
  }

  return (
    <div className="space-y-4">
      {/* 질문 작성 폼 */}
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-gray-500" />
              <span className="font-semibold text-gray-700">
                익명으로 질문하기
              </span>
            </div>
            <div className="flex gap-2">
              <Input
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="궁금한 점을 편하게 물어보세요..."
                maxLength={200}
                disabled={isSubmitting}
              />
              <Button
                type="submit"
                disabled={!newContent.trim() || isSubmitting}
                size="icon"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-gray-500">
              {newContent.length}/200자
            </p>
          </form>
        </CardContent>
      </Card>

      {/* 질문 목록 */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {stickies.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 text-gray-500"
            >
              아직 질문이 없습니다. 첫 질문을 남겨보세요! 💭
            </motion.div>
          ) : (
            stickies.map((sticky) => (
              <motion.div
                key={sticky.id}
                layout
                initial={{ opacity: 0, y: -20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              >
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-gray-800 leading-relaxed">
                          {sticky.content}
                        </p>
                        <p className="text-xs text-gray-400 mt-2">
                          {new Date(sticky.created_at).toLocaleString('ko-KR', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleLike(sticky.id, sticky.likes)}
                        className="flex items-center gap-1 px-3 py-2 rounded-full bg-gray-100 hover:bg-blue-100 transition-colors"
                      >
                        <ThumbsUp className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-semibold text-blue-600">
                          {sticky.likes}
                        </span>
                      </motion.button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

