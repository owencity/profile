import { useEffect, useId, useRef } from 'react'
import { getProjectBySlug } from './data'
import { nextFocusIndex } from './focusTrap'
import { ProjectContent } from './ProjectContent'

export interface ProjectModalProps {
  slug: string
  onClose: () => void
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function ProjectModal({ slug, onClose }: ProjectModalProps) {
  const project = getProjectBySlug(slug)
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const pressedBackdropRef = useRef(false)
  // 부모가 렌더할 때마다 onClose가 새로 만들어져도 아래 effect가 다시 돌지 않게 ref로 잡아 둔다.
  // (effect가 다시 돌면 포커스 복귀·스크롤 잠금 해제가 모달이 열린 채로 일어난다.)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    // 스크롤 영역에 포커스를 두면 제목부터 읽히고, 방향키·PageDown으로 바로 스크롤된다
    scrollRef.current?.focus({ preventScroll: true })

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const focusables = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (focusables.length === 0) {
        e.preventDefault()
        return
      }
      const current = focusables.indexOf(document.activeElement as HTMLElement)
      const next = nextFocusIndex(current, focusables.length, e.shiftKey)
      e.preventDefault()
      focusables[next].focus()
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
      // 포커스 복귀는 부모(PortfolioHome)가 맡는다 — 여기서는 배경이 아직 inert라 포커스할 수 없다
    }
  }, [])

  if (!project) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-900/50 backdrop-blur-sm sm:items-center sm:p-4"
      // 패널 바깥(어두운 배경)을 누르면 닫는다. mousedown에서 바로 닫으면 그 뒤 브라우저의
      // 기본 포커스 처리가 카드로 돌려준 포커스를 body로 빼앗으므로 click에서 닫는다.
      // 패널 안에서 드래그를 시작해 배경에서 놓은 경우는 닫지 않도록 누른 위치도 확인한다.
      onMouseDown={(e) => {
        pressedBackdropRef.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (pressedBackdropRef.current && e.target === e.currentTarget) onClose()
        pressedBackdropRef.current = false
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative h-[100dvh] w-full max-w-[1080px] bg-white shadow-2xl sm:h-auto sm:rounded-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="상세 닫기"
          className="absolute right-3 top-3 z-20 flex h-12 w-12 items-center justify-center rounded-full border-2 border-zinc-300 bg-white text-zinc-900 shadow-md transition hover:border-zinc-900 hover:bg-zinc-900 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:right-5 sm:top-5 sm:h-14 sm:w-14"
        >
          <svg
            aria-hidden
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <div
          ref={scrollRef}
          tabIndex={-1}
          className="h-full overflow-y-auto overscroll-contain p-5 pt-6 outline-none sm:max-h-[92vh] sm:p-10 lg:px-14"
        >
          <ProjectContent project={project} titleId={titleId} />
        </div>
      </div>
    </div>
  )
}
