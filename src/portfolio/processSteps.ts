/** 대표 사례 도해의 장면 계산 — 화면 컴포넌트와 분리해 테스트한다 */

export type CellState = 'pending' | 'done' | 'failed' | 'running' | 'skipped'

const CHUNKS = 6
const FAIL_AT = 3 // 0부터 — 4번 묶음
export const CHUNK_FINAL_STEP = 8
/**
 * 장면 i에서 다음 장면으로 넘어가기 전까지 머무는 시간(ms). 합계 약 12초.
 * 4번 묶음이 실패한 장면(4)과 재실행이 시작되는 장면(5)은 읽을 시간을 더 준다.
 */
export const CHUNK_DWELL_MS = [1300, 1100, 1100, 1100, 3000, 1800, 1300, 1300]

/** 장면 번호에 따른 1차 실행·재실행 칸의 상태 */
export function chunkCells(step: number): { first: CellState[]; retry: CellState[]; retryVisible: boolean } {
  const first: CellState[] = Array.from({ length: CHUNKS }, (_, i) => {
    if (i < FAIL_AT) return step >= i + 1 ? 'done' : 'pending'
    if (i === FAIL_AT) return step >= FAIL_AT + 1 ? 'failed' : 'pending'
    return 'pending'
  })
  const retryVisible = step >= 5
  const retry: CellState[] = Array.from({ length: CHUNKS }, (_, i) => {
    if (i < FAIL_AT) return 'skipped'
    const doneAt = 6 + (i - FAIL_AT) // 4번 6, 5번 7, 6번 8
    if (step >= doneAt) return 'done'
    if (step === doneAt - 1) return 'running'
    return 'pending'
  })
  return { first, retry, retryVisible }
}

export function chunkCaption(step: number): string {
  if (step <= 3) return '1차 실행 · 묶음마다 커밋'
  if (step === 4) return '4번 묶음 실패 · 1~3번은 커밋돼 남아 있음'
  if (step < CHUNK_FINAL_STEP) return '작업을 다시 실행 · 완료된 1~3번은 그대로 두고 4번부터'
  return '완료된 묶음은 보존, 미완료 4~6번만 다시 처리'
}

export const CONFIRM_FINAL_STEP = 5
/**
 * 장면 i에서 다음 장면으로 넘어가기 전까지 머무는 시간(ms). 합계 약 11초.
 * 이전 미리보기로 한 확정이 409로 거절되는 장면(3)을 가장 길게 둔다.
 */
export const CONFIRM_DWELL_MS = [2000, 2200, 1700, 3200, 1900]

export type ConfirmRow = {
  at: number
  /** 결과 표시가 나타나는 장면 — 없으면 행이 나타날 때 같이 */
  resultAt?: number
  who: string
  action: string
  hash: string
  hashTone: 'neutral' | 'changed'
  result?: { text: string; tone: 'bad' | 'good' }
}

export const CONFIRM_ROWS: ConfirmRow[] = [
  { at: 0, who: '총무', action: '미리보기 확인', hash: '#a1', hashTone: 'neutral' },
  { at: 1, who: '참여자', action: '참석 정보 변경', hash: '#b7', hashTone: 'changed' },
  { at: 2, resultAt: 3, who: '총무', action: '이전 미리보기로 확정', hash: '#a1', hashTone: 'neutral', result: { text: '409 거절', tone: 'bad' } },
  { at: 4, resultAt: 5, who: '총무', action: '새 미리보기 확인 후 확정', hash: '#b7', hashTone: 'changed', result: { text: '확정', tone: 'good' } },
]

export function confirmCaption(step: number): string {
  if (step <= 1) return '총무가 본 미리보기와 지금 입력이 달라짐'
  if (step <= 3) return '이전 미리보기(#a1)로 한 확정은 거절'
  return '바뀐 금액을 다시 확인한 뒤에만 확정'
}

