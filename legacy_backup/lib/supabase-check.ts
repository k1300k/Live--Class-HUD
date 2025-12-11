/**
 * Supabase 연결 상태를 확인하는 유틸리티
 */

export function isSupabaseConfigured(): boolean {
  if (typeof window === 'undefined') {
    // 서버 사이드에서는 환경 변수만 체크
    return !!(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.NEXT_PUBLIC_SUPABASE_URL !== 'your-supabase-url-here' &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'your-supabase-anon-key-here'
    )
  }

  // 클라이언트 사이드에서는 실제 연결 테스트는 하지 않고 환경 변수만 체크
  return true
}

export function getSupabaseErrorMessage(error: any): string {
  if (!error) return '알 수 없는 오류가 발생했습니다.'

  // 더미 값 체크 (에러 발생 전에 미리 체크)
  const connectionStatus = checkSupabaseConnection()
  if (!connectionStatus.isConfigured && connectionStatus.hasPlaceholder) {
    return 'Supabase가 설정되지 않았습니다. .env.local 파일에 실제 Supabase URL과 Key를 입력해주세요.'
  }

  // Supabase 에러 메시지 파싱
  if (error.message) {
    const message = error.message.toLowerCase()

    // 네트워크 에러 (더미 값일 가능성 높음)
    if (message.includes('fetch') || message.includes('network') || message.includes('failed to fetch')) {
      // 더미 값인지 다시 확인
      if (!connectionStatus.isConfigured) {
        return 'Supabase가 설정되지 않았습니다. .env.local 파일에 실제 Supabase URL과 Key를 입력해주세요.'
      }
      return '네트워크 연결에 실패했습니다. 인터넷 연결을 확인해주세요.'
    }

    // 인증 에러
    if (message.includes('jwt') || message.includes('auth') || message.includes('unauthorized')) {
      return '인증에 실패했습니다. Supabase 설정을 확인해주세요.'
    }

    // 데이터베이스 에러
    if (message.includes('relation') || message.includes('table') || message.includes('does not exist')) {
      return '데이터베이스 테이블이 존재하지 않습니다. Supabase SQL 스키마를 실행해주세요.'
    }

    // RLS 정책 에러
    if (message.includes('policy') || message.includes('row level security')) {
      return '데이터베이스 권한 설정이 필요합니다. RLS 정책을 확인해주세요.'
    }

    // 기타 Supabase 에러
    if (message.includes('supabase')) {
      return `Supabase 연결 오류: ${error.message}`
    }

    return error.message
  }

  // 에러 코드 기반 메시지
  if (error.code) {
    switch (error.code) {
      case 'PGRST116':
        return '요청한 데이터를 찾을 수 없습니다.'
      case '23505':
        return '이미 존재하는 데이터입니다. (중복 오류)'
      case '23503':
        return '참조 무결성 오류가 발생했습니다.'
      default:
        return `데이터베이스 오류 (코드: ${error.code})`
    }
  }

  return '알 수 없는 오류가 발생했습니다.'
}

export function checkSupabaseConnection(): {
  isConfigured: boolean
  hasPlaceholder: boolean
  message: string
} {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    return {
      isConfigured: false,
      hasPlaceholder: false,
      message: 'Supabase 환경 변수가 설정되지 않았습니다.',
    }
  }

  // 더미 값 체크 (여러 패턴 확인)
  const placeholderPatterns = [
    'your-supabase-url-here',
    'your-supabase-anon-key-here',
    'placeholder.supabase.co',
    'placeholder-key-for-testing',
  ]

  const hasPlaceholderUrl = placeholderPatterns.some(pattern => url.includes(pattern))
  const hasPlaceholderKey = placeholderPatterns.some(pattern => key.includes(pattern))

  if (hasPlaceholderUrl || hasPlaceholderKey) {
    return {
      isConfigured: false,
      hasPlaceholder: true,
      message: 'Supabase 환경 변수가 더미 값으로 설정되어 있습니다. 실제 Supabase 프로젝트의 URL과 Key를 입력해주세요.',
    }
  }

  // URL 형식 검증
  if (!url.startsWith('https://') || !url.includes('.supabase.co')) {
    return {
      isConfigured: false,
      hasPlaceholder: false,
      message: 'Supabase URL 형식이 올바르지 않습니다. https://로 시작하고 .supabase.co를 포함해야 합니다.',
    }
  }

  return {
    isConfigured: true,
    hasPlaceholder: false,
    message: '',
  }
}

