import { useCallback, useEffect, useRef, useState } from 'react'
import { profile } from '../profile'
import { getHomeSections, getPdfProjectOrder, portfolio, type PortfolioProject } from './data'
import { ChunkResumeDiagram, ConfirmGuardDiagram } from './ProcessDiagrams'
import { ProjectContent } from './ProjectContent'
import { ProjectModal } from './ProjectModal'

const LONG_PRESS_MS = 800
const CAPTURE_SCALE = 2

type CapturedLink = { url: string; x: number; y: number; width: number; height: number }

/** PDF에서도 누를 수 있게, 캡처 이미지 위에 덧붙일 링크 좌표를 모은다 (캡처 이미지 자체엔 링크가 없다) */
function collectPdfLinks(container: HTMLElement): CapturedLink[] {
  const containerRect = container.getBoundingClientRect()
  return Array.from(container.querySelectorAll<HTMLAnchorElement>('a[data-pdf-link]')).map((el) => {
    const r = el.getBoundingClientRect()
    return {
      url: el.href,
      x: (r.left - containerRect.left) * CAPTURE_SCALE,
      y: (r.top - containerRect.top) * CAPTURE_SCALE,
      width: r.width * CAPTURE_SCALE,
      height: r.height * CAPTURE_SCALE,
    }
  })
}

