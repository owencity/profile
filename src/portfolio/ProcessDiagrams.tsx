import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import {
  CHUNK_DWELL_MS,
  CONFIRM_DWELL_MS,
  CONFIRM_ROWS,
  chunkCaption,
  chunkCells,
  confirmCaption,
  type CellState,
} from './processSteps'

/**
 * 대표 사례 카드의 처리 흐름 도해.
 *
 * - 화면에 처음 들어올 때 한 번만 재생한다(약 11~12초의 유한 애니메이션). 무한 반복은 없다.
 * - 카드 버튼과 겹치지 않는 별도 버튼 하나로 재생 중에는 일시정지/계속, 끝난 뒤에는 다시 보기를 한다.
 * - 동작 줄이기(prefers-reduced-motion)와 PDF 캡처(still)에서는 핵심 정지 상태(마지막 장면)만 보여 준다.
 * - 그림 전체는 role="img"와 요약 문장으로 스크린리더에 한 번에 읽힌다.
 */

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const mq = window.matchMedia(REDUCED_QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(REDUCED_QUERY).matches : false),
    () => false,
  )
}

type PlayStatus = 'idle' | 'playing' | 'paused' | 'ended'

/**
 * 마지막 장면에서 시작하고, 처음 보일 때 한 번 0부터 재생한다.
 * dwellMs[i]는 장면 i에 머무는 시간 — 일시정지하면 남은 시간을 기억했다가 이어서 재생한다.
 */
