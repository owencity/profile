export type ProjectStatus = '완료' | '진행 중' | '시작 전'

export type ProjectDiagram = {
  src: string
  /** PDF 내보내기(html2canvas)는 <img src="*.svg">를 제대로 못 읽어서, 캡처용으로만 쓰는 래스터 버전 */
  pdfSrc: string
  alt: string
  caption?: string
  /** 지정하면 도해 전체가 이 주소로 가는 링크가 된다 */
  href?: string
}

export type ProjectSolution = {
  label: string
  desc: string
  diagram?: ProjectDiagram
}

export type ProjectSolutionGroup = {
  title: string
  items: ProjectSolution[]
}

export type ProjectResult = {
  before?: string
  after?: string
  note?: string
}

export type ProjectHighlight = {
  label: string
  before: string
  after: string
  delta: string
}

export type ProjectGroup = {
  name: string
  kind: '회사 프로젝트' | '사이드 프로젝트'
  period?: string
  /** 기간이 없는 그룹의 헤더 오른쪽에 대신 보여줄 한 줄 */
  subtitle?: string
  /** 그룹 헤더 아래에 붙는 짧은 사실들 — 실사용 시점, 추가 업무 등 */
  facts?: { label: string; text: string }[]
  /** 그룹 헤더에 표시할 소속 — 약칭과 로고 */
  org?: { label: string; logo: string }
  projects: PortfolioProject[]
}

/** 개조식 불릿. sub로 한 단계 중첩, diagram으로 그 항목 바로 아래 도해를 붙인다. */
export type ProjectBullet = {
  text: string
  sub?: string[]
  diagram?: ProjectDiagram
}

export type PortfolioProject = {
  slug: string
  title: string
  category: string
  /** 근거로 확인한 상태만 적는다 — 모르면 비워 둔다 */
  status?: ProjectStatus
  org: string
  period?: string
  techStack: string[]
  summary: string[]
  /** 홈 카드에 보여줄 한 줄 소개 — 없으면 summary 첫 줄 */
  tagline?: string
  /** 홈 카드의 전·후 수치 박스 */
  highlight?: ProjectHighlight
  diagram?: ProjectDiagram
  /** 맨 위 diagram 바로 다음에 이어서 렌더링되는 추가 도해들 */
  diagrams?: ProjectDiagram[]
  problem?: string
  solutions?: ProjectSolution[]
  solutionGroups?: ProjectSolutionGroup[]
  result?: ProjectResult
  /** 개조식 구조. 지정하면 problem/solutionGroups/result 대신 이쪽이 렌더링된다. */
  problemPoints?: ProjectBullet[]
  solutionPoints?: ProjectBullet[]
  resultPoints?: ProjectBullet[]
  /** 상세 2단계 '내 역할' — 문제와 대안·선택 사이에 렌더링된다 */
  role?: string[]
  /** 상세 4단계 '대가·복구' — 선택으로 포기한 성질과 보완 장치 */
  tradeoffPoints?: ProjectBullet[]
  /** 홈 카드에 짧게 보여줄 요점 2~3개 — 수치 대신 구조를 적는다 */
  keyPoints?: string[]
  /** 이 사례와 직접 관련된 AI 협업 검증 사례 — 홈 전면이 아니라 상세에서만 보여준다 */
  aiNote?: { title: string; body: string[] }
  links?: { label: string; url: string }[]
  /** true면 화면·PDF에는 노출하지 않되 데이터는 남겨둔다(재정리 예정 등) */
  hidden?: boolean
}

export const CATEGORY_STYLES: Record<string, string> = {
  아키텍처: 'bg-indigo-50 text-indigo-700 border-indigo-100',
  '데이터 처리': 'bg-amber-50 text-amber-700 border-amber-100',
  마이그레이션: 'bg-purple-50 text-purple-700 border-purple-100',
  안정성: 'bg-rose-50 text-rose-700 border-rose-100',
  '사이드 프로젝트': 'bg-sky-50 text-sky-700 border-sky-100',
}

export const STATUS_STYLES: Record<ProjectStatus, string> = {
  완료: 'bg-emerald-100 text-emerald-800',
  '진행 중': 'bg-blue-100 text-blue-800',
  '시작 전': 'bg-zinc-100 text-zinc-600',
}