export function PortfolioHome() {
  const [openSlug, setOpenSlug] = useState<string | null>(null)
  const closeModal = useCallback(() => setOpenSlug(null), [])
  // 상세를 연 카드 버튼. 열리는 순간 배경이 inert가 되어 포커스가 빠지므로
  // 클릭 시점의 currentTarget을 잡아 두었다가, inert가 풀린 뒤(아래 effect) 돌려준다.
  const openerRef = useRef<HTMLElement | null>(null)
  const openProject = (slug: string, opener: HTMLElement) => {
    openerRef.current = opener
    setOpenSlug(slug)
  }
  useEffect(() => {
    if (openSlug !== null) return
    const opener = openerRef.current
    openerRef.current = null
    if (opener?.isConnected) opener.focus({ preventScroll: true })
  }, [openSlug])
  const [isExporting, setIsExporting] = useState(false)
  const pdfContentRef = useRef<HTMLDivElement>(null)
  const pdfProjectPagesRef = useRef<HTMLDivElement>(null)
  const pressTimerRef = useRef<number | null>(null)

  const clearPressTimer = () => {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current)
      pressTimerRef.current = null
    }
  }

  const exportPdf = async () => {
    const target = pdfContentRef.current
    if (!target || isExporting) return
    setIsExporting(true)
    try {
      // 웹폰트(Pretendard)가 아직 안 불러와진 상태로 찍히면 글자 폭이 달라져
      // 화면과 다른 레이아웃으로 캡처된다 — 로드 완료를 기다린 뒤 캡처한다.
      await document.fonts.ready

      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas-pro'),
        import('jspdf'),
      ])

      const captureOpts = {
        scale: CAPTURE_SCALE,
        backgroundColor: '#fafafa',
        useCORS: true,
      }

      const canvas = await html2canvas(target, {
        ...captureOpts,
        // 캡처용 내부 렌더링 창 크기를 명시해서 sm/lg/2xl 반응형 스타일이
        // 실제 화면과 다르게 계산되는 걸 막는다.
        windowWidth: document.documentElement.scrollWidth,
        windowHeight: document.documentElement.scrollHeight,
      })

      const links = collectPdfLinks(target)

      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height],
      })
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, canvas.width, canvas.height)
      for (const link of links) {
        pdf.link(link.x, link.y, link.width, link.height, { url: link.url })
      }

      // 카드를 눌러야 보이는 모달 상세(문제 → 내 역할 → 대안·선택 → 대가·복구 → 검증)는
      // 화면 캡처에 안 잡히니, 화면 밖에 렌더해둔 같은 내용을 홈과 같은 순서로 한 페이지씩 붙인다.
      // 상세 안의 링크(GitHub·ADR·서비스)도 페이지마다 링크 주석으로 살린다.
      const projectPageEls = pdfProjectPagesRef.current
        ? Array.from(
            pdfProjectPagesRef.current.querySelectorAll<HTMLElement>('[data-pdf-project]'),
          )
        : []
      for (const el of projectPageEls) {
        const projectLinks = collectPdfLinks(el)
        const projectCanvas = await html2canvas(el, captureOpts)
        pdf.addPage(
          [projectCanvas.width, projectCanvas.height],
          projectCanvas.width > projectCanvas.height ? 'landscape' : 'portrait',
        )
        pdf.addImage(
          projectCanvas.toDataURL('image/jpeg', 0.92),
          'JPEG',
          0,
          0,
          projectCanvas.width,
          projectCanvas.height,
        )
        for (const link of projectLinks) {
          pdf.link(link.x, link.y, link.width, link.height, { url: link.url })
        }
      }

      pdf.save('김동규_백엔드개발자_포트폴리오.pdf')
    } finally {
      setIsExporting(false)
    }
  }

  const handlePressStart = () => {
    clearPressTimer()
    pressTimerRef.current = window.setTimeout(() => {
      pressTimerRef.current = null
      void exportPdf()
    }, LONG_PRESS_MS)
  }


  const { hero, contact } = portfolio
  const { featured, supporting, groups } = getHomeSections()
  const pdfProjects = getPdfProjectOrder()

  return (
    <div className="min-h-screen break-keep bg-zinc-50 text-zinc-900">
      {/* 모달이 열려 있는 동안 뒤쪽 화면은 포커스·스크린리더에서 뺀다 */}
      <div ref={pdfContentRef} inert={openSlug !== null} className="mx-auto w-full max-w-[1120px] px-4 sm:px-8">
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4 sm:py-6">
          <span
            className={`select-none font-mono text-base font-bold text-indigo-700 transition ${isExporting ? 'opacity-50' : ''}`}
            style={{ touchAction: 'none' }}
            onPointerDown={handlePressStart}
            onPointerUp={clearPressTimer}
            onPointerLeave={clearPressTimer}
            onPointerCancel={clearPressTimer}
          >
            {profile.brand}
          </span>
          <nav aria-label="주요 메뉴" className="flex flex-wrap items-center gap-1 sm:gap-2">
            <a href="#projects" className={NAV_LINK}>
              사례 목록
            </a>
            <a href={profile.links.externalBlog} target="_blank" rel="noreferrer" className={NAV_LINK}>
              블로그
            </a>
            <a
              href={contact.githubUrl}
              target="_blank"
              rel="noreferrer"
              data-pdf-link
              className="ml-1 rounded-full bg-zinc-900 px-4 py-2.5 text-[15px] font-semibold text-white transition hover:bg-zinc-700 sm:px-5"
            >
              GitHub
            </a>
          </nav>
        </header>

        {/* Hero — 이름·직무와 어떤 문제를 다루는 사람인지 두 문장 */}
        <section className="grid items-center gap-10 pb-10 pt-4 sm:pb-14 sm:pt-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-12">
          <div className="flex min-w-0 flex-col gap-5">
            <h1 className="text-[30px] font-bold leading-[1.3] tracking-tight sm:text-[46px] sm:leading-[1.25]">
              {hero.headlineLead}{' '}
              <br />
              <span className="text-indigo-700">{hero.headlineAccent}</span>
            </h1>
            <p className="max-w-[620px] text-[17px] leading-[1.75] text-zinc-700 sm:text-lg">
              {hero.description}
            </p>
          </div>
          {/* 큰 화면에서만 사진 두 장 — 작은 화면에서는 대표 사례가 먼저 보이게 뺀다 */}
          <div className="group relative mx-auto hidden aspect-[20/21] w-full max-w-[320px] lg:block">
            <img
              src={portfolio.photos.back.src}
              alt={portfolio.photos.back.alt}
              className="absolute left-0 top-0 aspect-[4/5] w-[60%] -rotate-[5deg] rounded-[22px] border-[6px] border-white object-cover shadow-xl transition duration-500 group-hover:-translate-x-2 group-hover:-rotate-6"
            />
            <img
              src={portfolio.photos.front.src}
              alt={portfolio.photos.front.alt}
              className="absolute bottom-0 right-0 aspect-[4/5] w-[68%] rotate-3 rounded-[22px] border-[6px] border-white object-cover shadow-2xl transition duration-500 group-hover:translate-x-2 group-hover:rotate-[5deg]"
            />
          </div>
        </section>

        {/* 대표 사례 2건 — 설명 대신 실제 처리 흐름 도해 */}
        <section id="featured" aria-labelledby="featured-title" className="pb-16 sm:pb-20">
          <SectionHeading id="featured-title" title="백엔드에서 풀어낸 문제" />
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {featured.map((project, i) => (
              <FeaturedCard
                key={project.slug}
                index={i + 1}
                project={project}
                still={isExporting}
                onOpen={(el) => openProject(project.slug, el)}
              />
            ))}
          </div>
        </section>

        {/* 나머지 공개 사례 — 회사·개인 그룹별 */}
        <section id="projects" aria-labelledby="projects-title" className="scroll-mt-6 pb-24">
          <SectionHeading id="projects-title" title="그 밖의 사례" />
          <div className="mt-8 flex flex-col gap-12">
            {groups.map(({ group, projects }) => (
              <section key={group.name} aria-label={group.name} className="flex flex-col gap-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h3 className="text-lg font-bold tracking-tight sm:text-xl">
                    <span className="mr-2 text-sm font-semibold text-zinc-500">
                      {group.kind === '회사 프로젝트' ? '회사' : '개인'}
                    </span>
                    {group.name}
                  </h3>
                  {(group.period ?? group.subtitle) && (
                    <span className="text-sm text-zinc-600">{group.period ?? group.subtitle}</span>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {projects.map((project) => (
                    <CompactCard
                      key={project.slug}
                      project={project}
                      onOpen={(el) => openProject(project.slug, el)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>

        {/* 직접 만든 서비스 — 실제 화면 캡처와 바로 열기 */}
        <section id="services" aria-labelledby="services-title" className="pb-24">
          <SectionHeading id="services-title" title="직접 만든 서비스" />
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {portfolio.services.map((service) => {
              const detail = service.detailSlug
                ? supporting.find((p) => p.slug === service.detailSlug)
                : undefined
              return (
                <article
                  key={service.name}
                  className="flex gap-4 rounded-[20px] border border-zinc-200 bg-white p-4 sm:gap-6 sm:p-6"
                >
                  <div className="aspect-[390/720] w-[132px] shrink-0 self-start overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 sm:w-[168px]">
                    <img
                      src={service.image}
                      alt={service.alt}
                      loading="lazy"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="flex min-w-0 flex-col gap-3">
                    <h3 className="text-[19px] font-bold leading-snug">{service.name}</h3>
                    <p className="text-[15px] leading-[1.7] text-zinc-700">{service.desc}</p>
                    <p className="text-[13px] text-zinc-600">{service.note}</p>
                    <div className="mt-auto flex flex-wrap gap-2">
                      <a
                        href={service.url}
                        target="_blank"
                        rel="noreferrer"
                        data-pdf-link
                        className="rounded-lg bg-zinc-900 px-3.5 py-2.5 text-[14px] font-semibold text-white transition hover:bg-zinc-700"
                      >
                        {service.cta} <span aria-hidden>↗</span>
                        <span className="sr-only">(새 창)</span>
                      </a>
                      {detail && (
                        <button
                          type="button"
                          aria-haspopup="dialog"
                          onClick={(e) => openProject(detail.slug, e.currentTarget)}
                          className="rounded-lg border border-zinc-300 px-3.5 py-2.5 text-[14px] font-semibold text-zinc-900 transition hover:border-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                        >
                          만든 과정 보기<span className="sr-only"> — {detail.title}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <footer className="flex flex-wrap justify-between gap-3 border-t border-zinc-200 pb-12 pt-8 text-sm text-zinc-600">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>Java · Kotlin · Spring Boot · PostgreSQL · RabbitMQ</span>
        </footer>
      </div>

      {openSlug && <ProjectModal slug={openSlug} onClose={closeModal} />}

      {/* PDF 내보내기 전용 — 카드를 눌러야 보이는 상세를 화면 밖에 렌더해 둔다.
          inert로 키보드 Tab·스크린리더가 이 영역에 들어오지 않게 한다. */}
      <div aria-hidden inert className="pointer-events-none fixed left-[-99999px] top-0">
        <div ref={pdfProjectPagesRef}>
          {pdfProjects.map((project) => (
            <div key={project.slug} data-pdf-project={project.slug} className="w-[900px] bg-[#fafafa] p-10">
              <div className="rounded-2xl bg-white p-8 shadow-sm">
                <ProjectContent project={project} forPdf />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const NAV_LINK =
  'rounded-lg px-3 py-2.5 text-[15px] font-medium text-zinc-700 transition hover:text-zinc-900 sm:px-4'

const CARD_BUTTON =
  'group flex h-full w-full flex-col rounded-[20px] border border-zinc-200 bg-white text-left transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600'

function SectionHeading({ id, title, note }: { id: string; title: string; note?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-3 border-t-2 border-zinc-900 pt-4 sm:pt-5">
      <h2 id={id} className="text-[22px] font-bold tracking-tight sm:text-[30px]">
        {title}
      </h2>
      {note && <span className="text-[15px] text-zinc-600">{note}</span>}
    </div>
  )
}

function DetailCue() {
  return (
    <span aria-hidden className="mt-auto inline-flex items-center gap-1 pt-1 text-[15px] font-semibold text-indigo-700 transition-all group-hover:gap-2">
      자세히 보기
      <span aria-hidden>→</span>
    </span>
  )
}

const FEATURED_DIAGRAMS: Record<string, typeof ChunkResumeDiagram> = {
  'chunk-batch-optimization': ChunkResumeDiagram,
  'jeongsan-attack': ConfirmGuardDiagram,
}

/**
 * 대표 사례 카드 — 제목과 실제 처리 흐름 도해.
 * 카드 전체를 누르면 상세가 열리도록 제목 버튼의 ::after를 카드 전체로 늘리고,
 * 도해의 '다시 보기' 버튼은 그 위(z-10)에 따로 둔다 — 버튼 안에 버튼을 넣지 않는다.
 */
function FeaturedCard({
  index,
  project,
  still,
  onOpen,
}: {
  index: number
  project: PortfolioProject
  still: boolean
  onOpen: (opener: HTMLElement) => void
}) {
  const Diagram = FEATURED_DIAGRAMS[project.slug]
  return (
    <article className="relative flex flex-col gap-4 rounded-[20px] border border-zinc-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg sm:p-7">
      <span className="flex flex-wrap items-center gap-2 text-[13px] font-semibold">
        <span className="font-mono text-indigo-700">{String(index).padStart(2, '0')}</span>
        <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-zinc-700">{project.org}</span>
      </span>
      <h3 className="text-[21px] font-bold leading-snug sm:text-2xl">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={(e) => onOpen(e.currentTarget)}
          className="text-left after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-indigo-600"
        >
          {project.title}
        </button>
      </h3>
      {Diagram ? (
        <Diagram still={still} footer={<DetailCue />} />
      ) : (
        <>
          <span className="text-[16px] leading-[1.75] text-zinc-700">{project.tagline ?? project.summary[0]}</span>
          <DetailCue />
        </>
      )}
    </article>
  )
}

/** 전체 목록 카드 — 분류, 제목, 한 줄 소개만 */
function CompactCard({
  project,
  onOpen,
}: {
  project: PortfolioProject
  onOpen: (opener: HTMLElement) => void
}) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={(e) => onOpen(e.currentTarget)}
      className={`${CARD_BUTTON} gap-3 p-6`}
    >
      <span className="self-start rounded-md bg-indigo-50 px-2 py-0.5 text-[13px] font-semibold text-indigo-800">
        {project.category}
      </span>
      <span className="text-[19px] font-bold leading-snug">{project.title}</span>
      <span className="text-[15px] leading-[1.7] text-zinc-700">{project.tagline ?? project.summary[0]}</span>
      <DetailCue />
    </button>
  )
}
