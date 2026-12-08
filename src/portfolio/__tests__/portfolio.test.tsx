import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import {
  getHomeSections,
  getPdfProjectOrder,
  getProjectBySlug,
  getPublicProjects,
  portfolio,
} from '../data'
import { nextFocusIndex } from '../focusTrap'
import { ChunkResumeDiagram, ConfirmGuardDiagram } from '../ProcessDiagrams'
import { CHUNK_DWELL_MS, CHUNK_FINAL_STEP, CONFIRM_DWELL_MS, CONFIRM_FINAL_STEP, CONFIRM_ROWS, chunkCells } from '../processSteps'
import { PortfolioHome } from '../PortfolioHome'
import { ProjectContent } from '../ProjectContent'
import { ProjectModal } from '../ProjectModal'

/**
 * 측정 원본과 아직 대조하지 못한 수치 — 첫 화면·카드·상세·도해·PDF 어디에도 나가면 안 된다.
 * 원본 대조가 끝나 복원할 때는 이 목록에서 해당 항목을 빼고 근거를 남긴다.
 */
const UNVERIFIED = [
  '23초',
  '30분 34초',
  '26분',
  '24,000',
  '48회',
  '0.83',
  '2.56',
  '8.84',
  '5.12',
  '56,446',
  '0건',
  '10분',
  '30초',
  '46개',
  '63개',
  '9단계',
  '77.8',
  '98%',
  '99.85',
  '6단계',
  '4.1.1',
  'PaddleOCR',
]
const UNVERIFIED_DIAGRAMS = ['chunk-100k-comparison', 'chunk-superlinear-curve']
const HIDDEN_SLUGS = [
  'legacy-stack-migration',
  'history-query-precompute',
  'postgresql-vs-mysql-benchmark',
  'excel-upload-pipeline',
  'excel-sync-automation',
  'zero-downtime-schema-migration',
  'incident-response-data-integrity',
]
const STEP_ORDER = ['문제', '내 역할', '대안·선택', '대가·복구', '검증']

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&')