export const portfolio = {
  /** 소개 영역에 겹쳐 놓는 사진 두 장 — front가 앞, back이 뒤 */
  photos: {
    front: { src: '/portfolio-photo-1.webp', alt: '공항 탑승교에서 뒤돌아 웃고 있는 김동규' },
    back: { src: '/portfolio-photo-2.webp', alt: '산 정상 표지석 옆에 선 김동규' },
  },
  mascotUrl: '/brand.png',
  hero: {
    headlineLead: 'Java/Spring 백엔드 개발자',
    headlineAccent: '김동규입니다.',
    description:
      '지금은 유통사에서 상품 정보를 한곳에서 관리하는 백오피스를 개발합니다. 상품 업로드가 중간에 끊겨도 마친 작업은 남기고, 정산 금액이 바뀌면 예전 금액으로 확정할 수 없게 했습니다.',
  },
  /** 홈 맨 앞 대표 사례 2건과 그 뒤의 보조 사례 1건. 나머지 공개 사례는 전체 목록에 들어간다. */
  featuredSlugs: ['chunk-batch-optimization', 'jeongsan-attack'],
  supportingSlugs: ['bangeo-map'],
  /** 홈 맨 아래, 직접 만든 서비스의 실제 화면 — detailSlug가 있으면 상세 모달도 연다 */
  services: [
    {
      name: '정산어택',
      url: 'https://play.google.com/store/apps/details?id=app.jeongsan&hl=ko',
      cta: 'Google Play에서 보기',
      image: '/projects/service-jeongsan.webp',
      alt: '정산어택 총무 정산 미리보기 화면 캡처(예시 데이터). 응답하지 않은 참여자 안내와 대신 응답 넣기 버튼, 참여자별 1·2차 참석·음주 여부와 한 사람당 금액, 합계, 지금 계산하기 버튼이 보인다.',
      note: '화면: 예시 데이터로 캡처한 총무 정산 미리보기',
      desc: '1·2차마다 참석자와 음주 여부가 다른 모임에서, 누가 누구에게 얼마를 보낼지 계산하고 총무가 확정하는 앱입니다.',
    },
    {
      name: '대방어지도',
      url: 'https://jungsan.devkdk.com/bangeo/index.html',
      cta: '서비스 열기',
      image: '/projects/service-bangeo.webp',
      alt: '대방어지도 공개 화면 캡처. 서울·경기 별점 4.5 이상 맛집 지도로, 지역·별점 필터와 별점 확인 맛집·사용자 제보 전환 버튼, 지도 위 맛집 표시가 보인다.',
      note: '화면: 실제 공개 지도',
      desc: '서울·경기의 별점 4.5 이상 대방어·방어회 맛집 지도입니다. 새 가게는 지도 링크나 직접 찍은 핀으로 제보할 수 있습니다.',
      detailSlug: 'bangeo-map',
    },
  ] as { name: string; url: string; cta: string; image: string; alt: string; note: string; desc: string; detailSlug?: string }[],
  introParagraphs: [
    '어느 환경에서든 비효율의 원인을 분석하고 개선하는 백엔드 엔지니어입니다.',
    'PIM(상품관리)팀의 엑셀 기반 수작업을 발견하고 업무 프로세스를 분석했습니다. 이를 바탕으로 상품 정보 통합관리 시스템(PIM/MDM)의 개발을 완료하고, 업무 절차를 9단계에서 2단계로 축소했습니다(77.8% 축소).',
    '동작 원리와 설계 배경을 이해하는 데 관심이 많으며, 이를 바탕으로 문제에 적합한 기술과 구현 방식을 선택해 적용합니다.',
    '사내 실무자와의 인터뷰를 통해 업무 비효율을 파악하고 개선하는 사내 FDE 역할도 수행하고 있습니다.',
  ],
  /** 공개 화면에는 개인 이메일·전화번호를 두지 않는다 */
  contact: {
    githubLabel: 'owencity.github.io',
    githubUrl: 'https://owencity.github.io/',
  },
  career: {
    startDate: '2025-03-01',
    company: '유통업 · Backend Developer',
    period: '2025.03 ~ 재직 중 · 정규직 · 개발팀',
    project: '상품 정보 통합관리 시스템(PIM/MDM) · 개발 2명, 주 개발자로 핵심 기능 개발 및 시스템 전환 주도',
  },
  education: {
    degree: '컴퓨터공학 학사 (학점은행제 · 국가평생교육진흥원)',
    degreePeriod: '2027.03 졸업 예정',
    priorSchool: '서영대학교 보건행정과',
    priorSchoolPeriod: '2017.02 ~ 2019.02 졸업',
    bootcamp: '백엔드 자바 부트캠프 · 2024.01 ~ 2024.06',
    certificates: ['정보처리기사 · 2024.12'],
  },
  skills: {
    backend: ['Java', 'Kotlin', 'Spring Boot', 'JPA', 'Spring JDBC', 'PostgreSQL', 'MySQL', 'RabbitMQ'],
    tools: [
      'Jenkins', 'Docker', 'Nginx', 'Liquibase', 'Loki', 'Alertmanager', 'Grafana',
      'AWS EC2·RDS·S3', 'OCI', 'Claude Code', 'Codex', 'n8n',
    ],
  },
  projectGroups: [
    {
      name: '상품 정보 통합관리 시스템(PIM/MDM)',
      kind: '회사 프로젝트',
      period: '2025.03 ~ 현재 · 개발 2명 · 주 개발자',
      org: { label: 'MK', logo: '/mk-logo.png' },
      projects: [
      {
        slug: 'chunk-batch-optimization',
        title: '상품 업로드가 중간에 끊기면 어디서 다시 시작할까?',
        category: '데이터 처리',
        status: '완료',
        org: '상품 정보 통합관리 시스템(PIM/MDM)',
        tagline: '대량 상품 검증이 긴 트랜잭션 하나에 묶여 끝나지 않던 문제를, 커밋 경계를 다시 잡아 풀었습니다.',
        keyPoints: ['중복은 업로드 전체에서 한 번 먼저', '행 검증은 청크마다 커밋', '끊기면 남은 청크부터 재개'],
        techStack: ['Java 21', 'Spring Boot 3.x', 'PostgreSQL 16', 'JDBC Batch'],
        summary: [
          '대량 상품 엑셀 검증을 한 트랜잭션 안에서 처리하다 작업이 길어져 끝까지 완료되지 않는 병목이 있었습니다.',
          '업로드 전체 중복만 먼저 검사하고 검증 본문은 청크 단위로 나눠 커밋하도록 바꿨습니다.',
          '전체 일괄 롤백을 포기하는 대신 청크별 처리 상태를 기록해 중단 지점부터 이어 실행합니다.',
        ],
        problemPoints: [
          {
            text: '상품을 엑셀로 대량 업로드하면 행마다 중복·유효성 검증을 거치는데, 행 수가 늘수록 검증 시간이 행 수보다 가파르게 늘었습니다.',
          },
          {
            text: '데이터를 나눠 검증하더라도 마지막에 한 번만 커밋하면 긴 트랜잭션이 그대로 남아, 대량 업로드 검증이 끝까지 완료되지 않았습니다.',
          },
          {
            text: '별도 상품 조회 작업은 행마다 DB를 한 번씩 조회해, 요청 수가 행 수만큼 늘어났습니다.',
          },
        ],
        role: [
          '처리 방식별 병목 원인 비교, 청크 단위 커밋과 청크 처리 상태 관리 설계·구현, 건당 조회의 묶음 조회 전환을 맡았습니다.',
        ],
        solutionPoints: [
          {
            text: '원인 좁히기 — 처리 단위보다 커밋 경계가 문제',
            sub: [
              '데이터를 나눠 검증해도 커밋을 마지막에 한 번만 하면 끝나지 않아, 하나로 길게 이어진 트랜잭션이 병목이라고 판단했습니다.',
              '검사는 같은 행을 여러 번 훑으며 판정을 갱신하는데, 한 트랜잭션 안에서는 갱신 전 버전이 정리되지 않아 훑을 양이 계속 늘어났습니다.',
            ],
          },
          {
            text: '중복은 업로드 전체에서 먼저, 행 검증은 청크마다 커밋',
            sub: [
              '중복을 청크 단위로만 보면 서로 다른 청크에 걸친 건을 놓칩니다. 업로드 전체의 중복을 먼저 한 번 검사하고, 행 검증만 청크로 나눴습니다.',
              '청크마다 커밋해 쌓인 변경을 정리하고, 다음 청크는 이전 갱신 부담 없이 검증하게 했습니다.',
            ],
          },
          {
            text: '건당 조회를 묶음 조회로',
            sub: [
              '행마다 보내던 조회를 IN 절 묶음 조회로 바꾸고, 묶음 크기를 고정해 같은 형태의 쿼리가 반복되도록 했습니다.',
              'IN 조회는 결과 순서를 보장하지 않아, 결과를 키 기준 맵에 담은 뒤 원래 요청 순서대로 다시 꺼냈습니다.',
            ],
          },
        ],
        tradeoffPoints: [
          {
            text: '포기한 것 — 업로드 전체를 한 번에 되돌리기',
            sub: ['청크마다 커밋하면 업로드 전체를 한 번에 롤백할 수 없습니다.'],
          },
          {
            text: '보완 — 청크별 처리 상태를 남기고 이어서 실행',
            sub: [
              '청크별 처리 상태(대기·처리중·완료·실패)를 기록했습니다.',
              '중간에 끊겨도 다시 실행하면 완료되지 않은 청크부터 이어서 처리합니다.',
            ],
          },
        ],
        resultPoints: [
          {
            text: '같은 데이터로 통짜 호출, 단일 트랜잭션 안의 청크 처리, 청크별 커밋 세 방식을 비교해 커밋 경계가 병목의 원인임을 확인했습니다.',
          },
          {
            text: '소요 시간 수치는 사내 측정 원본을 다시 대조한 뒤 덧붙일 예정이라, 지금은 비교 방식과 결론만 적었습니다.',
          },
        ],
      },
      {
        slug: 'event-driven-integration',
        title: '외부 쇼핑몰 상품 동기화',
        category: '아키텍처',
        status: '완료',
        org: '상품 정보 통합관리 시스템(PIM/MDM)',
        tagline: '상품별 전송 상태와 syncKey를 기록해, 외부 서버 오류가 나도 실패한 상품만 골라 다시 보내게 했습니다.',
        keyPoints: ['상품별 처리 상태·syncKey 기록', '메시지엔 작업 지시만', '실패 작업은 DLQ로'],
        techStack: ['Java 21', 'Spring Boot 3.x', 'RabbitMQ', 'PostgreSQL 16', 'Loki', 'Grafana'],
        summary: [
          '외부 서버 오류로 동기화가 끊겨도 이미 등록한 상품을 다시 보내지 않도록, 상품별 처리 상태와 syncKey로 재전송 대상을 실패 건으로 한정했습니다.',
          'RabbitMQ 메시지에는 작업 지시만 담고 전송 시점에 DB에서 최신 상품 정보를 읽으며, 재시도 후에도 실패한 작업은 DLQ에 모았습니다.',
          '쇼핑몰 연동에 실패한 그룹을 살펴, 신규 상품 등록 요청의 필수 정보 누락 결함을 찾아 수정했습니다.',
        ],
        diagrams: [
          {
            src: '/projects/event-integration-system.svg',
            pdfSrc: '/projects/event-integration-system.png',
            alt: '웹 관리 콘솔에서 애플리케이션을 거쳐 운영 DB로 상품 데이터가 입력되는 경로와, 그 이력을 판별해 메시지 브로커와 컨슈머를 거쳐 외부 커머스 API로 반영하는 이벤트 기반 자사몰 연동 경로를 보여주는 시스템 구성도',
          },
          {
            src: '/projects/event-integration-flow.svg',
            pdfSrc: '/projects/event-integration-flow.png',
            alt: '동기화 트리거부터 대상 조회, 메시지 발행, 컨슈머 수신, 외부 API 호출을 거쳐 성공 시 완료 표시, 실패 시 재시도 3회 후 DLQ 이관과 알람으로 이어지는 순서도',
          },
          {
            src: '/projects/integration-time-budget.svg',
            pdfSrc: '/projects/integration-time-budget.png',
            alt: '컨슈머의 처리 예산이 브로커의 배달 확인 대기 시간보다 짧으면 스스로 멈추고 이어서 처리하지만, 순서가 뒤집히면 브로커가 먼저 메시지를 회수해 처음부터 다시 시작하고 재시도 횟수도 초기화되어 무한 반복이 된다는 비교 도해',
          },
        ],
        problemPoints: [
          {
            text: '상품 정보를 외부 쇼핑몰에 동기화하다 외부 서버 오류로 작업이 끊기면, 어디까지 반영됐는지 알 수 없어 이미 등록한 상품까지 다시 보낼 위험이 있었습니다.',
          },
          {
            text: '메시지에 상품 데이터를 통째로 담으면 재시도 시점에는 값이 낡아, 오래된 정보가 최신 정보를 덮어쓸 수 있었습니다.',
          },
          {
            text: '작업 전체를 메시지 1건으로 처리하자, 처리가 길어질 때 브로커가 메시지를 회수해 다시 배달하면서 재시도 횟수까지 초기화되는 문제도 있었습니다.',
          },
          {
            text: '신규 상품 등록 요청에서 필수 정보가 빠져, 쇼핑몰 연동에 실패하는 그룹이 생겼습니다.',
          },
        ],
        role: [
          '동기화 구조 설계와 구현, 상품별 처리 상태 기록과 실패 격리(DLQ), 등록 요청 결함 수정을 맡았습니다.',
        ],
        solutionPoints: [
          {
            text: '상품별 처리 상태와 syncKey로 재전송 대상 한정',
            sub: [
              '상품마다 처리 상태와 syncKey를 저장해, 다시 보낼 때는 실패했거나 아직 처리되지 않은 상품만 대상으로 삼았습니다.',
              '이미 반영된 상품은 다시 보내지 않으므로, 외부 서버가 복구된 뒤 실패분만 이어서 처리할 수 있습니다.',
            ],
          },
          {
            text: '메시지에는 작업 지시만, 상품 정보는 전송 시점에 DB에서',
            sub: [
              'RabbitMQ 메시지에는 무엇을 처리할지만 담고, 컨슈머가 실제로 전송하는 시점에 DB에서 최신 상품 정보를 읽도록 했습니다.',
              '재시도가 늦게 일어나도 낡은 값을 보내지 않습니다.',
            ],
          },
          {
            text: '처리 시간 제한을 겹쳐 무한 재배달 차단',
            sub: [
              '작업을 작은 단위로 나누고, 한 단위의 처리 시간 < 컨슈머 처리 예산 < 브로커 배달 확인 대기 시간 순으로 제한을 겹쳐 안쪽이 항상 먼저 멈추게 했습니다.',
            ],
          },
          {
            text: '신규 상품 등록 요청의 필수 정보 누락 수정',
            sub: [
              '쇼핑몰 연동에 실패한 그룹을 살펴, 신규 상품 등록 요청에서 필수 정보가 누락되는 결함이 원인임을 확인하고 수정했습니다.',
            ],
          },
        ],
        tradeoffPoints: [
          {
            text: '감수한 것 — 전송할 때마다 DB에서 다시 읽기',
            sub: [
              '메시지에 상품 데이터를 싣지 않으므로, 컨슈머가 전송할 때마다 DB에서 최신 상품 정보를 다시 읽습니다. 대신 재시도가 늦어져도 낡은 값을 보내지 않습니다.',
            ],
          },
          {
            text: '보완 — 재시도 후에도 실패하면 데드 레터 큐(DLQ)로',
            sub: [
              '전송 실패는 자동으로 재시도하고, 그래도 실패한 작업은 DLQ에 모아 사라지지 않게 했습니다.',
              'Loki·Alertmanager·Grafana로 실패 로그를 모으고 알림을 받아, 실패 건을 바로 확인할 수 있게 했습니다.',
            ],
          },
        ],
        resultPoints: [
          {
            text: '외부 서버 오류로 동기화가 끊겨도, 재전송 대상을 실패한 상품으로 한정했습니다.',
          },
          {
            text: '재시도 후에도 실패한 작업은 DLQ에 남아 유실되지 않습니다.',
          },
          {
            text: '쇼핑몰 연동 실패 그룹에서 찾은 원인인 신규 상품 등록 요청의 필수 정보 누락 결함을 수정했습니다.',
          },
        ],
      },
      {
        slug: 'product-data-integrity',
        title: '상품 데이터 정합성과 마이그레이션',
        category: '마이그레이션',
        status: '진행 중',
        org: '상품 정보 통합관리 시스템(PIM/MDM)',
        tagline: '한쪽만 저장될 수 있던 쓰기를 한 트랜잭션으로 묶고, 연결 키 전환은 단계로 나눠 백필 뒤 매핑 누락을 확인하며 진행합니다.',
        keyPoints: ['두 쓰기를 한 트랜잭션으로', '다대다 연결 테이블과 제약조건', '연결 키 단계적 전환'],
        techStack: ['Java 21', 'Spring Boot 3.x', 'JPA', 'PostgreSQL 16'],
        summary: [
          '상품 상태와 변경 이력 저장을 한 트랜잭션으로 묶어, 실패하면 함께 롤백되도록 했습니다.',
          '상품–매입처 관계를 다대다로 바꾸고, 매입처별 가격과 대표 매입처를 관리할 연결 테이블과 제약조건을 설계했습니다.',
          '카테고리·브랜드 연결 키 전환은 단계로 나눠 진행하며, 기존 데이터를 백필한 뒤 새 키로 매핑되지 않은 행이 남았는지 확인했습니다.',
        ],
        problemPoints: [
          {
            text: '상품 상태와 변경 이력을 서로 다른 DB 커넥션에서 저장해, 한쪽만 반영되고 다른 쪽은 빠질 수 있었습니다.',
          },
          {
            text: '상품과 매입처의 관계를 다대다로 바꿔야 했고, 매입처별 가격과 대표 매입처를 관리할 구조가 필요했습니다.',
          },
          {
            text: '카테고리·브랜드 연결 키를 새 키로 바꾸는 과정에서, 기존 데이터가 빠짐없이 새 키로 이어지는지 확인해야 했습니다.',
          },
          {
            text: '새 시스템의 처리 결과를 상품 담당자가 직접 점검할 기준이 필요했습니다.',
          },
        ],
        role: [
          '트랜잭션 경계 수정, 상품–매입처 연결 테이블과 제약조건 설계, 연결 키 전환과 백필 검증을 맡았습니다.',
          '검증 규칙 정리는 상품 담당자와 함께 진행했습니다.',
        ],
        solutionPoints: [
          {
            text: '두 쓰기를 한 트랜잭션으로',
            sub: [
              '상품 상태와 변경 이력 저장을 같은 트랜잭션으로 묶어, 어느 한쪽이 실패하면 함께 롤백되도록 했습니다.',
            ],
          },
          {
            text: '상품–매입처 다대다 연결 테이블',
            sub: [
              '상품과 매입처 사이에 연결 테이블을 두고, 매입처별 가격과 대표 매입처를 이 테이블에서 관리하도록 설계했습니다.',
              '지켜야 할 규칙은 애플리케이션 코드에만 두지 않고 제약조건으로도 걸었습니다.',
            ],
          },
          {
            text: '연결 키 전환을 단계로 나눠 진행',
            sub: [
              '카테고리·브랜드 연결 키 전환을 여러 단계로 나눠 진행하고 있습니다.',
              '기존 데이터를 새 키로 백필한 뒤, 새 키로 매핑되지 않은 행이 남았는지 확인했습니다.',
            ],
          },
          {
            text: '검증 규칙을 체크리스트로',
            sub: [
              '상품 담당자와 함께 검증 규칙을 체크리스트로 정리해, 담당자가 새 시스템의 처리 결과를 직접 점검할 수 있게 했습니다.',
            ],
          },
        ],
        resultPoints: [
          {
            text: '상품 상태와 변경 이력은 함께 저장되거나 함께 롤백됩니다.',
          },
          {
            text: '연결 키 백필 뒤 새 키로 매핑되지 않은 행이 남았는지 확인했습니다. 전환은 아직 진행 중입니다.',
          },
          {
            text: '검증 규칙 체크리스트로 상품 담당자가 새 시스템의 처리 결과를 직접 점검합니다.',
          },
        ],
      },
      {
        slug: 'blue-green-recovery',
        title: '배포 실패 시 복구 시간 단축',
        category: '안정성',
        status: '완료',
        org: '상품 정보 통합관리 시스템(PIM/MDM)',
        tagline: 'Jenkins·Docker·nginx로 블루·그린 배포를 구성해, 재빌드 없이 직전 버전으로 되돌리게 했습니다.',
        keyPoints: ['두 벌을 띄우고 트래픽만 전환', '헬스체크 통과 시에만 전환', '복구는 재빌드 없이'],
        techStack: ['Jenkins', 'Docker', 'nginx', 'Spring Boot 3.x'],
        summary: [
          'Jenkins·Docker·nginx로 블루·그린 배포를 구성했습니다.',
          '개발 환경에서 헬스체크 실패 후 직전 버전으로 복구하는 과정을 검증했습니다.',
        ],
        diagrams: [
          {
            src: '/projects/blue-green-deploy.svg',
            pdfSrc: '/projects/blue-green-deploy.png',
            alt: 'Blue-Green 배포 도해. 1단계 배포 중에는 Nginx가 운영 중인 Blue(현재 버전)로만 트래픽을 보내고, Green(새 버전)은 Jenkins 빌드 단계의 헬스체크를 통과할 때까지 트래픽을 받지 않는다. 2단계 전환에서는 Nginx가 트래픽을 Green으로 넘기고 Blue는 지우지 않고 직전 환경으로 남겨둔다. 문제가 생기면 다시 빌드하지 않고 트래픽만 Blue로 되돌린다.',
          },
        ],
        problemPoints: [
          {
            text: '배포한 버전에 문제가 생기면 이전 버전을 다시 빌드해 올려야 해서, 복구가 빌드 시간만큼 늦어졌습니다.',
          },
        ],
        role: [
          '배포 파이프라인 구성, 헬스체크·복구 절차 설계, 개발 환경 복구 검증을 맡았습니다.',
        ],
        solutionPoints: [
          {
            text: '두 벌을 띄우고 트래픽만 넘기기',
            sub: [
              'Jenkins로 새 버전을 Docker 컨테이너로 띄우고, nginx가 보내는 트래픽을 새 버전으로 넘기는 블루·그린 방식으로 바꿨습니다.',
            ],
          },
          {
            text: '헬스체크로 전환 여부 판단',
            sub: [
              '헬스체크 엔드포인트를 두고, 새 버전이 정상 응답할 때만 트래픽을 전환하도록 했습니다.',
            ],
          },
        ],
        tradeoffPoints: [
          {
            text: '감수한 것 — 직전 버전을 지우지 않고 남겨 두기',
            sub: ['새 버전으로 전환한 뒤에도 직전 버전 환경을 남겨 둡니다.'],
          },
          {
            text: '보완 — 복구는 재빌드가 아니라 트래픽 전환',
            sub: ['문제가 생기면 다시 빌드하지 않고, 남겨 둔 직전 버전으로 트래픽만 되돌립니다.'],
          },
        ],
        resultPoints: [
          {
            text: '개발 환경에서 헬스체크 실패 후 직전 버전으로 복구하는 과정을 검증했습니다.',
          },
        ],
      },
      {
        slug: 'legacy-stack-migration',
        title: '레거시 기반 시스템 재구축',
        category: '마이그레이션',
        status: '완료',
        hidden: true,
        org: '상품 정보 통합관리 시스템(PIM/MDM)',
        tagline: 'Java 1.6·Seasar2 시스템을 Claude Code로 Java 21·Spring Boot 3.5로 전환했습니다.',
        highlight: { label: '롤백 소요 시간', before: '10분', after: '30초', delta: '95% 단축 · 기능 개발 7일 → 2일' },
        techStack: ['Java 21', 'Spring Boot 3.5', 'PostgreSQL', 'Nginx', 'Jenkins', 'Docker', 'Loki', 'Grafana', 'Claude Code'],
        summary: [
          '타사 설계로 시작한 Java 1.6·Seasar2 기반 시스템을, 운영 전 개발 단계라는 점을 고려해 Claude Code로 Java 21·Spring Boot 3.5 전체 마이그레이션했습니다.',
          '역할별 페르소나를 부여한 서브에이전트로 기존 동작 대조와 단위·통합 테스트를 수행해, 변환 결과를 그대로 믿지 않고 검수했습니다.',
          'Blue-Green 배포·롤백 파이프라인과 중앙 로그·알림으로 롤백을 10분에서 30초로, 기능 수정·개발을 7일에서 2일로 줄였습니다.',
        ],
        diagrams: [
          {
            src: '/projects/legacy-infra-architecture.svg',
            pdfSrc: '/projects/legacy-infra-architecture.png',
            alt: '종전에는 JSP와 Seasar2가 서버사이드 렌더링으로 MySQL 5를 거쳐 VMware 온프레미스에 수동 배포되는 한 덩어리 구조였다. 신규 구조에서는 Client 요청이 IDC 서버의 Nginx로 들어와 경로에 따라 갈라진다. 일반 요청은 프론트엔드 정적 자산으로, /api 요청은 Docker로 띄운 Spring Boot로 바로 전달된다. Spring Boot는 같은 Docker 안의 PostgreSQL과 통신하고 RabbitMQ를 거쳐 외부 자사몰 API와 연동한다. 관측 스택인 Loki와 Grafana도 같은 Docker 안에 애플리케이션과 분리된 별도 컨테이너로 떠 있어, 앱을 배포하거나 재시작해도 로그 수집이 끊기지 않는다. Grafana의 알림 규칙은 웹훅으로 연결돼, 조건에 걸리면 메신저로 알림이 발송된다.',
          },
          {
            src: '/projects/blue-green-deploy.svg',
            pdfSrc: '/projects/blue-green-deploy.png',
            alt: 'Blue-Green 무중단 배포 도해. 1단계 배포 중에는 Nginx가 운영 중인 Blue(현재 버전)로만 트래픽을 보내고, Green(새 버전)은 Jenkins 빌드 단계의 헬스체크를 30초 간격 5회 연속 통과할 때까지 트래픽을 받지 않는다. 2단계 전환에서는 Nginx가 트래픽을 Green으로 넘기고 Blue는 지우지 않고 직전 환경으로 그대로 남겨둔다. 문제가 생기면 다시 빌드하지 않고 트래픽만 Blue로 되돌려 30초 안에 복구한다.',
          },
        ],
        problemPoints: [
          {
            text: 'PIM/MDM 구축 경험이 없어 타사와 협업하며 제공받은 설계를 바탕으로 개발을 시작했습니다.',
          },
          {
            text: '해당 설계는 Java 1.6·Seasar2(일본에서 2004년에 개발된 Spring 유사 프레임워크) 기반이었고, Seasar2는 2016년에 지원이 끝나 참고할 자료가 거의 없었습니다. 이 환경에서 빌드·배포와 신규 기능 개발 일정이 계속 지연됐습니다.',
          },
          {
            text: '배포한 버전에 문제가 생기면 다시 빌드해서 올려야 해 복구에 10분이 걸렸습니다.',
          },
          {
            text: '시스템에 문제가 생기면 서버에 직접 들어가 로그를 찾아야 했고, 원인을 확인하는 데만 많은 시간이 걸렸습니다.',
          },
        ],
        solutionPoints: [
          {
            text: '전환 전략 — PoC로 검증하고, AI로 전환한 뒤, 서브에이전트로 대조 검수',
            sub: [
              '레거시 프레임워크의 제약과 아직 운영 전 개발 단계라는 상황을 고려해, 기존 개발을 이어가는 것보다 AI를 활용한 마이그레이션이 더 빠르다고 판단했습니다. 개발 시작 약 1개월 후, 작은 기능으로 Spring Boot 전환 PoC를 구현해 전환 가능성을 먼저 검증했습니다.',
              '분석해 보니 Seasar2와 Spring 모두 DI·AOP 컨테이너 위에 올라간 계층 구조라 구조가 비슷했습니다. 기존 흐름을 먼저 파악한 뒤, Claude Code로 시스템 전체를 Java 21·Spring Boot 3.5로 마이그레이션했습니다.',
              '변환 결과를 그대로 믿지 않고, 역할별 페르소나를 부여한 서브에이전트로 기존 동작 대조와 단위·통합 테스트를 수행하며 검수·교정했습니다. 이 검수·교정이 전환 작업에서 가장 많은 시간을 차지했습니다.',
            ],
          },
          {
            text: '관측 — Grafana·Loki 기반 중앙 로그와 알림',
            sub: [
              '관측 스택은 애플리케이션과 분리된 컨테이너로 띄웠습니다. 같이 묶어두면 앱이 죽을 때 원인을 볼 수단도 함께 사라지고, 배포로 컨테이너를 갈아끼울 때마다 로그가 끊기기 때문입니다.',
            ],
          },
          {
            text: '무중단 배포 — Blue-Green으로 전환하고, 복구 경로를 분리',
            sub: [
              '애플리케이션을 두 벌 띄워두고, Nginx가 보내는 트래픽을 새 버전 쪽으로 넘기는 Blue-Green 방식으로 바꿨습니다.',
              '"정상 응답"을 사람 판단에 맡기지 않으려고 헬스체크 엔드포인트를 만들고, Jenkins 빌드 단계에서 30초 간격 5회 연속 정상일 때만 트래픽을 전환하도록 했습니다.',
              '직전 환경을 그대로 남겨둔 채 트래픽만 되돌리는 복구 파이프라인을 별도로 두어, 되돌리는 일이 재빌드가 아니라 트래픽 전환으로 끝나게 했습니다.',
            ],
          },
        ],
        resultPoints: [
          {
            text: '업무 프로세스에 맞춘 기존 기능 수정·개발: 7일 → 2일 (71.4% 단축) — 담당 부서의 업무 요청 처리 속도도 함께 빨라졌습니다.',
          },
          {
            text: '전환한 시스템을 개발 완료하고, 2026년 10월 말부터 상품관리팀 실무에 적용했습니다.',
          },
          {
            text: '롤백: 10분 → 30초 (95% 단축) — 개선 후 Jenkins 버튼 실행부터 복구 완료까지 기준입니다.',
          },
          {
            text: '장애 확인 시간: 1~2분 → 10초 (83.3% 이상 단축) — 로그가 한곳에 모이고 알림이 붙은 결과입니다.',
          },
        ],
      },
      {
        slug: 'history-query-precompute',
        title: '상품 변경 이력 조회 성능 개선',
        category: '데이터 처리',
        status: '완료',
        hidden: true,
        org: '상품 정보 통합관리 시스템(PIM/MDM)',
        tagline: '조회마다 하던 1,000만 건 재계산을 저장 시점 계산으로 옮겼습니다.',
        highlight: { label: '조회 SQL 실행 시간', before: '7,559ms', after: '11ms', delta: '99.85% 감소' },
        techStack: ['Java', 'Spring Boot', 'PostgreSQL'],
        summary: [
          '누적 1,000만 건의 상품 수정 이력을 기간별로 조회할 때마다 7초 이상 걸리던 문제를, 조회 시점의 재계산을 없애는 구조로 바꿔 해결했습니다.',
          '상품 최종 등록 전에 수정 사항을 이력 계산 테이블에 저장하고, 조회는 재계산 없이 기간 조건으로 바로 읽도록 했습니다.',
          '조회 SQL을 7,559ms에서 11ms로, 기존 대비 99.85% 줄였습니다.',
        ],
        problemPoints: [
          {
            text: '누적 1,000만 건의 상품 수정 이력을 기간별로 조회할 때마다 7초 이상 걸렸습니다.',
          },
          {
            text: '기존 쿼리는 누적 이력 전체에서 이전 값과 현재 값을 비교한 뒤에야 조회 기간으로 필터링해, 짧은 기간을 조회해도 7초 이상이 걸렸습니다.',
          },
        ],
        solutionPoints: [
          {
            text: '원인 — 조회할 때마다 전체 이력을 재계산하는 구조',
            sub: [
              '가격과 옵션은 변경 시점이 날짜별로 달라, 기간 안의 변경을 판단하려면 기간 밖의 직전 이력까지 비교해야 했습니다.',
              '기간 조건에 인덱스를 써도 이전 값과 비교하는 연산(LAG)은 누적 이력 전체를 대상으로 반복돼, 쿼리 수정만으로는 해결하기 어렵다고 판단했습니다.',
            ],
          },
          {
            text: '구조 변경 — 계산은 저장할 때 한 번, 조회는 읽기만',
            sub: [
              '상품 최종 등록 전에 이전 상태와 비교한 변경 결과를 이력 계산 테이블에 저장하도록 했습니다.',
              '이력은 한 번 저장된 뒤 여러 번 조회되므로, 저장 비용을 조금 더 쓰더라도 조회할 때마다 반복되던 재계산을 없애는 쪽을 택했습니다.',
            ],
          },
        ],
        resultPoints: [
          {
            text: '조회 SQL: 7,559ms → 11ms (기존 대비 조회 시간 99.85% 감소)',
          },
          {
            text: '조회할 때마다 들던 전체 이력 재계산 비용을 제거했습니다.',
          },
        ],
      },
      {
        slug: 'postgresql-vs-mysql-benchmark',
        title: 'DB 선택 — PostgreSQL vs MySQL 벤치마크',
        category: '마이그레이션',
        status: '완료',
        hidden: true,
        org: '상품 정보 통합관리 시스템(PIM/MDM)',
        tagline: '가설 5개를 세워 같은 조건에서 측정하고, 드라이버 비대칭까지 바로잡았습니다.',
        highlight: { label: '동시 재고차감 과다판매', before: '257건', after: '0건', delta: '분석 쿼리 최대 69배 차이' },
        techStack: ['PostgreSQL', 'MySQL', 'sysbench', 'Python'],
        summary: [
          '"PostgreSQL이 다 낫다"는 말을 그대로 받아들이지 않고, 5가지 가설을 세워 동일 리소스·동일 데이터로 직접 측정했습니다.',
          '측정 도중 드라이버 비대칭으로 수치가 부풀려진 걸 스스로 발견해, 양쪽을 네이티브 C 드라이버로 맞추고 재측정했습니다.',
          '복잡한 조인·분석은 PostgreSQL이 최대 69배 빨랐고, 동시 재고차감 정합성 테스트에서 MySQL만 257건의 과다판매가 발생해 이를 결정적 근거로 PostgreSQL을 선택했습니다.',
        ],
        diagrams: [
          {
            src: '/projects/db-benchmark-infra.svg',
            pdfSrc: '/projects/db-benchmark-infra.png',
            href: 'https://github.com/owencity/PostgreSQL_MySQL',
            alt: '로컬 Docker 환경에서 PostgreSQL 16과 MySQL 8.4를 버퍼 1.5GB로 개발·반복하지만 자원을 공유해 검증력이 약하고, 동일 compose에 OCI 오버라이드를 적용해 OCI 4vCPU·24GB 전용 환경(버퍼 6GB)에서 같은 사양으로 한 번 더 측정한다. GitHub Actions가 workflow_dispatch로 SSH·rsync를 통해 OCI에서 run_all.sh를 실행시키고 결과를 아티팩트로 회수하는 구성도',
          },
          {
            src: '/projects/db-benchmark-oltp.svg',
            pdfSrc: '/projects/db-benchmark-oltp.png',
            alt: 'sysbench 4종 워크로드(point_select, insert, read_only, read_write) 처리량 비교. 모든 항목에서 PostgreSQL이 MySQL보다 높지만 격차는 항목마다 다르다',
          },
          {
            src: '/projects/db-benchmark-join.svg',
            pdfSrc: '/projects/db-benchmark-join.png',
            alt: '7개 테이블 조인 실행시간 비교. 주문 200만 행에서 MySQL 23.5초 대 PostgreSQL 5.8초로 4.0배, 주문 607만 행에서 MySQL 85.5초 대 PostgreSQL 18.1초로 4.7배 격차',
          },
          {
            src: '/projects/db-benchmark-analytics.svg',
            pdfSrc: '/projects/db-benchmark-analytics.png',
            alt: '집계·정렬 중심 분석 쿼리 4종의 실행시간 비교(log 스케일). 월별집계 7배, 상품누적 38배, 고객상위 21배, 최대 테이블(1300만 행) 입출고 이력 69배로 PostgreSQL이 빠르다',
          },
          {
            src: '/projects/db-benchmark-mvcc.svg',
            pdfSrc: '/projects/db-benchmark-mvcc.png',
            alt: '동시 쓰기 처리량(commits/sec) 비교. 드라이버가 비대칭이던 오염 측정에서는 MySQL 839 대 PostgreSQL 1,210으로 1.44배 격차였으나, 양쪽 모두 네이티브 C 드라이버로 공정화한 뒤에는 MySQL 946 대 PostgreSQL 1,150으로 1.22배로 줄었다',
          },
          {
            src: '/projects/db-benchmark-lost-update.svg',
            pdfSrc: '/projects/db-benchmark-lost-update.png',
            alt: '동일 REPEATABLE READ 조건에서 동시 재고차감을 반복했을 때 MySQL은 257건의 과다판매가 발생했고 PostgreSQL은 0건이었다는 막대 비교',
          },
          {
            src: '/projects/db-benchmark-summary.svg',
            pdfSrc: '/projects/db-benchmark-summary.png',
            alt: '단순 조회 1.65배, 동시 쓰기 1.22배, insert 3.88배, 대규모 JOIN 4.73배, 대규모 분석 68.6배로 항목별 PostgreSQL 우위 배율을 로그 스케일로 정리한 막대 그래프',
          },
        ],
        problemPoints: [
          {
            text: '마이그레이션 중이라 DB를 바꿀 수 있는 시점이었습니다. MySQL 5는 쓰는 데 문제가 없었지만, 새 시스템에 그대로 가져갈지 PostgreSQL로 갈지는 정해야 했습니다.',
          },
          {
            text: 'MySQL 5에는 걸리는 제약이 있었습니다. GROUP BY에 없는 컬럼도 느슨하게 허용해 의도와 다른 쿼리가 오류 없이 통과했고, CHECK 제약은 선언해도 무시돼 불변식을 스키마로 고정할 수 없었습니다.',
          },
          {
            text: 'CTE와 윈도우 함수도 지원하지 않아, 집계·순위 계산을 애플리케이션 코드로 끌고 와야 했습니다.',
          },
        ],
        solutionPoints: [
          {
            text: '한 번 정하면 되돌리기 어려운 선택이라, 다섯 가지 항목을 세워 두 엔진을 같은 조건에서 비교했습니다.',
          },
          {
            text: '무엇을 왜 재야 하는지는 제가 설계하고, 측정 스크립트 구현과 실행은 AI 도구에 맡겨 빠르게 돌렸습니다. 대신 나온 숫자를 그대로 결론으로 쓰지 않고, 측정이 공정했는지를 제가 다시 확인했습니다.',
          },
          {
            text: '실제로 동시 쓰기에서 PostgreSQL이 1.44배 빠르다는 결과가 나왔을 때 "MVCC라 그렇다"고 적지 않고, 양쪽이 서로 다른 드라이버를 쓰고 있다는 걸 찾아냈습니다. 조건을 맞춰 다시 재니 격차는 1.22배로 줄었습니다.',
          },
        ],
        resultPoints: [
          {
            text: '단순 조회의 꼬리 지연만 MySQL이 더 안정적이었고, 복잡 조인 4.7배·대규모 분석 최대 69배로 나머지 항목은 PostgreSQL이 월등히 앞섰습니다.',
          },
          {
            text: '동시 재고차감에서 MySQL은 과다판매 257건, PostgreSQL은 0건이었습니다.',
          },
          {
            text: '지연시간을 뺀 모든 항목에서 우위가 분명해, 측정 결과를 근거로 PostgreSQL 도입을 결정했습니다.',
          },
        ],
      },
      {
        slug: 'excel-upload-pipeline',
        title: '엑셀 업로드 메모리 최적화',
        category: '데이터 처리',
        status: '완료',
        hidden: true,
        org: '상품 정보 통합관리 시스템(PIM/MDM)',
        techStack: ['Java', 'Spring Boot', 'PostgreSQL'],
        summary: [
          '엑셀 파일을 통째로 여는 대신 행 단위로 읽고 1,000건씩 묶어 저장해 메모리 사용량을 줄였습니다.',
          '부분 성공을 허용하지 않는 전량 원복 정책으로 반쯤 갱신된 상태를 근본적으로 차단했습니다.',
          '검증을 반영 앞으로 옮긴 앞단 게이트로, 값 하나의 오류가 전체를 무산시키는 정책의 대가를 상쇄했습니다.',
        ],
        diagrams: [
          {
            src: '/projects/excel-pipeline-memory.svg',
            pdfSrc: '/projects/excel-pipeline-memory.png',
            alt: '엑셀 업로드 파이프라인 5단계 — 파일 수신·저장, 행 단위 읽기, 헤더 매칭·변환, 검증, 1,000건 묶음 저장 순서로 진행된다',
          },
        ],
        problemPoints: [
          {
            text: '기존 업로드 방식은 엑셀 파일 데이터를 메모리에 통째로 올려, 행이 많아지면 OOM이 발생했습니다.',
          },
        ],
        solutionPoints: [
          {
            text: '메모리 사용량 최소화 — 행 단위 읽기, 묶음 단위 쓰기',
            sub: [
              '이전에는 파일 전체를 한 번에 객체로 만들어 메모리에 올렸는데, 행을 하나씩 읽을 때마다 컬럼 매칭·형식 변환을 바로 처리하도록 바꾸고 저장은 1,000건씩 묶어 순서를 유지하며 진행률도 보여줍니다.',
              '다만 저장 전 전체 재검증 시점엔 파싱 결과 전체가 메모리에 모이는데, 이 부분은 앞으로 개선할 지점으로 남겨뒀습니다.',
            ],
          },
          {
            text: '청크 커밋으로 바꾸면서 잃은 원자성 보완',
            sub: [
              'OOM을 피하려면 청크마다 커밋해야 하는데, 그러면 업로드 전체를 하나의 트랜잭션으로 묶을 수 없습니다. 중간에 끊기면 일부만 반영된 상태가 남습니다.',
              '전체 롤백 대신 청크 처리 상태(대기·처리중·완료·실패)를 테이블에 기록해, 재실행하면 남은 청크부터 이어서 처리하도록 했습니다.',
              '저장 전에 타입·형식을 먼저 검증하는 앞단 게이트를 둬서, 흔한 실패 원인은 반영 단계에 들어가기 전에 그 행만 반려합니다.',
            ],
          },
        ],
        resultPoints: [
          {
            text: '기존에는 5만 행에서 OOM이 발생했지만, 행 단위 처리로 바꾼 뒤에는 10만 행 업로드도 메모리 문제 없이 처리합니다.',
          },
          {
            text: '반영 결과는 실제 사용 양식 7종·49,696칸을 전수 대조하는 서식 충실도 감사로 확인했습니다.',
          },
        ],
      },
      {
        slug: 'excel-sync-automation',
        title: 'PIM/MDM 도입 효과 — 업무 프로세스 단축',
        category: '아키텍처',
        status: '완료',
        hidden: true,
        org: '상품 정보 통합관리 시스템(PIM/MDM)',
        techStack: ['Java', 'Spring Boot', 'PostgreSQL'],
        summary: [
          '외부 데이터를 엑셀에 정리해 자사몰·전표 두 양식으로 각각 변환·업로드하던 9단계 프로세스를, 시스템 안에서 작업 후 동기화만 누르면 되는 2단계로 줄였습니다.',
          '업무 특성상 엑셀 자체는 없앨 수 없어, 로컬 엑셀을 오가는 대신 시스템 화면 안에 편집 화면을 내장했습니다.',
          '현업 담당자들의 불편을 직접 듣고 해결 방향을 함께 구체화했고, 건당 처리 시간을 40분에서 10분으로 줄였습니다.',
        ],
        diagrams: [
          {
            src: '/projects/excel-sync-automation.svg',
            pdfSrc: '/projects/excel-sync-automation.png',
            alt: '이전에는 데이터 정제부터 엑셀 기입 후 자사몰·전표시스템 두 양식으로 각각 변환·업로드하는 9단계 수작업이었고, 이후에는 시스템에서 저장·수정 후 동기화 버튼 또는 새벽 자동 동기화만 누르면 두 시스템에 자동 반영되는 2단계로 줄었다는 비교 흐름도',
          },
        ],
        problemPoints: [
          {
            text: '외부에서 받는 데이터가 자사 양식과 맞지 않아, 담당자가 정제해 엑셀에 기입한 뒤 자사몰용·전표용 두 양식으로 각각 변환해 각각 올리는 9단계 수작업을 매번 반복했습니다.',
          },
          {
            text: '업무 특성상 엑셀 자체를 없앨 수는 없었습니다.',
          },
        ],
        solutionPoints: [
          {
            text: '시스템 안에 편집 화면 내장 — 로컬 엑셀 왕복 제거',
            sub: [
              '엑셀 서식은 유지해야 했기 때문에, 로컬 파일을 오가는 대신 시스템 화면 안에 스프레드시트 편집 UI를 내장해 담당자가 시스템을 벗어나지 않고 작업하도록 만들었습니다.',
              '대용량 셀을 다뤄야 해서 DOM 기반 라이브러리는 성능상 채택하지 못했고, 캔버스 기반으로 렌더링하는 라이브러리를 도입했습니다.',
            ],
          },
          {
            text: '수정이력 기반 동기화 — 저장하면 이력이 쌓이고, 동기화로 반영',
            sub: [
              '작업자가 시스템 안에서 저장·수정하면 그 변경이 수정이력으로 쌓이고, 동기화 버튼을 누르거나 새벽 자동 동기화 시점에 자사몰·전표시스템 두 곳에 필요한 형식으로 각각 반영되도록 만들었습니다.',
              '사용자가 할 일은 저장(또는 수정)과 동기화, 두 단계로 줄었습니다.',
            ],
          },
          {
            text: '동시 편집 데이터 오염 방지 — 낙관적 락(버전 기반)',
            sub: [
              '여러 담당자가 같은 시트를 동시에 편집하면 값이 덮어써질 위험이 있어, 문제가 실제로 터지기 전에 락을 설계해뒀습니다.',
              '매번 락을 거는 비관적 락 대신, 충돌 빈도가 낮다고 판단해 각 레코드에 버전을 두고 저장 시점에 버전이 일치하는지 확인하는 낙관적 락을 적용했습니다.',
            ],
          },
          {
            text: '헤더 매칭 방식 전환 — 위치 기반 → 이름 기반 매칭',
            sub: [
              '시트로 데이터를 관리하다 보니 컬럼을 위치(순서)로 매칭했는데, 헤더가 추가·삭제될 때마다 뒤 컬럼들의 매칭 순서를 밀거나 당겨야 해서 정합성이 깨지는 문제가 있었습니다.',
              '헤더 테이블을 두고 이름으로 core 테이블 컬럼과 매칭하는 방식으로 바꿔, 컬럼 위치가 바뀌어도 자동으로 올바르게 매칭되도록 했습니다.',
            ],
          },
          {
            text: '현업과 함께 설계 — 사용자 인터뷰 → 해결 방향 협의 → 개발',
            sub: [
              '기존 9단계 프로세스를 실제로 반복하던 담당자들에게 어떤 지점이 불편한지 직접 듣고, 해결 방향을 제안해 협의한 뒤 개발했습니다.',
              '줄여야 할 목표가 명확했던 덕분에 기능 범위를 잡기가 수월했습니다.',
            ],
          },
        ],
        resultPoints: [
          {
            text: '9단계 · 건당 약 40분 → 2단계 · 건당 약 10분',
          },
          {
            text: '자사몰·전표시스템 두 곳에 각각 수작업으로 반영하던 흐름을 수정이력 기반 자동 동기화로 바꿔, 처리 시간을 75% 줄였습니다.',
          },
        ],
      },
      {
        slug: 'zero-downtime-schema-migration',
        title: '무중단 스키마 마이그레이션',
        category: '마이그레이션',
        status: '완료',
        hidden: true,
        org: '상품 정보 통합관리 시스템(PIM/MDM)',
        techStack: ['PostgreSQL'],
        summary: [
          '컬럼명을 한 번에 바꾸지 않고 확장→전환→수축 3단계로 나눠 무중단으로 표준화했습니다.',
          '한 매입처 저장이 다른 매입처 가격을 덮어쓰던 결함을 발견해, 저장 스코프를 상품+매입처로 교정했습니다.',
          'UNIQUE 제약과 NULL의 유일성 예외를 이용해, 기존 데이터를 일괄로 채우지 않고 무중단으로 재발을 차단했습니다.',
        ],
        diagrams: [
          {
            src: '/projects/migration-expand-contract.svg',
            pdfSrc: '/projects/migration-expand-contract.png',
            alt: '1단계에서 새 컬럼을 추가해 옛 컬럼과 공존시키고 양쪽에 쓰기, 2단계에서 읽기를 새 컬럼으로 전환, 3단계에서 옛 컬럼을 삭제하는 확장 후 수축 마이그레이션 도해',
          },
          {
            src: '/projects/migration-scope-constraint.svg',
            pdfSrc: '/projects/migration-scope-constraint.png',
            alt: '상품 기준으로만 갱신하면 다른 매입처 가격을 덮어쓰지만 상품과 매입처 기준으로 좁히면 대상이 0 또는 1행이 된다는 비교. 아래에는 두 개의 유일성 제약과 대표를 1순위로 정의한 이유, 허용 상태를 전부 자동 또는 전부 수동 둘로 좁힌 설계',
          },
        ],
        problemPoints: [
          {
            text: '운영 중인 상품 테이블에 의미가 불명확한 컬럼명이 있었고, 매입처별로 다른 가격을 갖도록 모델을 넓히는 과정에서 한 매입처 저장이 다른 매입처 가격을 조용히 덮어쓰는 결함이 드러났습니다.',
          },
          {
            text: '오류가 아니라 화면에는 성공으로 표시됐습니다.',
          },
        ],
        solutionPoints: [
          {
            text: '컬럼명 표준화 — 확장 → 전환 → 수축, 3단계',
            sub: [
              '이름을 한 번에 바꾸면 배포 순간 신·구 코드가 공존하는 몇 초간 한쪽이 없는 컬럼을 참조하게 됩니다.',
              '새 컬럼 추가 후 양쪽에 쓰기(①)→읽기를 새 컬럼으로 전환(②)→충분히 관찰 후 옛 컬럼 삭제(③), 3단계로 나눴고 핵심은 2단계에서 멈춰도 정상 동작한다는 것입니다.',
            ],
          },
          {
            text: '재발 방지 — 불변식을 스키마 제약으로 — NULL의 유일성 예외로 무중단 제약 추가',
            sub: [
              '저장 스코프를 상품+매입처로 교정해 대상이 항상 0 또는 1행이 되게 한 뒤, 코드 방어 대신 UNIQUE(상품,매입처)·UNIQUE(상품,순위) 제약으로 재발을 차단했습니다.',
              '순위 미지정(NULL)은 유일성 비교에서 서로 다른 값으로 취급되는 성질을 이용해, 기존 데이터를 일괄로 채우지 않고 그대로 둔 채 제약을 추가했습니다.',
            ],
          },
        ],
        resultPoints: [
          {
            text: '상품 기준 갱신 — 덮어쓰기 결함 → 제약으로 재발 차단',
          },
          {
            text: '컬럼명 변경은 배포 시점 참조 오류 없이, 제약 추가는 기존 데이터를 일괄로 채우지 않고 무중단으로 반영했습니다.',
          },
        ],
      },
      {
        slug: 'incident-response-data-integrity',
        title: '장애 대응 & 데이터 정합성',
        category: '안정성',
        status: '완료',
        hidden: true,
        org: '상품 정보 통합관리 시스템(PIM/MDM)',
        techStack: ['Java', 'Spring Boot', 'PostgreSQL'],
        summary: [
          '컬럼 위치 가정이 만든 전량 유실 사고를 헤더 이름 기반 매칭으로 바꿔 재발을 차단했습니다.',
          '검증과 저장의 타입 불일치로 앞자리 0이 사라지는 사고를 원문 그대로 문자열로 다루도록 고쳤습니다.',
          '업로드 화면과 저장 프로시저에 흩어져 있던 이중 판정을 하나로 모아 10만 행도 질의 1회로 처리하게 했습니다.',
        ],
        diagrams: [
          {
            src: '/projects/stability-position-loss.svg',
            pdfSrc: '/projects/stability-position-loss.png',
            alt: '종전에는 기준 열 왼쪽의 모든 컬럼이 삭제되어 상품코드가 유실됐고, 수정 후에는 헤더 텍스트로 매칭해 위치와 무관하게 모든 컬럼을 읽는다는 비교 도해',
          },
          {
            src: '/projects/stability-dual-judgment.svg',
            pdfSrc: '/projects/stability-dual-judgment.png',
            alt: '종전에는 업로드 화면과 저장 프로시저가 각각 다른 기준으로 등록 모드를 판정해 결론이 어긋나 24행이 반려됐고, 수정 후에는 두 곳이 같은 판정 함수를 호출해 결론이 하나로 모인다는 비교 도해',
          },
        ],
        problemPoints: [
          {
            text: '엑셀 업로드 파이프라인에 서로 다른 원인의 사고가 반복됐습니다.',
          },
          {
            text: '컬럼 위치가 바뀌면 인식하지 못해 상품코드가 유실됐고(106행×4회 반려), 검증을 통과한 값도 저장 시 형식이 바뀌어 브랜드코드 매칭이 실패했으며(1,114행), 화면과 저장 로직의 판단 기준이 달라 결론이 어긋나기도 했습니다(24행 반려).',
          },
        ],
        solutionPoints: [
          {
            text: '위치 의존성 제거 — 헤더 이름 기반 매칭',
            sub: [
              '기준 열 왼쪽을 통째로 삭제하던 로직에서 컬럼 순서가 재정의되며 기준 열이 밀려 상품코드까지 삭제됐습니다(106행×4회 반려). 열 채택 기준을 "헤더 텍스트가 정의와 일치하는가" 하나로 바꿔 위치와 무관하게 읽도록 했습니다.',
            ],
          },
          {
            text: '쓰기 단계 타입 안전성 — 앞자리 0 보존',
            sub: [
              '브랜드코드 002079처럼 형식 검증은 통과하지만 저장 시 수치형 변환으로 앞자리 0이 사라져 매칭이 실패했습니다(1,114행). 검증·저장이 같은 정의를 보지 않은 게 원인이라, 자리 표기 값은 끝까지 문자열로 다루도록 고쳤습니다.',
            ],
          },
          {
            text: '판정 로직 일원화 — 이중 판정 통합',
            sub: [
              '업로드 화면과 저장 프로시저가 등록 여부를 각자 다른 기준으로 판정해 결론이 어긋나 24행이 원인 불명으로 반려됐습니다.',
              '판정 함수를 하나로 모으고, 행 단위 조회 대신 집합 질의 1회로 대조해 10만 행이어도 질의 1회로 끝나게 했습니다.',
            ],
          },
          {
            text: '재발 방지 — 판정 기준을 위치에서 이름으로',
            sub: [
              '"컬럼이 몇 개 연속으로 맞으면 검사 대상"이라는 위치 규칙은 3개와 4개를 가르는 근거가 없어, 기준을 "이름이 정의에 있는가"로 바꿔 임계값을 없앴습니다.',
              '누락은 반려·정의 밖은 확인 요청·중복은 자동 선택, 세 갈래로 정리했습니다.',
            ],
          },
        ],
        resultPoints: [
          {
            text: '유실·반려 반복 → 불일치 0건',
          },
          {
            text: '서식 충실도 감사 — 실제 양식 7종·49,696칸 전수 대조 결과 기준. 데이터 오류로 인한 반려·재작업을 줄여, 담당 부서의 반복 확인 업무 부담을 덜었습니다.',
          },
        ],
      },
      ] as PortfolioProject[],
    },
    {
      name: '개인 프로젝트',
      kind: '사이드 프로젝트',
      subtitle: '직접 기획하고 운영하는 서비스와 도구',
      projects: [
      {
        slug: 'pr-review-pipeline',
        title: 'LLM PR 리뷰 자동화 파이프라인',
        category: '아키텍처',
        status: '완료',
        org: '개인 사이드 프로젝트',
        tagline: 'Kafka로 이벤트 유실을 막고, 변경 영역에 맞는 설계 문서를 읽혀 리뷰합니다.',
        keyPoints: ['Webhook 대신 Kafka 경유', '변경 영역별 설계 문서 선택', '로컬 모델 → Gemini 2단 판정'],
        techStack: ['n8n', 'Kafka', 'Ollama', 'Gemini API', 'GitHub API'],
        summary: [
          '사내에 PR 리뷰 절차가 없어, 도입을 제안하기 전에 개인 저장소에 먼저 적용해 검증할 목적으로 만들었습니다.',
          '로컬 모델(Qwen)이 리뷰 후보를 추리고 Gemini가 최종 판정하는 2단 구조로, 무료 API 한도와 비용 부담을 분산했습니다.',
          'GitHub Webhook을 직접 받지 않고 Kafka를 거치게 해, 파이프라인이 꺼져 있던 동안 들어온 PR 이벤트도 유실 없이 이어서 처리합니다.',
        ],
        role: [
          'n8n 워크플로 설계·구성과 모델별 역할 분담, 리뷰 게시·채택 기준 정리를 직접 했습니다.',
        ],
        diagrams: [
          {
            src: '/projects/pr-review-n8n-flow.png',
            pdfSrc: '/projects/pr-review-n8n-flow.png',
            alt: 'Kafka Trigger로 시작해 Switch, PR 메타데이터 정규화, GitHub PR 파일 조회, 리뷰 컨텍스트 선택, 프로젝트 문서 읽기와 텍스트 추출, 후보 프롬프트 생성, 로컬 Ollama 후보 탐색, 응답 파싱, Gemini 프롬프트 생성과 리뷰 호출, 결과 파싱, GitHub PR 댓글 작성, Slack 학습 가이드 전송까지 15개 노드로 이어지는 실제 n8n 워크플로 화면',
          },
          {
            src: '/projects/pr-review-pipeline.svg',
            pdfSrc: '/projects/pr-review-pipeline.png',
            alt: 'GitHub PR 이벤트가 Kafka 토픽에 쌓이고 n8n이 컨슈머로 가져와 PR 메타데이터를 정규화한 뒤, PR 번호로 GitHub에서 diff를 조회하고 변경 영역에 맞는 설계 문서를 골라 읽는다. 이후 로컬 Qwen 모델이 리뷰 후보를 추리고 Gemini가 최종 판정해 GitHub PR 댓글과 Slack 학습 가이드로 전송하는 파이프라인 구성도',
          },
        ],
        problemPoints: [
          {
            text: '사내에 PR 리뷰 절차가 없어, 코드 품질과 기술적 판단이 개발자 개인에게 의존하는 구조적 위험이 있었습니다. 기존 작업 방식이 빠르게 개발하는 쪽에 치우쳐 있어, 리뷰 단계를 새로 끼워 넣기도 어려웠습니다.',
          },
          {
            text: 'PR 리뷰에 따른 부담을 AI 자동 리뷰어로 줄이고 리뷰 절차를 원활하게 도입할 수 있을지 검증이 필요하다고 판단해, 직접 만들어 사내 도입을 제안하기로 했습니다.',
          },
          {
            text: '그렇다고 LLM에 diff만 던지면 네이밍·널 체크 같은 일반론만 쏟아내기 때문에, 프로젝트의 설계 규칙을 읽고 판단하게 만드는 게 과제였습니다.',
          },
        ],
        solutionPoints: [
          {
            text: '설계 한눈에 보기 — 수집과 리뷰, 두 단계로 나눈 구조',
            sub: [
              '노드 하나하나보다 어떤 판단을 했는지가 중요해, 파이프라인을 수집 단계와 2단 리뷰 단계로 나눠 정리하면 이렇습니다.',
              '각 결정의 이유는 아래에 이어집니다.',
            ],
          },
          {
            text: '이벤트 유실 방지 — Webhook 직결 대신 Kafka 경유 — 성공했을 때만 offset 처리',
            sub: [
              'GitHub Webhook을 n8n이 직접 받으면 n8n이 내려가 있는 동안 들어온 PR 이벤트가 사라집니다.',
              '이벤트를 먼저 Kafka 토픽에 쌓고 n8n이 컨슈머로 가져가도록 했고, offset은 워크플로가 성공한 시점에만 처리하도록 설정해 중간에 실패한 이벤트가 유실되지 않게 했습니다.',
            ],
          },
          {
            text: '메시지에는 PR 번호만 — diff는 처리 시점에 다시 조회',
            sub: [
              'Kafka 메시지에 diff 전체를 싣지 않고 저장소·PR 번호·커밋 해시만 담았습니다.',
              '컨슈머가 처리 시점에 GitHub API로 최신 변경 파일을 다시 읽기 때문에, 재처리가 늦어져도 낡은 diff로 리뷰하는 일이 없습니다.',
              '회사에서 RabbitMQ 연동을 설계할 때 "메시지에 데이터가 아니라 작업 지시만 담는다"로 풀었던 문제와 같은 구조입니다.',
            ],
          },
          {
            text: '변경 영역에 따라 읽을 설계 문서를 선택 — 전체 문서를 매번 넣지 않기',
            sub: [
              '프로젝트 문서를 전부 프롬프트에 넣으면 토큰 비용이 커지고 정작 중요한 규칙이 묻힙니다.',
              '기본 정책 문서는 항상 포함하되, PR이 건드린 경로(코어·서버·DB 변경 이력)에 따라 관련 설계 문서를 골라 읽도록 했습니다.',
            ],
          },
          {
            text: '2단 모델 — 로컬이 추리고, Gemini가 판정 — 로컬 후보 탐색 → 클라우드 최종 검증',
            sub: [
              '로컬 Ollama(qwen2.5-coder:14b)가 먼저 diff를 훑어 다시 볼 만한 후보를 찾고, Gemini가 그 후보와 실제 diff·정책을 함께 보고 최종 리뷰를 작성합니다.',
              '무료 API 한도와 비용 때문에 택한 구조인데, 로컬 모델의 오판이 그대로 통과하지 않도록 프롬프트에 "후보는 참고자료일 뿐이니 diff를 다시 검증하라"고 명시했습니다.',
            ],
          },
        ],
        tradeoffPoints: [
          {
            text: '감수한 것 — 로컬 모델의 오판 가능성',
            sub: [
              '무료 API 한도와 비용 때문에 로컬 모델이 후보를 먼저 추리게 했기 때문에, 그 후보는 참고자료로만 쓰고 Gemini가 diff를 다시 검증하게 했습니다.',
            ],
          },
          {
            text: '보완 — 실패 처리를 단계마다 다르게',
            sub: [
              '로컬 모델 응답은 참고자료라 JSON 파싱에 실패해도 오류 상태만 표시하고 파이프라인을 계속 진행합니다.',
              '반면 Gemini 결과는 실제로 GitHub 댓글과 Slack에 나가는 내용이라, 응답 잘림·빈 본문·필수 필드 누락을 모두 검사해 하나라도 어긋나면 전송하지 않고 중단합니다.',
            ],
          },
        ],
        resultPoints: [
          {
            text: '개인 저장소에서 자동 리뷰 댓글 생성과 위험 제안 기능을 검증하고 사내 도입을 제안했지만, 팀 회의에서 도입이 보류됐습니다.',
          },
          {
            text: '현재는 개인 PR의 1차 검토와 학습 목적으로 활용하고 있습니다.',
          },
          {
            text: '응답이 잘리거나 필수 내용이 빠지면 게시를 보류합니다. 리뷰에서 제기한 문제는 코드·로그·테스트로 재현 가능한지 확인한 뒤 채택합니다.',
          },
          {
            text: '리뷰 시간 절감 효과는 아직 측정하지 않았습니다.',
          },
        ],
      },
      {
        slug: 'jeongsan-attack',
        title: '총무가 본 금액과 확정할 금액이 달라지면?',
        category: '사이드 프로젝트',
        status: '진행 중',
        org: '개인 사이드 프로젝트 · 정산어택',
        period: '2026.08 ~ 현재 · 1인 개발',
        tagline: '총무가 미리보기를 보는 사이 참석 정보가 바뀌어도, 보지 못한 금액이 그대로 확정되지 않게 했습니다.',
        keyPoints: ['미리보기와 확정을 두 단계로', '확정 요청에서 입력 해시를 다시 대조', '달라졌으면 409로 거절하고 재확인'],
        techStack: ['Kotlin', 'Spring Boot', 'MySQL', 'Kotest'],
        summary: [
          '1·2차마다 참석자와 음주 여부가 다른 모임에서, 각자 누구에게 얼마를 보내야 하는지 계산하고 총무가 확정하는 앱입니다.',
          '미리보기 응답에 계산 입력 전체의 inputHash를 함께 보내고 확정 요청에서 다시 대조해, 값이 달라졌으면 409로 거절합니다.',
        ],
        problemPoints: [
          {
            text: '술자리 정산은 N분의 1로 끝나지 않습니다. 누구는 술을 마시지 않고, 1차만 오거나 2차부터 합류하기도 해서 차수마다 참석자와 부담액이 달라집니다.',
          },
          {
            text: '한 명의 참석·음주 체크만 바뀌어도 분모가 달라져 전원의 부담액이 움직입니다.',
          },
          {
            text: '총무가 정산 미리보기 금액을 확인하는 사이 참여자가 참석 여부를 바꾸면, 총무가 보지 못한 금액이 그대로 확정·전파될 수 있었습니다.',
          },
        ],
        role: [
          '기획부터 계산 규칙과 서버까지 혼자 개발했습니다.',
          '확정 흐름을 미리보기와 수락 2단계로 나누고, inputHash 기반 낙관적 검증 계약(ADR-004)과 순수 계산 모듈(core) 구조를 설계했습니다.',
        ],
        solutionPoints: [
          {
            text: '참여자는 막지 않고, 총무 확정 단계에서만 대조',
            sub: [
              '참여자의 응답을 잠그거나 재시도를 요구하면 참여가 번거로워집니다. 참여자 입력은 열어 두고, 총무가 확정하는 단계에만 변경 감지를 두었습니다.',
            ],
          },
          {
            text: '미리보기에 inputHash를 함께 내려주고, 확정에서 다시 대조',
            sub: [
              '정산 미리보기 응답에 계산 입력 전체로 만든 inputHash를 함께 보냅니다.',
              '총무가 확정할 때 그 값을 다시 보내고, 서버는 현재 입력과 비교해 달라졌으면 409로 거절합니다.',
            ],
          },
          {
            text: '계산은 DB와 분리된 core 모듈로',
            sub: [
              '정산 계산을 DB·웹 계층에서 떼어 외부 의존이 없는 core 모듈로 만들었습니다. 입력과 출력만 있는 구조라 계산 규칙이 바뀌어도 영향 범위가 모듈 안에서 끝납니다.',
              '금액은 유리수(분수)로 계산하고, 마지막 단계에서만 원 단위 올림과 잔액 조정을 적용해 각자 몫의 합이 원금과 어긋나지 않게 했습니다.',
            ],
          },
        ],
        tradeoffPoints: [
          {
            text: '감수한 비용',
            sub: [
              '확정 API가 미리보기·수락 2회로 왕복하고, 값이 바뀌면 총무가 금액을 한 번 더 확인해야 합니다.',
              '계산 입력 필드가 늘 때마다 해시 대상도 함께 맞춰야 합니다.',
            ],
          },
          {
            text: '복구 흐름',
            sub: [
              '거절할 때는 “수아님의 응답이 변경되었습니다. 금액을 다시 확인해주세요.”처럼 바뀐 사람을 알려 주고, 총무는 최신 미리보기를 다시 확인한 뒤 확정합니다.',
            ],
          },
        ],
        resultPoints: [
          {
            text: '설계 결정과 감수한 비용은 저장소의 ADR-004(2단계 확정) 문서에 기록했습니다.',
          },
          {
            text: '공개 저장소의 백엔드 검증 스크립트에, 미리보기 뒤 참여자 응답을 바꾸고 이전 미리보기 값으로 확정하면 409(SETTLEMENT_INPUT_CHANGED)로 거절되고 정산이 저장되지 않는지 검사하는 코드가 있습니다. 아래 ‘검증 스크립트 원문’ 링크에서 해당 줄을 볼 수 있습니다.',
          },
        ],
        aiNote: {
          title: 'AI가 만든 기능을 직접 써 보고 고친 사례 — [계좌 복사]',
          body: [
            '구현 속도를 높이려고 AI 세션을 함께 쓰지만, 설계 방향과 결과 검증은 직접 맡습니다.',
            '정산 화면의 [계좌 복사] 버튼은 기능 완료 보고 뒤 실제 이체 순서대로 붙여 넣어 보니, 은행명과 하이픈이 섞여 복사돼 은행 앱 입력이 막혔습니다. 화면에는 하이픈을 넣어 읽기 쉽게 보여 주고, 복사할 때는 숫자만 담도록 나눠 고쳤습니다.',
          ],
        },
        links: [
          { label: '코드 (GitHub)', url: 'https://github.com/owencity/jungsan_attack' },
          {
            label: 'ADR-004 2단계 확정',
            url: 'https://github.com/owencity/jungsan_attack/blob/main/docs/ADR/004-two-step-confirm.md',
          },
          {
            label: '검증 스크립트 원문 (확정 거절 검사)',
            url: 'https://github.com/owencity/jungsan_attack/blob/8d27496270e6c8adcb78b4580d68c150f9c3cce6/scripts/verify-backend-v4.py#L70-L73',
          },
        ],
      },
      {
        slug: 'bangeo-map',
        title: '대방어지도 — 지도 링크·직접 핀 제보',
        category: '사이드 프로젝트',
        org: '개인 사이드 프로젝트 · 대방어지도',
        tagline: '별점을 확인한 맛집 지도에, 사용자가 새 가게를 제보하는 흐름을 더했습니다.',
        keyPoints: ['지도 링크로 위치 찾기, 안 되면 직접 찍기', '제보는 ‘평점 미확인’ 레이어로 분리', '이미 있는 맛집이면 바로 연결'],
        techStack: ['JavaScript', 'Node.js', 'SQLite'],
        summary: [
          '서울·경기 별점 4.5 이상 확인 맛집 지도에, 사용자가 새 방어 가게를 제보하는 흐름을 더했습니다.',
          '제보 장소는 ‘사용자 제보’ 레이어와 ‘평점 미확인’ 표시로 기존 맛집과 구분합니다.',
        ],
        problemPoints: [
          {
            text: '별점 확인이 끝난 목록만으로는 새로 알려진 가게를 반영하기 어렵고, 제보 데이터를 확인된 맛집과 섞으면 평점 신뢰도가 흐려집니다.',
          },
        ],
        role: [
          '제보 화면(reports.js)과 링크 해석·지역 판정·중복 제보 방어 API를 구현했습니다.',
        ],
        solutionPoints: [
          {
            text: '위치는 두 경로로 받기 — 지도 공유 링크, 안 되면 직접 찍기',
            sub: [
              '네이버·카카오·구글 지도 공유 링크를 서버에서 해석해 좌표를 채웁니다. 허용한 지도 호스트의 링크만 따라갑니다.',
              '링크로 위치를 못 찾으면 지도에서 직접 핀을 찍게 하고, 서울·경기 경계 안의 위치만 받습니다.',
            ],
          },
          {
            text: '제보는 확인된 맛집과 다른 레이어로',
            sub: [
              '등록한 제보는 ‘사용자 제보’ 지도에 ‘평점 미확인’ 표시와 함께 보여 주고, 별점을 확인한 맛집 목록과 섞지 않았습니다.',
            ],
          },
        ],
        tradeoffPoints: [
          {
            text: '감수한 것 — 외부 링크 해석은 실패할 수 있음',
            sub: [
              '지도 서비스의 주소 형식이 바뀌거나 응답이 늦으면 링크 해석이 실패합니다. 이때는 오류 안내와 함께 지도에서 직접 찍기로 우회하게 했습니다.',
            ],
          },
          {
            text: '보완 — 중복 제보 방어',
            sub: [
              '이름과 가까운 좌표로 이미 등록된 맛집과 겹치면 등록을 거절하고 ‘등록된 맛집 보기’ 버튼으로 기존 가게를 바로 열어 줍니다.',
              '같은 제보가 겹쳐 들어와도 한 건만 남도록 서버에서 막았습니다.',
            ],
          },
        ],
        resultPoints: [
          {
            text: '링크 조회 → 위치 확인 → 등록, 직접 찍기 → 등록 두 흐름과 중복 시 기존 맛집 연결을 소스 코드 기준으로 확인했습니다.',
          },
        ],
        links: [{ label: '대방어지도 열기', url: 'https://jungsan.devkdk.com/bangeo/index.html' }],
      },
      ] as PortfolioProject[],
    },
  ] as ProjectGroup[],
}

