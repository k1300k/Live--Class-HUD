'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, ExternalLink } from 'lucide-react'
import Link from 'next/link'

interface SupabaseWarningProps {
  message: string
  hasPlaceholder?: boolean
}

export function SupabaseWarning({ message, hasPlaceholder }: SupabaseWarningProps) {
  return (
    <Card className="border-yellow-200 bg-yellow-50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-yellow-600" />
          <CardTitle className="text-yellow-900">Supabase 설정 필요</CardTitle>
        </div>
        <CardDescription className="text-yellow-700">
          {message}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-sm text-yellow-800 space-y-2">
          <p className="font-semibold">설정 방법:</p>
          <ol className="list-decimal list-inside space-y-1 ml-2">
            <li>
              <Link
                href="https://supabase.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline inline-flex items-center gap-1"
              >
                Supabase에서 프로젝트 생성
                <ExternalLink className="w-3 h-3" />
              </Link>
            </li>
            <li>SQL Editor에서 <code className="bg-yellow-100 px-1 rounded">supabase/schema-auto.sql</code> 실행</li>
            <li>Project Settings &gt; API에서 URL과 Key 복사</li>
            <li>
              <code className="bg-yellow-100 px-1 rounded">.env.local</code> 파일에 환경 변수 설정
            </li>
            <li>개발 서버 재시작</li>
          </ol>
        </div>
        {hasPlaceholder && (
          <div className="mt-4 p-3 bg-yellow-100 rounded border border-yellow-200">
            <p className="text-xs text-yellow-900 font-mono">
              현재 .env.local 파일에 더미 값이 설정되어 있습니다.
              <br />
              실제 Supabase 값을 입력해야 합니다.
            </p>
          </div>
        )}
        <div className="pt-2">
          <Link
            href="/SETUP.md"
            target="_blank"
            className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1"
          >
            상세 설정 가이드 보기
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