describe('홈 구성', () => {
  it('대표 2건은 회사 상품 대량 검증과 개인 정산어택, 보조는 대방어지도다', () => {
    const { featured, supporting, groups } = getHomeSections()
    expect(featured.map((p) => p.slug)).toEqual(['chunk-batch-optimization', 'jeongsan-attack'])
    expect(supporting.map((p) => p.slug)).toEqual(['bangeo-map'])
    // 전체 목록: 회사 3건 + 개인 1건, 대표·보조와 겹치지 않는다
    const rest = groups.flatMap((g) => g.projects.map((p) => p.slug))
    expect(rest).toEqual([
      'event-driven-integration',
      'product-data-integrity',
      'blue-green-recovery',
      'pr-review-pipeline',
    ])
  })

  it('hidden 사례 7건은 데이터에 남되 화면·PDF 어디에도 나오지 않는다', () => {
    for (const slug of HIDDEN_SLUGS) {
      expect(getProjectBySlug(slug)?.hidden).toBe(true)
    }
    const shown = getPdfProjectOrder().map((p) => p.slug)
    for (const slug of HIDDEN_SLUGS) expect(shown).not.toContain(slug)
    const html = renderToStaticMarkup(<PortfolioHome />)
    for (const slug of HIDDEN_SLUGS) {
      expect(html).not.toContain(`data-pdf-project="${slug}"`)
      expect(html).not.toContain(getProjectBySlug(slug)!.title)
    }
  })

  it('PDF 상세 페이지 순서는 홈과 같고 공개 사례를 빠짐없이 담는다', () => {
    const order = getPdfProjectOrder().map((p) => p.slug)
    expect(order).toEqual([
      'chunk-batch-optimization',
      'jeongsan-attack',
      'event-driven-integration',
      'product-data-integrity',
      'blue-green-recovery',
      'pr-review-pipeline',
      'bangeo-map',
    ])
    expect(new Set(order)).toEqual(new Set(getPublicProjects().map((p) => p.slug)))
  })

  it('첫 화면은 백엔드 정체성 중심이고, 대표 사례 → 그 밖의 사례 → 서비스 → footer 순서다', () => {
    const html = renderToStaticMarkup(<PortfolioHome />)
    // 화면 밖 PDF용 상세 페이지 앞까지가 실제 화면이다
    const page = html.slice(0, html.indexOf('data-pdf-project'))
    const h1 = text(page.match(/<h1[^>]*>.*?<\/h1>/)![0])
    expect(h1).toContain('Java/Spring 백엔드 개발자')
    expect(h1).toContain('김동규')
    // 직무 외에 지금 하는 일의 구체적인 맥락(유통사 상품 관리 백오피스)을 밝힌다
    expect(portfolio.hero.description).toMatch(/유통사.*상품.*백오피스/)
    // 약어는 상세에서만 — 첫 화면 소개에는 쓰지 않는다
    expect(portfolio.hero.description).not.toContain('PIM')
    expect(text(page)).not.toMatch(/오케스트레이터|Claude Code|컨텍스트 엔지니어링|AI와 일하는 방식/)
    // 대표 사례로 점프하는 nav/hero CTA는 없다
    expect(page).not.toContain('href="#featured"')
    expect(text(page)).toContain('백엔드에서 풀어낸 문제')
    const featuredAt = page.indexOf('id="featured"')
    const listAt = page.indexOf('id="projects"')
    const servicesAt = page.indexOf('id="services"')
    const footerAt = page.indexOf('<footer')
    expect(featuredAt).toBeGreaterThan(0)
    expect(featuredAt).toBeLessThan(listAt)
    expect(listAt).toBeLessThan(servicesAt)
    expect(servicesAt).toBeLessThan(footerAt)
  })

  it('서비스 쇼케이스는 실제 캡처·서비스 직접 열기 링크를 갖고, 대방어지도 상세로 들어갈 수 있다', () => {
    const html = renderToStaticMarkup(<PortfolioHome />)
    const services = html.slice(html.indexOf('id="services"'), html.indexOf('<footer'))
    expect(services).toContain('src="/projects/service-jeongsan.webp"')
    expect(services).toContain('src="/projects/service-bangeo.webp"')
    // 정산어택은 Google Play 공개 페이지로 통일한다(홈·PDF 같은 링크)
    expect(services).toContain('href="https://play.google.com/store/apps/details?id=app.jeongsan&amp;hl=ko"')
    expect(services).toContain('Google Play에서 보기')
    expect(services).not.toContain('jungsan.devkdk.com/jungsan')
    expect(services).toContain('서비스 열기')
    expect(services.match(/data-pdf-link/g)?.length).toBe(2)
    expect(services).toContain('예시 데이터')
    expect(services).toContain('href="https://jungsan.devkdk.com/bangeo/index.html"')
    expect(services.match(/target="_blank"/g)?.length).toBe(2)
    expect(services.match(/aria-haspopup="dialog"/g)?.length).toBe(1)
    expect(services).toContain(getProjectBySlug('bangeo-map')!.title)
  })

  it('AI 협업 사례는 정산어택 상세에만 있다', () => {
    const withAi = getPublicProjects().filter((p) => p.aiNote)
    expect(withAi.map((p) => p.slug)).toEqual(['jeongsan-attack'])
  })
})

describe('미확정 수치 비노출', () => {
  const homeHtml = renderToStaticMarkup(<PortfolioHome />)

  it('홈 화면과 PDF용 상세 마크업 전체에 미확정 수치가 없다', () => {
    const all = text(homeHtml)
    for (const n of UNVERIFIED) expect(all, n).not.toContain(n)
  })

  it('공개 사례의 데이터(설명·도해 대체텍스트 포함)에도 미확정 수치가 없다', () => {
    const dump = JSON.stringify({ hero: portfolio.hero, projects: getPublicProjects() })
    for (const n of UNVERIFIED) expect(dump, n).not.toContain(n)
    for (const d of UNVERIFIED_DIAGRAMS) expect(dump, d).not.toContain(d)
  })

  it('공개 사례 카드·상세에 전후 수치 박스(highlight)가 없다', () => {
    for (const p of getPublicProjects()) expect(p.highlight, p.slug).toBeUndefined()
  })
})