function useOneShot(dwellMs: number[], still: boolean) {
  const finalStep = dwellMs.length
  const reduced = usePrefersReducedMotion()
  const [step, setStep] = useState(finalStep)
  const [status, setStatus] = useState<PlayStatus>('idle')
  const rootRef = useRef<HTMLDivElement>(null)
  const autoPlayedRef = useRef(false)
  const remainingRef = useRef<number | null>(null)
  const timerRef = useRef<{ startedAt: number; ms: number } | null>(null)
  const animated = !still && !reduced

  const play = useCallback(() => {
    remainingRef.current = null
    setStep(0)
    setStatus('playing')
  }, [])

  // 한 장면씩 넘긴다 — 마지막 장면에 닿으면 끝난 상태가 된다
  useEffect(() => {
    if (status !== 'playing' || step >= finalStep) return
    const ms = remainingRef.current ?? dwellMs[step]
    remainingRef.current = null
    timerRef.current = { startedAt: performance.now(), ms }
    const t = window.setTimeout(() => {
      timerRef.current = null
      const next = step + 1
      setStep(next)
      if (next >= finalStep) setStatus('ended')
    }, ms)
    return () => window.clearTimeout(t)
  }, [status, step, finalStep, dwellMs])

  const pause = useCallback(() => {
    const timer = timerRef.current
    if (timer) remainingRef.current = Math.max(0, timer.ms - (performance.now() - timer.startedAt))
    timerRef.current = null
    setStatus('paused')
  }, [])

  const resume = useCallback(() => setStatus('playing'), [])

  // 카드가 화면에 절반 이상 들어오면 한 번만 자동 재생
  useEffect(() => {
    const el = rootRef.current
    if (!animated || !el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        if (autoPlayedRef.current) return
        if (entries.some((e) => e.isIntersecting)) {
          autoPlayedRef.current = true
          io.disconnect()
          play()
        }
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [animated, play])

  return {
    rootRef,
    shown: animated ? step : finalStep,
    status: animated ? status : 'ended',
    canControl: animated,
    onControl: status === 'playing' ? pause : status === 'paused' ? resume : play,
  }
}

const CONTROL_TEXT: Record<PlayStatus, string> = {
  idle: '다시 보기',
  ended: '다시 보기',
  playing: '일시정지',
  paused: '계속 재생',
}

/** 재생 중 일시정지 ↔ 계속 재생, 끝났거나 재생 전이면 처음부터 다시 보기 */
function PlaybackButton({ label, status, onControl }: { label: string; status: PlayStatus; onControl: () => void }) {
  const text = CONTROL_TEXT[status]
  return (
    <button
      type="button"
      onClick={onControl}
      aria-label={`${label} ${text}`}
      data-html2canvas-ignore
      className="relative z-10 inline-flex min-w-[112px] items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-800 transition hover:border-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
    >
      <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {status === 'playing' ? (
          <path d="M8 5v14M16 5v14" fill="none" />
        ) : status === 'paused' ? (
          <path d="M7 5l12 7-12 7z" strokeWidth="1.5" />
        ) : (
          <>
            <path d="M3 12a9 9 0 1 0 3-6.7" fill="none" />
            <path d="M3 4v5h5" fill="none" />
          </>
        )}
      </svg>
      {text}
    </button>
  )
}

const FADE = 'transition-all duration-300 motion-reduce:transition-none'

// ───────────────────────── 1. 청크 완료/실패 → 남은 묶음부터 재개 ─────────────────────────

const CELL_STYLE: Record<CellState, string> = {
  pending: 'border-zinc-300 bg-white text-zinc-500',
  done: 'border-emerald-700 bg-emerald-700 text-white',
  failed: 'border-rose-700 bg-rose-700 text-white',
  running: 'border-indigo-700 bg-indigo-700 text-white motion-safe:animate-pulse',
  skipped: 'border-dashed border-emerald-600 bg-emerald-50 text-emerald-800',
}
const CELL_MARK: Record<CellState, string> = { pending: '', done: '✓', failed: '✕', running: '…', skipped: '✓' }

function ChunkRow({ label, cells, visible }: { label: string; cells: CellState[]; visible: boolean }) {
  return (
    <div className={`flex items-center gap-2 ${FADE} ${visible ? 'opacity-100' : 'opacity-0'}`}>
      <span className="w-12 shrink-0 text-[13px] font-semibold text-zinc-700">{label}</span>
      <div className="grid flex-1 grid-cols-6 gap-1.5">
        {cells.map((state, i) => (
          <span
            key={i}
            className={`flex h-9 items-center justify-center rounded-md border-2 font-mono text-[13px] font-bold ${FADE} ${CELL_STYLE[state]}`}
          >
            {CELL_MARK[state] || i + 1}
          </span>
        ))}
      </div>
    </div>
  )
}

export function ChunkResumeDiagram({ still = false, footer }: { still?: boolean; footer?: ReactNode }) {
  const { rootRef, shown, status, canControl, onControl } = useOneShot(CHUNK_DWELL_MS, still)
  const { first, retry, retryVisible } = chunkCells(shown)
  return (
    <div ref={rootRef} className="flex flex-col gap-3">
      <div
        role="img"
        aria-label="처리 흐름: 상품 검증을 6개 묶음으로 나눠 묶음마다 커밋합니다. 1차 실행에서 1~3번은 커밋되고 4번에서 실패해 멈춥니다. 작업을 다시 실행하면 이미 커밋된 1~3번은 그대로 두고, 완료되지 않은 4번부터 6번까지만 처리합니다."
        className="flex flex-col gap-2 rounded-2xl bg-zinc-50 p-4"
      >
        <ChunkRow label="1차" cells={first} visible />
        <ChunkRow label="재실행" cells={retry} visible={retryVisible} />
        <p className="mt-1 text-[14px] font-semibold text-zinc-900">{chunkCaption(shown)}</p>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-zinc-700">
          <Legend className={CELL_STYLE.done} text="완료" />
          <Legend className={CELL_STYLE.failed} text="실패" />
          <Legend className={CELL_STYLE.skipped} text="이미 커밋돼 보존" />
        </div>
      </div>
      <div className="flex min-h-10 items-center justify-between gap-3">
        {footer ?? <span />}
        {canControl && <PlaybackButton label="상품 업로드 재개 흐름" status={status} onControl={onControl} />}
      </div>
    </div>
  )
}

function Legend({ className, text }: { className: string; text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className={`inline-block h-3 w-3 rounded-sm border-2 ${className}`} />
      {text}
    </span>
  )
}

// ───────────────────────── 2. 정산 미리보기 → 내용 변경 → 확정 거절 → 재확인 ─────────────────────────

export function ConfirmGuardDiagram({ still = false, footer }: { still?: boolean; footer?: ReactNode }) {
  const { rootRef, shown, status, canControl, onControl } = useOneShot(CONFIRM_DWELL_MS, still)
  return (
    <div ref={rootRef} className="flex flex-col gap-3">
      <div
        role="img"
        aria-label="처리 흐름: 총무가 미리보기를 확인할 때의 입력 해시는 a1입니다. 그 뒤 참여자가 참석 정보를 바꿔 입력 해시가 b7로 바뀝니다. 총무가 이전 미리보기(a1)로 확정을 요청하면 409로 거절되고, 새 미리보기(b7)를 확인한 뒤에야 확정됩니다."
        className="flex flex-col gap-2 rounded-2xl bg-zinc-50 p-4"
      >
        <ol className="flex flex-col gap-1.5">
          {CONFIRM_ROWS.map((row, i) => {
            const visible = shown >= row.at
            const resultVisible = row.result && shown >= (row.resultAt ?? row.at)
            return (
              <li
                key={i}
                className={`flex min-h-9 items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 ${FADE} ${visible ? 'opacity-100' : 'opacity-0'}`}
              >
                <span className="w-11 shrink-0 text-[12px] font-semibold text-zinc-600">{row.who}</span>
                <span className="min-w-0 flex-1 text-[14px] font-medium text-zinc-900">{row.action}</span>
                <span
                  className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[12px] font-bold ${
                    row.hashTone === 'changed' ? 'bg-amber-100 text-amber-900' : 'bg-zinc-200 text-zinc-800'
                  }`}
                >
                  {row.hash}
                </span>
                {row.result && (
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[12px] font-bold text-white ${FADE} ${
                      row.result.tone === 'bad' ? 'bg-rose-700' : 'bg-emerald-700'
                    } ${resultVisible ? 'opacity-100' : 'opacity-0'}`}
                  >
                    {row.result.text}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
        <p className="mt-1 text-[14px] font-semibold text-zinc-900">{confirmCaption(shown)}</p>
        <p className="text-[12px] text-zinc-700"># 계산 입력 전체로 만든 해시(inputHash)</p>
      </div>
      <div className="flex min-h-10 items-center justify-between gap-3">
        {footer ?? <span />}
        {canControl && <PlaybackButton label="정산 확정 흐름" status={status} onControl={onControl} />}
      </div>
    </div>
  )
}
