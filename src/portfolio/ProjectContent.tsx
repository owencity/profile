import type { ReactNode } from 'react'
import {
  CATEGORY_STYLES,
  STATUS_STYLES,
  type PortfolioProject,
  type ProjectBullet,
  type ProjectDiagram,
  type ProjectSolution,
} from './data'

/** 상세는 문제 → 내 역할 → 대안·선택 → 대가·복구 → 검증 순서로 고정한다 */
export function ProjectContent({
  project,
  forPdf,
  titleId,
}: {
  project: PortfolioProject
  forPdf?: boolean
  /** 모달이 aria-labelledby로 가리킬 제목 id */
  titleId?: string
}) {
  const hasResult =
    project.result && (project.result.before || project.result.after || project.result.note)

  // 있는 단계만 이어서 번호를 매긴다 — 데이터가 없는 단계는 꾸며 넣지 않는다.
  const steps: { title: string; body: ReactNode }[] = []

  if (project.problemPoints && project.problemPoints.length > 0) {
    steps.push({ title: '문제', body: <BulletList bullets={project.problemPoints} forPdf={forPdf} /> })
  } else if (project.problem) {
    steps.push({ title: '문제', body: <p className="text-[17px] leading-8 text-zinc-800">{project.problem}</p> })
  }

  if (project.role && project.role.length > 0) {
    steps.push({
      title: '내 역할',
      body: (
        <div className="space-y-2">
          {project.role.map((line) => (
            <p key={line} className="text-[17px] leading-8 text-zinc-800">
              {line}
            </p>
          ))}
        </div>
      ),
    })
  }

  if (project.solutionPoints && project.solutionPoints.length > 0) {
    steps.push({
      title: '대안·선택',
      body: <BulletList bullets={project.solutionPoints} forPdf={forPdf} emphasizeTitle />,
    })
  } else if (project.solutionGroups && project.solutionGroups.length > 0) {
    steps.push({
      title: '대안·선택',
      body: (
        <div className="space-y-6">
          {project.solutionGroups.map((group) => (
            <div key={group.title}>
              <p className="text-base font-bold text-zinc-900">{group.title}</p>
              <div className="mt-3 space-y-4 border-l-2 border-zinc-100 pl-4">
                {group.items.map((s) => (
                  <SolutionItem key={s.label} solution={s} forPdf={forPdf} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ),
    })
  } else if (project.solutions && project.solutions.length > 0) {
    steps.push({
      title: '대안·선택',
      body: (
        <div className="space-y-4">
          {project.solutions.map((s) => (
            <SolutionItem key={s.label} solution={s} forPdf={forPdf} />
          ))}
        </div>
      ),
    })
  }

  if (project.tradeoffPoints && project.tradeoffPoints.length > 0) {
    steps.push({
      title: '대가·복구',
      body: <BulletList bullets={project.tradeoffPoints} forPdf={forPdf} emphasizeTitle />,
    })
  }

  if (project.resultPoints && project.resultPoints.length > 0) {
    steps.push({ title: '검증', body: <BulletList bullets={project.resultPoints} forPdf={forPdf} /> })
  } else if (hasResult) {
    steps.push({
      title: '검증',
      body: (
        <>
          {(project.result?.before || project.result?.after) && (
            <div className="mb-3 flex max-w-[640px] items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <div className="flex-1 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-900">Before</p>
                <p className="mt-1 text-base font-bold text-zinc-900">{project.result?.before}</p>
              </div>
              <span className="text-zinc-300">→</span>
              <div className="flex-1 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600">After</p>
                <p className="mt-1 text-base font-bold text-emerald-700">{project.result?.after}</p>
              </div>
            </div>
          )}
          {project.result?.note && (
            <p className="text-[17px] leading-8 text-zinc-800">{project.result.note}</p>
          )}
        </>
      ),
    })
  }

  return (
    <div>
      <p className="text-sm font-medium text-zinc-600">{project.org}</p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            CATEGORY_STYLES[project.category] ?? 'border-zinc-100 bg-zinc-50 text-zinc-600'
          }`}
        >
          {project.category}
        </span>
        {project.status && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[project.status]}`}
          >
            {project.status}
          </span>
        )}
        {project.period && <span className="text-xs text-zinc-700">{project.period}</span>}
      </div>
      <h1
        id={titleId}
        className="mt-3 pr-14 text-[26px] font-bold leading-snug tracking-tight text-zinc-900 sm:pr-20 sm:text-[34px]"
      >
        {project.title}
      </h1>

      {project.highlight && (
        <div className="mt-5 flex max-w-[640px] flex-col gap-2 rounded-2xl bg-zinc-100 p-5">
          <span className="text-sm font-semibold text-zinc-600">{project.highlight.label}</span>
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="font-mono text-lg text-zinc-600 line-through">
              {project.highlight.before}
            </span>
            <span aria-hidden className="text-zinc-600">
              →
            </span>
            <span className="font-mono text-4xl font-bold leading-none text-indigo-700">
              {project.highlight.after}
            </span>
          </div>
          <span className="text-[15px] font-semibold text-zinc-900">{project.highlight.delta}</span>
        </div>
      )}

      {project.diagram && (
        <DiagramFigure diagram={project.diagram} forPdf={forPdf} className="mt-6" />
      )}
      {project.diagrams?.map((d) => (
        <DiagramFigure key={d.src} diagram={d} forPdf={forPdf} className="mt-4" />
      ))}

      <ol className="mt-4">
        {steps.map((step, i) => (
          <DetailSection key={step.title} index={i + 1} title={step.title}>
            {step.body}
          </DetailSection>
        ))}
      </ol>

      {project.aiNote && (
        <aside className="mt-8 max-w-[860px] rounded-2xl border border-zinc-200 bg-zinc-50 p-5 sm:p-6">
          <p className="text-[13px] font-semibold text-zinc-600">AI 협업 · 직접 검증한 판단</p>
          <h2 className="mt-1.5 text-lg font-bold leading-snug text-zinc-900">{project.aiNote.title}</h2>
          <div className="mt-2 space-y-2">
            {project.aiNote.body.map((line) => (
              <p key={line} className="text-[16px] leading-7 text-zinc-800">
                {line}
              </p>
            ))}
          </div>
        </aside>
      )}

      {project.links && project.links.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {project.links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              data-pdf-link
              className="rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-[15px] font-semibold text-zinc-900 transition hover:border-zinc-900"
            >
              {link.label} <span aria-hidden>↗</span>
              <span className="sr-only">(새 창)</span>
            </a>
          ))}
        </div>
      )}

      {project.techStack.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-6">
          {project.techStack.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-800"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function BulletList({
  bullets,
  forPdf,
  emphasizeTitle,
}: {
  bullets: ProjectBullet[]
  forPdf?: boolean
  emphasizeTitle?: boolean
}) {
  return (
    <ul className="space-y-4">
      {bullets.map((b) => (
        <li key={b.text}>
          <div className="flex gap-3">
            <span aria-hidden className="mt-[0.8rem] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-zinc-900" />
            <span
              className={`text-[17px] leading-8 text-zinc-900${emphasizeTitle ? ' font-bold' : ''}`}
            >
              {b.text}
            </span>
          </div>
          {b.sub && b.sub.length > 0 && (
            <ul className="mt-2 space-y-2 pl-[1.3rem]">
              {b.sub.map((line) => (
                <li key={line} className="flex gap-3">
                  <span aria-hidden className="mt-[0.8rem] h-1.5 w-1.5 flex-shrink-0 rounded-full border border-zinc-900" />
                  <span className="text-[16px] leading-8 text-zinc-800">{line}</span>
                </li>
              ))}
            </ul>
          )}
          {b.diagram && (
            <DiagramFigure diagram={b.diagram} forPdf={forPdf} className="mt-3" />
          )}
        </li>
      ))}
    </ul>
  )
}

function SolutionItem({
  solution,
  forPdf,
}: {
  solution: ProjectSolution
  forPdf?: boolean
}) {
  return (
    <div>
      <p className="text-base font-semibold text-zinc-900">{solution.label}</p>
      <p className="mt-1 text-[17px] leading-8 text-zinc-800">{solution.desc}</p>
      {solution.diagram && (
        <DiagramFigure diagram={solution.diagram} forPdf={forPdf} className="mt-3" />
      )}
    </div>
  )
}

function DiagramFigure({
  diagram,
  forPdf,
  className,
}: {
  diagram: ProjectDiagram
  forPdf?: boolean
  className?: string
}) {
  const image = <img src={forPdf ? diagram.pdfSrc : diagram.src} alt={diagram.alt} className="w-full" />

  return (
    <figure
      className={`mx-auto max-w-[1240px] rounded-xl border border-zinc-200 bg-zinc-50 p-4 transition ${
        diagram.href ? 'hover:border-blue-400' : ''
      } ${className ?? ''}`}
    >
      {diagram.href ? (
        <a href={diagram.href} target="_blank" rel="noreferrer" className="block">
          {image}
        </a>
      ) : (
        image
      )}
      {diagram.caption && (
        <figcaption className="mt-3 max-w-[100ch] border-t border-zinc-200 pt-3 text-sm leading-7 text-zinc-900">
          {diagram.caption}
        </figcaption>
      )}
    </figure>
  )
}

function DetailSection({
  index,
  title,
  children,
}: {
  index: number
  title: string
  children: ReactNode
}) {
  return (
    <li className="mt-7 list-none">
      <h2 className="flex items-baseline gap-2 text-lg font-bold tracking-tight text-indigo-700">
        <span className="font-mono text-sm text-indigo-500">{String(index).padStart(2, '0')}</span>
        {title}
      </h2>
      <div className="mt-2">{children}</div>
    </li>
  )
}