describe('상세 5단계', () => {
  it('공개 사례마다 문제·내 역할·대안·선택·검증이 있고, 단계 순서가 고정돼 있다', () => {
    for (const project of getPublicProjects()) {
      const html = renderToStaticMarkup(<ProjectContent project={project} />)
      const titles = Array.from(html.matchAll(/<h2[^>]*><span[^>]*>\d{2}<\/span>([^<]+)<\/h2>/g)).map(
        (m) => m[1],
      )
      for (const required of ['문제', '내 역할', '대안·선택', '검증']) {
        expect(titles, `${project.slug}: ${required}`).toContain(required)
      }
      const order = titles.map((t) => STEP_ORDER.indexOf(t))
      expect(order, project.slug).toEqual([...order].sort((a, b) => a - b))
      // 번호는 빠진 단계 없이 01부터 이어진다
      const numbers = Array.from(html.matchAll(/<h2[^>]*><span[^>]*>(\d{2})<\/span>/g)).map((m) => Number(m[1]))
      expect(numbers).toEqual(numbers.map((_, i) => i + 1))
    }
  })

  it('대표 2건은 대가·복구 단계까지 모두 갖춘다', () => {
    for (const project of getHomeSections().featured) {
      const html = renderToStaticMarkup(<ProjectContent project={project} />)
      expect(html, project.slug).toContain('대가·복구')
    }
  })

  it('PDF용 상세는 도해를 래스터 이미지로, 링크는 PDF 주석용 표시를 단다', () => {
    const pr = getProjectBySlug('pr-review-pipeline')!
    const pdf = renderToStaticMarkup(<ProjectContent project={pr} forPdf />)
    expect(pdf).toContain('/projects/pr-review-pipeline.png')
    expect(pdf).not.toContain('/projects/pr-review-pipeline.svg')
    const screen = renderToStaticMarkup(<ProjectContent project={pr} />)
    expect(screen).toContain('/projects/pr-review-pipeline.svg')

    const js = getProjectBySlug('jeongsan-attack')!
    const jsHtml = renderToStaticMarkup(<ProjectContent project={js} forPdf />)
    for (const link of js.links!) {
      expect(jsHtml).toContain(`href="${link.url}"`)
    }
    expect(jsHtml.match(/data-pdf-link/g)?.length).toBe(js.links!.length)
  })

  it('공개 사례의 외부 링크는 모두 https이며 새 창 안내가 있다', () => {
    for (const p of getPublicProjects()) {
      for (const link of p.links ?? []) expect(link.url, p.slug).toMatch(/^https:\/\//)
    }
    const html = renderToStaticMarkup(<ProjectContent project={getProjectBySlug('bangeo-map')!} />)
    expect(html).toContain('href="https://jungsan.devkdk.com/bangeo/index.html"')
    expect(html).toContain('(새 창)')
  })
})

describe('상세 모달 접근성', () => {
  it('dialog 역할·aria-modal을 갖고, 제목을 aria-labelledby로 가리킨다', () => {
    const html = renderToStaticMarkup(<ProjectModal slug="jeongsan-attack" onClose={() => {}} />)
    expect(html).toContain('role="dialog"')
    expect(html).toContain('aria-modal="true"')
    const labelledBy = html.match(/aria-labelledby="([^"]+)"/)?.[1]
    expect(labelledBy).toBeTruthy()
    expect(html).toContain(`<h1 id="${labelledBy}"`)
    expect(html).toContain('aria-label="상세 닫기"')
  })

  it('없는 slug면 아무것도 그리지 않는다', () => {
    expect(renderToStaticMarkup(<ProjectModal slug="nope" onClose={() => {}} />)).toBe('')
  })

  it('홈 카드는 dialog를 여는 버튼이다', () => {
    const html = renderToStaticMarkup(<PortfolioHome />)
    const cards = html.match(/<button type="button" aria-haspopup="dialog"/g) ?? []
    expect(cards.length).toBe(getPublicProjects().length)
  })

  it('Tab은 끝에서 처음으로, Shift+Tab은 처음에서 끝으로 감싼다', () => {
    expect(nextFocusIndex(-1, 3, false)).toBe(0)
    expect(nextFocusIndex(-1, 3, true)).toBe(2)
    expect(nextFocusIndex(0, 3, false)).toBe(1)
    expect(nextFocusIndex(2, 3, false)).toBe(0)
    expect(nextFocusIndex(0, 3, true)).toBe(2)
    expect(nextFocusIndex(1, 3, true)).toBe(0)
    expect(nextFocusIndex(0, 1, false)).toBe(0)
    expect(nextFocusIndex(0, 0, false)).toBe(-1)
  })
})