export function getProjectBySlug(slug: string): PortfolioProject | undefined {
  return portfolio.projectGroups.flatMap((g) => g.projects).find((p) => p.slug === slug)
}

/** 화면·PDF에 실제로 나가는 사례 — hidden은 데이터만 남기고 뺀다 */
export function getPublicProjects(): PortfolioProject[] {
  return portfolio.projectGroups.flatMap((g) => g.projects).filter((p) => !p.hidden)
}

function pickPublic(slugs: string[]): PortfolioProject[] {
  return slugs
    .map((slug) => getProjectBySlug(slug))
    .filter((p): p is PortfolioProject => p !== undefined && !p.hidden)
}

/**
 * 홈 화면 순서: 대표 2건 → 나머지 공개 사례(그룹별) → 서비스 쇼케이스(보조 사례 상세 포함).
 * 대표·보조로 이미 보여 준 사례는 전체 목록에서 다시 보여 주지 않는다.
 */
export function getHomeSections() {
  const featured = pickPublic(portfolio.featuredSlugs)
  const supporting = pickPublic(portfolio.supportingSlugs)
  const shown = new Set([...featured, ...supporting].map((p) => p.slug))
  const groups = portfolio.projectGroups
    .map((group) => ({
      group,
      projects: group.projects.filter((p) => !p.hidden && !shown.has(p.slug)),
    }))
    .filter((entry) => entry.projects.length > 0)
  return { featured, supporting, groups }
}

/** PDF 상세 페이지 순서도 홈과 같게 — 대표 → 전체 목록 → 맨 아래 서비스(보조 사례) */
export function getPdfProjectOrder(): PortfolioProject[] {
  const { featured, supporting, groups } = getHomeSections()
  return [...featured, ...groups.flatMap((g) => g.projects), ...supporting]
}

export function formatCareerDuration(startDate: string): string {
  const start = new Date(startDate)
  const now = new Date()
  const months =
    (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth())

  const years = Math.floor(months / 12)
  const remainingMonths = months % 12

  if (years === 0) return `총 ${remainingMonths}개월`
  if (remainingMonths === 0) return `총 ${years}년`
  return `총 ${years}년 ${remainingMonths}개월`
}