describe('대표 사례 처리 흐름 도해', () => {
  it('유한 재생: 상품 약 12초, 정산 약 11초이고 실패·409 장면에 가장 오래 머문다', () => {
    const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
    expect(CHUNK_DWELL_MS).toHaveLength(CHUNK_FINAL_STEP)
    expect(CONFIRM_DWELL_MS).toHaveLength(CONFIRM_FINAL_STEP)
    expect(sum(CHUNK_DWELL_MS)).toBeGreaterThanOrEqual(11000)
    expect(sum(CHUNK_DWELL_MS)).toBeLessThanOrEqual(13000)
    expect(sum(CONFIRM_DWELL_MS)).toBeGreaterThanOrEqual(10000)
    expect(sum(CONFIRM_DWELL_MS)).toBeLessThanOrEqual(12000)
    // 장면 4 = 4번 묶음 실패, 장면 3 = 409 거절이 처음 보이는 장면
    expect(chunkCells(4).first[3]).toBe('failed')
    expect(Math.max(...CHUNK_DWELL_MS)).toBe(CHUNK_DWELL_MS[4])
    const reject = CONFIRM_ROWS.find((r) => r.result?.tone === 'bad')!
    expect(Math.max(...CONFIRM_DWELL_MS)).toBe(CONFIRM_DWELL_MS[reject.resultAt!])
  })

  it('청크 도해: 1차에서 4번 실패, 재실행은 1~3번을 건너뛰고 4번부터 완료한다', () => {
    const start = chunkCells(0)
    expect(start.first.every((c) => c === 'pending')).toBe(true)
    expect(start.retryVisible).toBe(false)
    const failed = chunkCells(4)
    expect(failed.first).toEqual(['done', 'done', 'done', 'failed', 'pending', 'pending'])
    expect(failed.retryVisible).toBe(false)
    const resuming = chunkCells(5)
    expect(resuming.retry).toEqual(['skipped', 'skipped', 'skipped', 'running', 'pending', 'pending'])
    const end = chunkCells(CHUNK_FINAL_STEP)
    expect(end.first).toEqual(['done', 'done', 'done', 'failed', 'pending', 'pending'])
    expect(end.retry).toEqual(['skipped', 'skipped', 'skipped', 'done', 'done', 'done'])
  })

  it('정산 도해: 바뀐 입력으로는 409 거절, 다시 확인한 뒤에만 확정', () => {
    const reject = CONFIRM_ROWS.find((r) => r.result?.tone === 'bad')!
    const ok = CONFIRM_ROWS.find((r) => r.result?.tone === 'good')!
    expect(reject.result!.text).toContain('409')
    expect(reject.hash).toBe(CONFIRM_ROWS[0].hash) // 미리보기 때 해시로 확정 요청
    expect(ok.hash).toBe(CONFIRM_ROWS[1].hash) // 바뀐 입력을 다시 확인한 해시
    expect(reject.resultAt!).toBeLessThan(ok.at)
  })

  it('정지 상태(PDF·동작 줄이기)는 마지막 장면을 보여 주고 다시 보기 버튼이 없다', () => {
    const chunk = renderToStaticMarkup(<ChunkResumeDiagram still />)
    expect(chunk).toContain('role="img"')
    expect(chunk).toContain('완료된 묶음은 보존, 미완료 4~6번만 다시 처리')
    expect(text(chunk)).not.toMatch(/자동/)
    expect(chunk).not.toContain('다시 보기')
    const confirm = renderToStaticMarkup(<ConfirmGuardDiagram still />)
    expect(confirm).toContain('409 거절')
    expect(confirm).toContain('이전 미리보기로 확정')
    expect(confirm).toContain('바뀐 금액을 다시 확인한 뒤에만 확정')
    expect(confirm).not.toContain('opacity-0')
    expect(confirm).not.toContain('다시 보기')
  })

  it('홈 대표 카드: 도해가 카드 버튼 밖에 있고, 다시 보기는 카드 버튼과 겹치지 않는 별도 버튼이다', () => {
    const html = renderToStaticMarkup(<PortfolioHome />)
    const featured = html.slice(html.indexOf('id="featured"'), html.indexOf('id="projects"'))
    expect(featured.match(/role="img"/g)?.length).toBe(2)
    // 버튼 안에 버튼이 없다: 모든 <button ...>은 다음 <button 전에 닫힌다
    const buttons = featured.split('<button').slice(1)
    for (const b of buttons) expect(b.indexOf('</button>')).toBeGreaterThan(-1)
    for (const b of buttons) expect(b.slice(0, b.indexOf('</button>'))).not.toContain('role="img"')
    expect(featured.match(/aria-label="[^"]+ 다시 보기"/g)?.length).toBe(2)
    // 대표 카드에는 반복 설명(요약·요점)을 다시 넣지 않는다
    for (const p of getHomeSections().featured) {
      expect(featured).not.toContain(p.tagline!)
      for (const k of p.keyPoints ?? []) expect(featured).not.toContain(k)
    }
  })
})
