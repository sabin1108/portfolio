import {useEffect, useRef, useState} from 'react';
import {ArrowDown, ArrowUpRight, ClipboardCheck, CodeXml, FlaskConical, ScanSearch, UserRound} from 'lucide-react';
import MoaPreviewDemo from './MoaPreviewDemo';
import documentTrees from './moa-document-trees.json';
import makeItAllCases from './makeitall-cases.json';
import kmongCases from './kmong-cases.json';
import frontendTechnologyChoices from './frontend-technology-choices.json';
import '../styles/ax-web.css';

const documents = '/documents/ax/';
const mPlaygroundDocuments = '/documents/applications/mplayground/민사빈_엠플레이그라운드_';
const media = documents + 'media/';
const github = 'https://github.com/sabin1108/file_moa';
const contact = 'minsabin1108@gmail.com';

const demoScreens = [
  {
    label: '정리안 검토',
    file: 'moa-review-browser.png',
    alt: '변경 전과 변경 후의 폴더 구조를 나란히 표시한 모아 화면',
    description: '현재 위치와 바뀔 위치를 나란히 보고, 검토한 뒤 실행합니다.',
    width: 1440,
    height: 1023,
  },
  {
    label: '원문 미리보기',
    file: 'moa-preview.png',
    alt: '폴더 목록 옆에 출시 일정 Markdown 본문을 표시한 모아 화면',
    description: '가상 출시 일정 문서의 담당자와 배포 전 확인 항목을 읽을 수 있습니다.',
    width: 2040,
    height: 1445,
  },
  {
    label: '질문 결과와 출처',
    file: 'moa-material-answer.png',
    alt: '두 일정 문서의 날짜, 담당자, 저장 위치를 비교한 답변과 출처',
    description: '선택한 두 문서의 일정과 담당자, 저장 위치를 비교한 실제 답변입니다.',
    width: 1440,
    height: 1000,
  },
];

const workingSteps = [
  {title: '문제점 발견', description: '일상에서 개선할 수 있는 문제를 찾아 정리합니다.', proof: '학교 정보 챗봇', href: '#campus'},
  {title: '요구 정리', description: '요구사항을 문서와 화면으로 정리하고, 프로토타입에서 동작을 확인합니다.', proof: '모아의 정리안 검토', href: '#moa-plan'},
  {title: '첫 사용 안내', description: '처음 쓰는 사람도 따라 할 수 있도록 온보딩과 가이드를 만듭니다.', proof: '모아의 첫 사용 안내', href: '#moa-onboarding'},
  {title: 'AI와 협업', description: '새로운 AI 도구를 익히고, 요구 정리와 구현, 검토에 맞게 활용합니다.', proof: 'Codex 작업 방식', href: '#workflow'},
];

const mPlaygroundSteps = [
  {title: '문제점 발견', description: '여러 사이트에 흩어진 공지와 일정을 한곳에서 찾을 수 있게 했습니다.', proof: '학교 정보 챗봇', href: '#campus'},
  {title: '요구 정리', description: '시안을 써 보고, AI가 제안한 경로를 검토한 뒤 승인하는 순서로 바꿨습니다.', proof: '모아의 정리안 검토', href: '#moa-plan'},
  {title: '첫 사용 안내', description: '설정 없이 예시 자료로 시작하고, 안내를 따라가거나 바로 체험할 수 있게 했습니다.', proof: '모아의 첫 사용 안내', href: '#moa-onboarding'},
  {title: 'AI와 협업', description: '완료 기준을 먼저 적고, 구현 검토에서 찾은 실패 조건을 테스트로 남겼습니다.', proof: 'Codex 작업 방식', href: '#workflow'},
];

const frontendSteps = [
  {title: '작업 흐름 설계', description: '현재 할 일과 변경 결과가 보이도록 파일 작업을 단계별로 나눴습니다.', proof: 'MOA 정리 흐름', href: '#moa-plan'},
  {title: '화면 상태 관리', description: '로딩 중에는 화면을 유지하고, 취소한 요청의 늦은 결과는 반영하지 않았습니다.', proof: '프론트엔드 문제 해결', href: '#frontend-cases'},
  {title: 'AI 결과 검증', description: '문서 원문과 AI의 분류 제안을 비교해 잘못 분류된 자료를 바로잡았습니다.', proof: '문서 398개 분류', href: '#document-classification'},
  {title: 'Codex 활용', description: '작업 기준을 문서에 남기고 코드와 실제 화면을 검증했습니다.', proof: 'Codex 작업 방식', href: '#workflow'},
];

type FrontendCase = {
  title: string;
  problem: string;
  change: string;
  check: string;
  metric?: string;
  metricLabel?: string;
};

const commonFrontendCases = kmongCases.map(({commonVersion, ...item}) => ({...item, ...commonVersion}));

export default function AxPortfolio({mPlayground = false, frontendVariant}: {mPlayground?: boolean; frontendVariant?: 'common' | 'makeitall' | 'kmong'}) {
  const kmong = frontendVariant === 'kmong';
  const commonFrontend = frontendVariant === 'common';
  const frontendFocus = kmong || commonFrontend;
  const commonDocuments = commonFrontend || (!mPlayground && !frontendVariant);
  const caseStudies: FrontendCase[] = commonFrontend ? commonFrontendCases : kmong ? kmongCases : makeItAllCases.frontend;
  const heroScreen = mPlayground || frontendVariant
    ? {file: 'moa-intro.png', title: 'MOA 소개 페이지 첫 화면', alt: 'MOA의 기능을 소개하는 페이지 첫 화면', width: 1366, height: 950}
    : {...demoScreens[0], title: 'MOA 정리안 검토 화면'};
  const [screenIndex, setScreenIndex] = useState(0);
  const [demo, setDemo] = useState<string>();
  const [zoom, setZoom] = useState<{src: string; alt: string}>();
  const dialog = useRef<HTMLDialogElement>(null);
  const screen = demoScreens[screenIndex];
  const pdf = commonFrontend ? '/documents/common/민사빈_' : commonDocuments ? '/documents/ax/민사빈_AX_' : mPlaygroundDocuments;
  const portfolioPdf = commonDocuments ? pdf + '포트폴리오.pdf' : kmong ? '/documents/applications/kmong/민사빈_크몽_프론트엔드_포트폴리오.pdf'
    : frontendVariant ? '/documents/applications/makeitall/민사빈_메이킷올_포트폴리오.pdf' : pdf + '포트폴리오.pdf';

  useEffect(() => {
    document.title = commonFrontend ? '민사빈 | Front-End Developer' : kmong ? '크몽 프론트엔드 포트폴리오 | 민사빈' : frontendVariant ? '메이킷올 개발 포트폴리오 | 민사빈' : mPlayground ? '엠플레이그라운드 AX 포트폴리오 | 민사빈' : '민사빈 | AX Developer';
    const controller = new AbortController();
    fetch('/documents/manifest.json', {signal: controller.signal})
      .then(response => response.ok ? response.json() : null)
      .then(manifest => {
        const link: unknown = manifest?.profile?.project?.demo;
        if (typeof link === 'string' && link.startsWith('https://')) setDemo(link);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [mPlayground, frontendVariant, kmong, commonFrontend]);

  useEffect(() => {
    if (zoom && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [zoom]);

  return (
    <div className="ax-web ax-site" id="top">
      <a className="ax-skip" href="#main">본문으로 건너뛰기</a>
      <header className="ax-header">
        <div className="ax-wrap ax-header-inner">
          <a className="ax-brand" href="#top">민사빈</a>
          <nav aria-label="목차">
            <a href="#about">소개</a>
            {kmong && <a href="#workhelper">WorkHelper</a>}
            {kmong && <a href="#automation">자동화</a>}
            <a href="#moa">{kmong ? 'MOA' : '프로젝트'}</a>
            {frontendVariant && <a href="#frontend-cases">문제 해결</a>}
            {commonDocuments && !commonFrontend && <a href="#document-classification">AI 적용</a>}
            <a href="#workflow">AI 작업 방식</a>
            <a href="#contact">연락처</a>
          </nav>
          <a className="ax-action ax-action-solid ax-header-download" href={frontendVariant ? portfolioPdf : pdf + '이력서.pdf'} download>
            {frontendVariant ? '포트폴리오 PDF' : '이력서 PDF'} <ArrowDown size={14} aria-hidden="true" />
          </a>
        </div>
      </header>

      <main id="main">
        <section className="ax-cover" id="about" aria-labelledby="ax-title">
          <div className="ax-wrap ax-hero">
            <div className="ax-intro">
              <div className="ax-hero-introduction">
                <h1 id="ax-title">{frontendFocus ? 'Front-End ' : frontendVariant ? '' : 'AX '}<span>Developer</span></h1>
                <div className="ax-hero-copy">
                  <p className="ax-hero-statement">{frontendFocus ? <>사용자가 하던 일을<br />이어갈 수 있게 만듭니다.</> : frontendVariant ? <>기획을 실제로 쓸 수 있는<br />서비스로 만듭니다.</> : <>AI가 발전하는 만큼,<br />일하는 환경도 개선합니다.</>}</p>
                  {frontendFocus ? <>
                    {kmong && <p><strong>2027 크몽 개발 인턴 지원 · 프론트엔드</strong></p>}
                    {kmong && <p>7명이 만든 사내 업무 도우미 WorkHelper에서 React 프론트를 맡아 Spring Boot 백엔드와 RAG·Tool AI를 화면에 연결했습니다. 매일 하던 일은 Codex·n8n·규칙 검사기로 자동화해 한 주 32.5시간을 약 3.9시간으로 줄였습니다.</p>}
                    <p>React와 Next.js로 문서를 찾고 정리하는 MOA를 만들었습니다. 폴더를 읽거나 요청을 취소해도 사용자가 하던 일을 이어갈 수 있게 화면 상태를 설계했습니다.</p>
                    <p>Codex에 시안과 완료 기준을 전달하고, 변경을 합친 뒤 테스트와 실제 화면에서 결과를 확인했습니다.</p>
                  </> : frontendVariant ? <>
                    <p><strong>메이킷올 에듀테크 AI Native 풀스택 개발자 지원</strong></p>
                    <p>MOA에서 기획부터 배포까지 맡아 React·Next.js로 자료 탐색 화면과 인증, AI 요청을 연결했습니다. 사용자가 원문과 변경 내용을 확인하고 승인할 수 있게 만들었습니다.</p>
                    <p>Codex에 수정 범위와 완료 기준을 전달하고, 구현한 코드를 테스트와 실제 화면으로 확인했습니다.</p>
                  </> : mPlayground ? <>
                    <p><strong>엠플레이그라운드 AX 프로젝트 담당자 지원</strong></p>
                    <p>문서를 찾고 정리하는 시간을 줄이려고 MOA를 만들었습니다. 시안을 써 보며 검토와 승인을 나눴고, 실제 개발 문서로 AI 분류 결과를 확인했습니다.</p>
                    <p>이슈가 생기면 원문이나 화면에서 조건을 찾고, 고친 뒤에도 같은 문제가 생기지 않는지 테스트합니다.</p>
                  </> : <>
                    <p>문서를 찾고 정리하는 시간이 반복되는 문제에서 MOA를 만들었습니다. AI가 답변의 출처와 정리안을 제안하고, 사용자는 근거와 변경 내용을 확인한 뒤 작업을 결정합니다.</p>
                    <p>AI에 구현을 맡길 때도 요구사항과 완료 기준을 먼저 적습니다. 사용자가 변경을 확인하고 승인할 수 있는 절차를 만들고, 구현 결과는 테스트와 실제 화면으로 확인합니다.</p>
                  </>}
                </div>
                <a className="ax-action ax-action-solid ax-hero-demo" href="#moa-demo">MOA 직접 해 보기 <ArrowUpRight size={16} aria-hidden="true" /></a>
              </div>
              <button className="ax-image-button ax-hero-visual" type="button" aria-label={`${heroScreen.title} 크게 보기`} onClick={() => setZoom({src: media + heroScreen.file, alt: heroScreen.alt})}>
                <img src={media + heroScreen.file} alt={heroScreen.alt} width={heroScreen.width} height={heroScreen.height} fetchPriority="high" />
                <span className="ax-hero-visual-caption"><span>{heroScreen.title}</span><ArrowUpRight size={16} aria-hidden="true" /></span>
              </button>
            </div>
            <div className="ax-hero-shortcuts">
              <nav id="project-index" aria-label="프로젝트 바로가기">
                {kmong && <a className="ax-action" href="#workhelper">WorkHelper</a>}
                {kmong && <a className="ax-action" href="#automation">자동화</a>}
                <a className="ax-action" href="#moa">MOA</a>
                <a className="ax-action" href="#campus">학교 정보 챗봇</a>
              </nav>
              <div className="ax-hero-downloads" aria-label="PDF 다운로드">
                {commonFrontend && <a className="ax-action" href={pdf + '이력서.pdf'} download>이력서 PDF <ArrowDown size={14} aria-hidden="true" /></a>}
                <a className="ax-action" href={portfolioPdf} download>포트폴리오 PDF <ArrowDown size={14} aria-hidden="true" /></a>
              </div>
            </div>
            <dl className="ax-hero-skills" aria-label="프로젝트에 사용한 기술과 도구">
              <div><dt>웹 구현</dt><dd>TypeScript, React, Next.js</dd></div>
              <div><dt>데이터와 배포</dt><dd>{kmong ? 'Spring Boot·JPA(팀), Prisma, PostgreSQL, Railway, Vercel' : 'Prisma, PostgreSQL, Vercel'}</dd></div>
              <div><dt>AI와 협업</dt><dd>{kmong ? 'Claude Code, Codex, n8n, OpenAI API' : 'Codex, OpenAI API'}</dd><dd>하네스, 서브에이전트, MCP, 스킬{commonDocuments && ', Orca'}</dd></div>
              <div><dt>검증</dt><dd>Vitest, Playwright</dd></div>
            </dl>
          </div>
        </section>

        <section className="ax-work" aria-labelledby="ax-work-title">
          <div className="ax-wrap ax-work-layout">
            <h2 id="ax-work-title">불편에서 개선까지</h2>
            <ol>
              {(frontendFocus ? frontendSteps : mPlayground ? mPlaygroundSteps : workingSteps).map(step => (
                <li key={step.href}><h3>{step.title}</h3><p>{step.description}</p><a href={step.href}>{step.proof} <span aria-hidden="true">→</span></a></li>
              ))}
            </ol>
          </div>
        </section>

        {kmong && <section className="ax-wrap ax-section ax-feature-project" id="workhelper" aria-labelledby="ax-wh-title">
          <div className="ax-section-heading">
            <div>
              <h2 id="ax-wh-title">사내 업무 도우미<br className="ax-mobile-break" /> WorkHelper</h2>
            </div>
            <div className="ax-actions">
              <a className="ax-action ax-action-solid" href="https://frontend-production-bf3c5a27.up.railway.app/demo" target="_blank" rel="noreferrer">데모 열기 <ArrowUpRight size={14} aria-hidden="true" /></a>
              <a className="ax-action" href="https://github.com/AM07Mini2-Team3/AM07_mini2_team3" target="_blank" rel="noreferrer">팀 GitHub</a>
            </div>
          </div>
          <p className="ax-lead">LG CNS AM Inspire Camp에서 7명이 만든 사내 업무 도우미입니다. 직원은 휴가·비품을 신청하고, 관리자는 승인하며, 회사 규정은 AI에게 물어봅니다. 저는 React 프론트를 맡아 Spring Boot 백엔드와 RAG·Tool AI를 화면에 연결했습니다. 데모는 시연용 직원 계정으로 바로 로그인됩니다.</p>

          <div className="ax-case-main">
            <div className="ax-case-text">
              <h3>프론트 기반부터 관리자 화면까지 맡았습니다</h3>
              <ul className="ax-project-summary">
                <li>React·Vite·Tailwind 기초 환경과 공통 컴포넌트, 알약 메뉴·헤더·모바일 메뉴 공통 레이아웃을 설계했습니다.</li>
                <li>로그인·이메일 인증 3단계 계정 등록, Refresh Token 재발급과 서버 로그아웃을 화면에 연결했습니다.</li>
                <li>휴가 신청(내 휴가 캘린더, 병가 5일·기간 겹침 사전 안내), 비품 신청, 공지 목록·상세·작성 화면을 만들었습니다.</li>
                <li>관리자 승인 화면(휴가 캘린더, 승인·반려, 정렬)과 RAG에 넣는 규정 문서 목록·삭제 화면을 만들었습니다.</li>
              </ul>
              <dl className="ax-summary-results">
                <div><dt>팀 PR 72개 중 제가 올린 PR</dt><dd>25개 · 모두 리뷰 뒤 병합</dd></div>
                <div><dt>API 테스트 자동화</dt><dd>38개 항목 통과</dd></div>
              </dl>
            </div>
            <button className="ax-image-button" type="button" aria-label="WorkHelper 휴가 신청 화면 크게 보기" onClick={() => setZoom({src: media + 'workhelper-leaves.png', alt: 'WorkHelper 휴가 신청 폼과 내 휴가 캘린더'})}>
              <img src={media + 'workhelper-leaves.png'} alt="WorkHelper 휴가 신청 폼과 내 휴가 캘린더" width={1366} height={950} loading="lazy" />
            </button>
          </div>

          <h3 className="ax-subhead">화면을 백엔드·AI와 연결하며 부딪힌 문제</h3>
          <div className="ax-proof-grid ax-kmong-cases">
            <article>
              <h3>AI 도우미가 규정을 하나도 찾지 못했습니다</h3>
              <dl className="ax-problem">
                <div><dt>문제</dt><dd>화면과 백엔드를 함께 띄워 확인하던 중, 규정 질문에 모두 “찾을 수 없음”이 돌아왔습니다. 프롬프트 문제처럼 보였습니다.</dd></div>
                <div><dt>해결</dt><dd>요청과 응답, 벡터 DB를 차례로 따라가 보니 규정 문서가 한 건도 없었습니다. 문서 등록 API로 규정 3개를 적재했고, 팀원이 문서를 조항·FAQ 질문 단위로 나누고 조각마다 ‘장 › 조’ 제목을 붙이는 분할기를 만든 뒤 다시 적재했습니다.</dd></div>
                <div><dt>검증</dt><dd>규정 질문 6개가 모두 출처와 함께 답하고, 규정 밖 질문은 거절하는 것을 확인했습니다. 규정은 RAG(규정·복리후생 문서만, 상위 4개·유사도 0.3 이상), 내 연차·신청 현황은 Tool 3개가 답합니다.</dd></div>
              </dl>
              <p className="ax-result"><strong>6 / 6</strong> 규정 질문 출처 포함 답변</p>
            </article>
            <article>
              <h3>겹친 휴가가 둘 다 승인돼 연차가 두 번 빠졌습니다</h3>
              <dl className="ax-problem">
                <div><dt>문제</dt><dd>승인 화면을 시연 데이터로 확인하다가, 12/17~23(5일)과 12/21~22(2일)이 모두 승인돼 실제로 쉬는 날은 5일인데 연차가 7일 빠지는 것을 발견했습니다.</dd></div>
                <div><dt>해결</dt><dd>재현 순서와 데이터를 정리해 백엔드 담당 팀원에게 전달했고, 서버가 신청·승인 때 겹침을 다시 검사하고 승인할 때 직원 데이터를 잠그도록 고쳤습니다.</dd></div>
                <div><dt>화면</dt><dd>날짜를 고르는 즉시 겹침과 병가 5일 초과를 알리고, 승인 중 409를 받으면 어떤 휴가와 겹치는지 안내한 뒤 캘린더를 다시 불러옵니다.</dd></div>
              </dl>
            </article>
            <article>
              <h3>API 38개를 매번 손으로 확인했습니다</h3>
              <dl className="ax-problem">
                <div><dt>문제</dt><dd>API 38개 항목을 하나씩 실행하고 결과 화면을 캡처해 테스트 문서에 붙여야 했습니다.</dd></div>
                <div><dt>해결</dt><dd>실행 → 결과 정리 → 화면 캡처를 스크립트로 묶었습니다. 토큰·비밀번호·인증 코드는 가린 뒤 저장하고, 실제 값이 남아 있으면 저장을 멈춥니다.</dd></div>
                <div><dt>검증</dt><dd>38개 항목 결과와 캡처가 문서에 자동으로 붙고, 가림 처리 누락이 없는지 저장 전에 검사합니다.</dd></div>
              </dl>
              <p className="ax-result"><strong>38 / 38</strong> API 항목 통과</p>
            </article>
            <article>
              <h3>보여 줄 때마다 계정 준비가 필요했습니다</h3>
              <dl className="ax-problem">
                <div><dt>문제</dt><dd>화면을 보여 주려면 계정 등록과 이메일 인증, 로그인을 먼저 거쳐야 했습니다.</dd></div>
                <div><dt>해결</dt><dd>/demo 링크로 들어오면 시연용 직원 계정으로 바로 로그인되게 했습니다. 관리자 전용 발표 화면(/present)도 같은 앱 안에 만들었습니다.</dd></div>
                <div><dt>검증</dt><dd>배포 주소에서 /demo가 시연 직원의 홈으로 바로 이동하는 것을 확인했습니다.</dd></div>
              </dl>
            </article>
          </div>
        </section>}

        {kmong && <section className="ax-wrap ax-section ax-feature-project" id="automation" aria-labelledby="ax-auto-title">
          <div className="ax-section-heading">
            <div>
              <h2 id="ax-auto-title">반복되는 일은<br className="ax-mobile-break" /> skill과 workflow로</h2>
            </div>
            <div className="ax-actions">
              <a className="ax-action" href="/ax" target="_blank" rel="noreferrer">자동화 자세히 보기 <ArrowUpRight size={14} aria-hidden="true" /></a>
            </div>
          </div>
          <p className="ax-lead">매일 직접 하던 일을 n8n·Codex·규칙 검사기로 바꿔 운영하고 있습니다. 확실한 조건은 규칙이, 판단은 AI가, 게시처럼 되돌리기 어려운 일은 제가 맡습니다. AI가 같은 실수를 반복하면 결과물만 고치지 않고 규칙과 검사기를 고칩니다.</p>
          <dl className="ax-summary-results">
            <div><dt>세 가지 자동화 합계</dt><dd>한 주 32.5시간 → 약 3.9시간</dd></div>
            <div><dt>운영</dt><dd>평일 매일 · 개인 사용 중</dd></div>
          </dl>
          <div className="ax-proof-grid ax-kmong-cases">
            <article>
              <h3>학습 노트(TIL) 작성</h3>
              <dl className="ax-problem">
                <div><dt>문제</dt><dd>강의 PDF, 수업 메모, AI 대화, 실습 커밋을 다시 열어 보느라 한 편에 2~3시간이 걸렸고, 지시문에 적은 규칙을 AI가 자주 어겼습니다.</dd></div>
                <div><dt>해결</dt><dd>재료는 그날 폴더와 메모 링크만 읽게 규칙으로 정하고, Codex가 초안을 씁니다. 지시문에만 있던 규칙은 Node.js 규칙 검사기로 옮겨, 위반이 있으면 AI가 다시 쓰게 했습니다. Velog 게시는 제가 승인해야 합니다.</dd></div>
              </dl>
              <p className="ax-result"><strong>12.5시간 → 35분</strong> 한 주 · 규칙 위반 글 18편 중 12편 → 0건</p>
            </article>
            <article>
              <h3>채용 공고 아침 브리핑</h3>
              <dl className="ax-problem">
                <div><dt>문제</dt><dd>두 사이트를 따로 검색해 지역·경력·마감·지원 여부를 거르느라 하루 2~3시간이 들었고, 처음엔 지원하지 않은 회사의 공고가 조용히 빠졌습니다.</dd></div>
                <div><dt>해결</dt><dd>브라우저 자동화로 수집하고 확실한 조건은 규칙으로 먼저 거른 뒤, 남은 공고만 AI가 JSON 스키마로 정리합니다. 공고마다 제외 사유를 남기고, 실제 지원 이력의 회사 이름 표기를 맞춰 비교했습니다.</dd></div>
              </dl>
              <p className="ax-result"><strong>12.5시간 → 2.5시간</strong> 한 주</p>
            </article>
            <article>
              <h3>AI 소식 아침 요약</h3>
              <dl className="ax-problem">
                <div><dt>문제</dt><dd>RSS 11곳의 중복을 지우다 주소의 쿼리를 모두 없애, 서로 다른 기사가 하나로 합쳐졌습니다.</dd></div>
                <div><dt>해결</dt><dd>기사 번호까지 지우던 추정을 빼고, 합쳐지면 안 되는 주소를 테스트로 남겨 고정했습니다.</dd></div>
              </dl>
              <p className="ax-result"><strong>하루 후보 12 → 40건</strong> 복구 · 한 주 7.5시간 → 50분</p>
            </article>
          </div>
        </section>}

        <section className="ax-wrap ax-section ax-feature-project" id="moa" aria-labelledby="ax-moa-title">
          <div className="ax-section-heading">
            <div>
              <h2 id="ax-moa-title">자료를 정리해 주는<br className="ax-mobile-break" /> AI 챗봇 MOA</h2>
            </div>
            <div className="ax-actions">
              <a className="ax-action ax-action-solid" href="#moa-demo">직접 해 보기</a>
              {demo && <a className="ax-action" href={demo} target="_blank" rel="noreferrer">MOA 공개 데모</a>}
              <a className="ax-action" href={github} target="_blank" rel="noreferrer">프로젝트 코드</a>
            </div>
          </div>
          <p className="ax-lead">흩어진 자료를 찾고, 바뀔 폴더 구조를 먼저 확인한 뒤 파일을 옮기는 웹 서비스입니다. 개인 프로젝트로 기획부터 구현, 배포와 검증까지 맡았습니다.</p>

          <div className="ax-case-main" id="moa-plan">
            <div className="ax-case-text">
              <h3>문서가 쌓일수록 정리와 검색이 어려웠습니다</h3>
              <p>파일이 늘면서 어떤 문서가 어디에 있는지 기억하기 어려워졌습니다. 필요한 자료를 찾을 때는 파일명에 의존했고, 제목만으로 내용을 알기 어려운 문서는 하나씩 열어 확인해야 했습니다.</p>
              <ul className="ax-project-summary">
                <li>파일명과 본문에서 자료를 찾고, 선택한 문서로 질문하거나 정리안을 요청할 수 있게 했습니다.</li>
                <li>현재 폴더와 변경 후 모습을 나란히 보여주고, 사용자가 승인한 뒤 파일 작업을 실행하도록 했습니다. 기존 파일을 덮어쓸 때는 복구 사본을 먼저 보관했습니다.</li>
                <li>파일 작업을 Stepper로 나누고, URL과 작업 초안을 연결해 새로고침 뒤에도 검토를 이어갈 수 있게 했습니다.</li>
                <li>잘 바뀌지 않는 설정 표시 정보는 Next.js Data Cache에서 재사용했습니다.</li>
              </ul>
              <dl className="ax-summary-results">
                <div><dt>{commonDocuments ? '설정 준비 시간' : '설정 반복 진입 중앙값'}</dt><dd>1.541초 → 0.675초</dd></div>
                {frontendFocus ? <div><dt>검사 단계 상단 이동</dt><dd>76.27px → 0px</dd></div> : <div><dt>원본 보호 관련 검사</dt><dd>58개 통과</dd></div>}
              </dl>
              <div className="ax-actions">
                <a className="ax-text-link" href={frontendFocus ? '#frontend-cases' : '#verification'}>측정 조건과 검증 과정 보기</a>
                {commonFrontend && <a className="ax-text-link" href="#technology-choices">기술을 선택한 이유 보기</a>}
              </div>
            </div>
            <MoaPreviewDemo />
          </div>

          <div className="ax-decision-notes">
            <section aria-labelledby="ax-file-safety-title">
              <h3 id="ax-file-safety-title">파일을 바꾸기 전에 확인하고 남겼습니다</h3>
              <p>AI는 정리안을 제안합니다. 사용자가 변경 전후의 폴더를 비교하고 승인하면 브라우저가 파일과 쓰기 권한을 다시 확인합니다. 복사할 위치에 같은 이름의 파일이 있으면 기존 대상 파일의 복구 사본을 따로 저장하고, 사본과 대상을 확인한 뒤 사용자가 덮어쓰기를 한 번 더 승인해야 실행합니다.</p>
            </section>
            <section aria-labelledby="ax-url-title">
              <h3 id="ax-url-title">새로고침 뒤에도 작업을 이어갔습니다</h3>
              <p>Stepper는 지금 할 일을 보여주고, URL의 searchParams에는 작업 종류, 단계, 초안 ID를 남겼습니다. 선택한 파일과 목적지는 브라우저의 IndexedDB 초안에 저장했습니다. 새로고침하면 초안을 불러와 현재 파일과 권한을 다시 확인한 뒤 검토 화면을 복원합니다. 파일 변경에는 다시 확인과 승인이 필요합니다.</p>
            </section>
            <section aria-labelledby="ax-components-title">
              <h3 id="ax-components-title">여러 화면에 쓰는 UI를 공통 부품으로 만들었습니다</h3>
              <p>목적지 탐색창, 경로 입력창, 생성 폼을 복사와 이동 화면에서 조합해 썼습니다. 공통 UI를 바꿀 때는 한 곳을 수정하고, 같은 이름을 만났을 때의 처리나 원본 보존처럼 작업마다 다른 규칙은 각 기능에서 관리했습니다.</p>
            </section>
          </div>

          <section className="ax-app-evidence" aria-labelledby="ax-app-evidence-title">
            <div>
              <h3 id="ax-app-evidence-title">실제 MOA 화면</h3>
              <p>정리안 검토부터 문서 미리보기와 답변 출처까지, 공개 데모에서 확인한 화면입니다.</p>
              {mPlayground && <dl className="ax-problem">
                <div><dt>검색</dt><dd>연결한 폴더에서 파일명, 경로, 본문으로 찾습니다. 빈 폴더와 권한 오류는 각각 다음 행동을 안내합니다.</dd></div>
                <div><dt>질문</dt><dd>보낼 발췌를 미리 확인하고, 답변에 표시된 출처에서 원문을 다시 엽니다.</dd></div>
                <div><dt>검토</dt><dd>정리안에서 현재 경로와 변경될 위치를 비교한 뒤 파일 이동을 승인합니다.</dd></div>
              </dl>}
            </div>
            <div className="ax-gallery">
              <div className="ax-gallery-controls" role="group" aria-label="MOA 화면 선택">
                {demoScreens.map((item, index) => (
                  <button key={item.file} type="button" aria-pressed={screenIndex === index} onClick={() => setScreenIndex(index)}>{item.label}</button>
                ))}
              </div>
              <figure aria-live="polite">
                <button className="ax-image-button" type="button" onClick={() => setZoom({src: media + screen.file, alt: screen.alt})} aria-label={screen.label + ' 화면 크게 보기'}>
                  <img src={media + screen.file} alt={screen.alt} width={screen.width} height={screen.height} loading="lazy" />
                </button>
                <figcaption>{screen.description}</figcaption>
              </figure>
            </div>
          </section>

          <section className="ax-architecture" aria-labelledby="ax-architecture-title">
            <h3 id="ax-architecture-title">브라우저와 서버의 역할</h3>
            <div className="ax-architecture-body">
              {mPlayground ? <dl className="ax-problem">
                <div><dt>브라우저</dt><dd>연결한 폴더를 읽고 PDF 본문을 추출합니다. 검토 초안을 IndexedDB에 저장하고, 승인된 파일 변경은 브라우저에서 실행합니다.</dd></div>
                <div><dt>서버</dt><dd>Better Auth로 세션을 확인하고, 사용자가 전송을 확인한 질문과 문서 발췌를 모델에 보냅니다.</dd></div>
                <div><dt>응답 표시</dt><dd>일반 대화의 응답은 화면에 조금씩 표시합니다. 취소한 요청의 늦은 응답은 현재 대화에 섞이지 않게 했습니다.</dd></div>
              </dl> : <p>Next.js 안에서 화면, 인증 확인, API를 연결했습니다. 브라우저는 사용자가 연결한 폴더를 읽고 승인한 파일 작업을 실행합니다. 서버는 Better Auth로 세션을 확인하고, 동의한 범위의 자료를 모델에 전달합니다.</p>}
              <button className="ax-image-button" type="button" aria-label="MOA 아키텍처 크게 보기" onClick={() => setZoom({src:'/media/moa-architecture.svg',alt:'모아에서 브라우저와 서버가 맡는 역할'})}>
                <img src="/media/moa-architecture.svg" alt="모아에서 브라우저와 서버가 맡는 역할" width={1600} height={900} loading="lazy" />
              </button>
            </div>
          </section>

          <section className="ax-onboarding" id="moa-onboarding" aria-labelledby="ax-onboarding-title">
            <div>
              <h3 id="ax-onboarding-title">처음 어디서 시작할지 안내했습니다</h3>
              <dl className="ax-problem">
                <div><dt>문제</dt><dd>처음 들어오면 폴더, 채팅, 설정 중 어디서 시작할지 알기 어려웠습니다.</dd></div>
                <div><dt>해결</dt><dd>준비된 예시 자료로 화면을 둘러보는 안내를 만들었습니다. 다음 단계로 진행하거나 건너뛰고 바로 체험할 수 있게 했습니다.</dd></div>
              </dl>
            </div>
            <figure>
              <button className="ax-image-button" type="button" aria-label="MOA 첫 사용 안내 크게 보기" onClick={() => setZoom({src:media + 'moa-onboarding.png',alt:'MOA 첫 사용 안내의 다음과 건너뛰기 버튼'})}>
                <img src={media + 'moa-onboarding.png'} alt="MOA 첫 사용 안내의 다음과 건너뛰기 버튼" width={1366} height={950} loading="lazy" />
              </button>
            </figure>
          </section>

          {!frontendFocus && <div className="ax-verification" id="verification">
            <h3>문제 해결과 검증</h3>
            <div className="ax-proof-grid">
              <article>
                <h4>메모장에서 바뀐 원본을 보호</h4>
                <dl className="ax-problem">
                  <div><dt>문제</dt><dd>저장 직후 메모장에서 고친 파일을 방금 저장한 결과로 받아들여, 다음 자동 저장에서 덮어쓸 수 있었습니다.</dd></div>
                  <div><dt>해결</dt><dd>저장 직후 파일을 다시 읽어 쓰기로 한 내용과 비교했습니다. 내용이 다르면 다음 저장을 멈췄습니다. 파일 크기와 수정 시각이 같은 경우도 Vitest로 재현했습니다.</dd></div>
                </dl>
                <p className="ax-result"><strong>58개</strong> 관련 검사 통과</p>
                {mPlayground && <p className="ax-qa-note">독립 재점검에서 반례 3건과 관련 테스트 63개를 확인했습니다.</p>}
              </article>
              <article>
                <h4>같은 설정 정보를 기다리는 시간 단축</h4>
                <dl className="ax-problem">
                  <div><dt>문제</dt><dd>설정을 열 때마다 같은 표시 정보를 다시 기다려야 했습니다.</dd></div>
                  <div><dt>해결</dt><dd>잘 바뀌지 않는 정보를 로그인 뒤 준비하고, 설정을 다시 열 때 Next.js Data Cache에서 재사용했습니다. {commonDocuments ? '설정 화면에 들어갈 때 걸리는 준비 시간을 개선 전후로 비교했습니다.' : '같은 로컬 프로덕션 환경에서 반복 진입을 비교했습니다.'}</dd></div>
                </dl>
                <p className="ax-result"><strong>1.541초 → 0.675초</strong> {commonDocuments ? '설정 준비 시간' : '중앙값'} 약 56.2% 감소</p>
              </article>
              {mPlayground && <>
                <article>
                  <h4>같은 PDF의 본문 추출 결과 재사용</h4>
                  <dl className="ax-problem">
                    <div><dt>문제</dt><dd>같은 문서로 다시 질문할 때마다 본문을 추출했습니다.</dd></div>
                    <div><dt>해결</dt><dd>파일 내용과 추출 조건이 같으면 IndexedDB의 본문을 재사용했습니다. Worker가 준비된 상태에서 같은 합성 24쪽 PDF의 본문 처리 구간을 비교했습니다.</dd></div>
                  </dl>
                  <p className="ax-result"><strong>103.75ms → 1.25ms</strong> 본문 처리 중앙값</p>
                </article>
                <article>
                  <h4>설정 안내가 나타날 때 화면 밀림 완화</h4>
                  <dl className="ax-problem">
                    <div><dt>문제</dt><dd>권한 안내가 늦게 뜨면서 읽던 내용과 버튼 위치가 바뀌었습니다.</dd></div>
                    <div><dt>해결</dt><dd>안내 영역의 자리를 먼저 확보하고, 데스크톱 설정 화면의 레이아웃 이동을 측정했습니다.</dd></div>
                  </dl>
                  <p className="ax-result"><strong>0.036 → 0.007</strong> 데스크톱 최대 CLS</p>
                </article>
              </>}
            </div>
            <p className="ax-qa-note"><strong>브라우저 확인</strong> Playwright로 온보딩, 원문 미리보기, 질문 자료 선택을 조작했습니다. 배포 검증에서는 두 가상 문서의 답변과 출처도 확인했습니다.</p>
          </div>}
        </section>

        {commonFrontend && <section className="ax-wrap ax-section ax-feature-project" id="technology-choices" aria-labelledby="technology-choices-title">
          <h2 id="technology-choices-title">기술 선택과 설계 판단</h2>
          <div className="ax-proof-grid ax-kmong-cases">
            {frontendTechnologyChoices.map(({title, text}) => <article key={title}>
              <h3>{title}</h3>
              <p className="ax-qa-note">{text}</p>
            </article>)}
          </div>
        </section>}

        {frontendVariant && <section className="ax-wrap ax-section ax-feature-project" id="frontend-cases" aria-labelledby="frontend-cases-title">
          <h2 id="frontend-cases-title">프론트엔드 문제 해결</h2>
          <div className={`ax-proof-grid${frontendFocus ? ' ax-kmong-cases' : ''}`}>
            {caseStudies.map(({title, problem, change, check, metric, metricLabel}) => <article key={title}>
              <h3>{title}</h3>
              <dl className="ax-problem">
                <div><dt>문제</dt><dd>{problem}</dd></div>
                <div><dt>해결</dt><dd>{change}</dd></div>
                <div><dt>{frontendFocus ? '검증' : '검증과 결과'}</dt><dd>{check}</dd></div>
              </dl>
              {metric && <p className="ax-result"><strong>{metric}</strong> {metricLabel}</p>}
            </article>)}
          </div>
        </section>}

        <section className="ax-wrap ax-section ax-feature-project" id="document-classification" aria-labelledby="ax-classification-title">
          <h2 id="ax-classification-title">MOA 개발 문서 398개의 읽기 순서를 정했습니다</h2>
          <p className="ax-lead">프로젝트를 다시 시작할 때 필요한 기준부터 찾을 수 있도록, 기획서와 구현 명세, 테스트 기록의 사본을 읽을 시점에 따라 나눴습니다.</p>
          <div className="ax-campus-layout">
            <dl className="ax-problem">
              <div><dt>분류 기준</dt><dd>10개 업무 영역과 38개 주제로 분류하고, 먼저 읽기 8개, 작업 중 참고 234개, 과거 기록 156개로 나눴습니다.</dd></div>
              <div><dt>오분류 수정</dt><dd>현재 성능 정책이 과거 기록으로 분류됐습니다. 원문과 발췌를 비교해 빠진 제목을 찾고, 제목 목록과 지침을 보완한 뒤 같은 문서를 다시 확인했습니다.</dd></div>
              <div><dt>AI 제안과 검토</dt><dd>문서 제목과 본문 발췌를 MOA에 넣어 업무·주제·읽기 순서를 제안받았습니다. AI 제안 335개 중 27개의 업무나 주제를 고쳤고, 보류·실패 63개는 Codex로 원문을 대조해 분류했습니다.</dd></div>
            </dl>
            <figure className="ax-document-trees">
              {Object.entries(documentTrees).map(([label, tree]) => (
                <div key={label}><h3>{label}</h3><pre>{tree}</pre></div>
              ))}
              <figcaption>전체 398개 문서 중 4개의 정리 전후 경로입니다. ‘…’는 생략한 파일과 폴더입니다. 정리 후 경로는 분류에 따라 배치한 사본을 기준으로 하며, 하위 폴더 번호는 생략했습니다.</figcaption>
            </figure>
          </div>
        </section>

        <section className="ax-workflow" id="workflow" aria-labelledby="ax-workflow-title">
          <div className="ax-wrap ax-section">
            <h2 id="ax-workflow-title" className="ax-display-title">Codex와 작업한 방식</h2>
            <figure className="ax-codex-flow">
              <div className="ax-flow-board">
                <div className="ax-flow-zone" aria-hidden="true" />
                <svg className="ax-flow-wires" viewBox="0 0 1200 432" preserveAspectRatio="none" aria-hidden="true">
                  <defs>
                    <marker id="ax-flow-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="m0 0 8 4-8 4Z" fill="currentColor" />
                    </marker>
                  </defs>
                  <path d="M214 72H232Q244 72 244 84V204Q244 216 256 216H267" markerEnd="url(#ax-flow-tip)" />
                  <path d="M454 216H468Q480 216 480 204V156Q480 144 492 144H507" markerEnd="url(#ax-flow-tip)" />
                  <path d="M454 216H468Q480 216 480 228V276Q480 288 492 288H507" markerEnd="url(#ax-flow-tip)" />
                  <path d="M694 144H708Q720 144 720 156V204Q720 216 732 216H747" markerEnd="url(#ax-flow-tip)" />
                  <path d="M694 288H708Q720 288 720 276V228Q720 216 732 216H747" markerEnd="url(#ax-flow-tip)" />
                  <path d="M934 216H944Q956 216 956 204V84Q956 72 968 72H987" markerEnd="url(#ax-flow-tip)" />
                  <path className="ax-flow-return" d="M1174 72H1178Q1190 72 1190 84V378Q1190 390 1178 390H372Q360 390 360 378V272" markerEnd="url(#ax-flow-tip)" />
                </svg>
                <div className="ax-flow-node ax-flow-owner">
                  <UserRound aria-hidden="true" />
                  <h3>작업 기준 설정</h3>
                  <p>구현할 기능과 완료 조건 정의</p>
                </div>
                <div className="ax-flow-node ax-flow-lead">
                  <span className="ax-flow-brand"><img src={media + 'codex-symbol.png'} width={25} height={25} alt="Codex" /></span>
                  <h3>메인 에이전트</h3>
                  <p>담당 파일을 나누고 변경을 통합</p>
                </div>
                <div className="ax-flow-node ax-flow-build">
                  <CodeXml aria-hidden="true" />
                  <h3>구현 에이전트</h3>
                  <p>화면과 조작 구현</p>
                </div>
                <div className="ax-flow-node ax-flow-test">
                  <FlaskConical aria-hidden="true" />
                  <h3>테스트 에이전트</h3>
                  <p>실패 재현과 실행 화면 확인</p>
                </div>
                <div className="ax-flow-node ax-flow-review">
                  <ScanSearch aria-hidden="true" />
                  <h3>금붕어 독립 검토</h3>
                  <p>새 에이전트가 현재 코드와 테스트 확인</p>
                </div>
                <div className="ax-flow-node ax-flow-approval">
                  <ClipboardCheck aria-hidden="true" />
                  <h3>결과 검토</h3>
                  <p>실제 화면과 테스트 결과를 확인하고 수정 여부 결정</p>
                </div>
                <span className="ax-flow-return-label">수정이 필요하면 메인 에이전트에 다시 요청</span>
              </div>
              <figcaption>작업 전시관에서는 담당 파일과 완료 기준을 정해 화면 구현과 테스트 준비를 병렬로 진행했습니다. MOA의 금붕어 검토에서는 구현 대화를 보지 않은 에이전트가 빠진 조건을 찾았습니다.</figcaption>
            </figure>
            {frontendVariant && <div className="ax-decision-notes">
              {makeItAllCases.codex.map(({title, text}) => <section key={title}><h3>{title}</h3><p>{text}</p></section>)}
            </div>}
            <dl className="ax-flow-tools">
              <div><dt>하네스</dt><dd>{frontendVariant ? makeItAllCases.harness : 'AGENTS.md에 참고 자료와 검사 순서를 적고, 변경 뒤 Vitest와 Playwright로 확인했습니다.'}</dd></div>
              <div><dt>서브에이전트</dt><dd>구현과 테스트에 각각 작업 범위를 주고, 구현에 참여하지 않은 에이전트에게 별도 검토를 맡겼습니다.</dd></div>
              <div><dt>MCP</dt><dd>GitHub에서 모아 커밋의 검사 상태를 확인하고, Node REPL에서 포트폴리오 작업 결과를 확인했습니다.</dd></div>
              <div><dt>스킬</dt><dd>요구 정리, 화면 설계, 파일 보호, 코드 검토와 테스트에 맞는 스킬을 골라 썼습니다.</dd></div>
            </dl>
            <p className="ax-workflow-result"><strong>Codex 훅으로 작업 상태 자동 수집</strong> 요청과 서브에이전트의 시작·종료 이벤트를 받아 작업실 화면에 표시했습니다. 에이전트별 진행과 완료 상태를 한눈에 확인할 수 있었습니다.</p>
            {commonDocuments && <p className="ax-workflow-result"><strong>Orca로 여러 에이전트를 함께 운영</strong> 기능마다 별도 git worktree를 만들어 여러 에이전트가 같은 파일을 동시에 고치지 않게 했습니다. 구현 방식이 갈리는 기능은 같은 요청을 Codex와 Claude Code에 함께 맡기고, 두 결과의 코드와 실제 화면을 비교해 더 나은 쪽을 합쳤습니다. 변경 내용은 diff 화면에서 파일별로 검토했고, 에이전트 작업이 끝나면 알림을 받아 바로 결과를 확인한 뒤 다음 요청으로 넘어갔습니다.</p>}
            <div className="ax-codex-records">
              <h3>다음 작업에서도 같은 기준을 쓸 수 있게 기록했습니다</h3>
              <dl>
                <div><dt>구현 전에 정한 기준</dt><dd>프로토타입과 기존 코드, 예시를 주고 필요한 기능과 수정할 파일 범위, 그대로 유지할 동작, 완료 조건을 적었습니다. 파일 변경을 제안하는 단계와 사용자가 승인하는 단계를 구분하고, 원본 보존 규칙도 요구사항에 명시했습니다.</dd></div>
                <div><dt>요구사항과 질문</dt><dd>새 요구사항에는 번호를 붙이고 취소와 정정을 기록했습니다. 제가 질문하고 비교한 대안과 결정 이유는 별도로 남겼습니다. 다음 작업을 시작할 때 참고할 자료를 AGENTS.md에 연결했습니다.</dd></div>
                <div><dt>오류와 재검증</dt><dd>발견한 오류는 발생 조건, 원인, 수정과 검증 결과를 모았습니다. 자세한 재현 과정과 남은 문제는 인수인계에 남겼고, 수정 뒤에는 같은 조건으로 테스트하거나 실행 화면을 다시 확인했습니다.</dd></div>
              </dl>
            </div>
            <section className="ax-skill-uses" aria-labelledby="ax-skill-uses-title">
              <h3 id="ax-skill-uses-title">스킬을 쓴 곳</h3>
              <dl>
                {frontendVariant ? makeItAllCases.skills.map(({name, use}) => <div key={name}><dt>{name}</dt><dd>{use}</dd></div>) : <>
                <div><dt>기획</dt><dd>작업 기록 스킬로 요구사항과 수정 이력을 관리했습니다. 시안에 필요한 동작과 완료 기준을 적고 구현 전에 확인했습니다.</dd></div>
                <div><dt>디자인</dt><dd>Design Taste와 Minimalist UI를 시안에 적용했습니다. 자료 목록과 본문의 공간을 나누고, 사용자가 눌러야 할 조작을 먼저 보이게 했습니다.</dd></div>
                <div><dt>안전장치</dt><dd>파일 작업 스킬에는 사용자 승인, 충돌 확인, 원본 보호 기준을 뒀습니다. API 스킬에는 인증 확인과 입력 검증, 요청 취소 조건을 적었습니다.</dd></div>
                <div><dt>검토와 테스트</dt><dd>금붕어 독립 검토로 놓친 조건을 찾았습니다. Vitest로 실패 조건을 재현하고 Playwright로 실제 화면을 조작해 확인했습니다. 수정 이유와 검사 결과는 기록에 남겼습니다.</dd></div>
                </>}
              </dl>
            </section>
            <p className="ax-workflow-result"><strong>WORKROOM 화면 검증</strong> 약 20분 동안 18개 장면을 2,448회 전환해 브라우저 오류 0건을 확인했습니다.</p>
          </div>
        </section>

        <section className="ax-wrap ax-section" id="campus" aria-labelledby="ax-campus-title">
          <h2 id="ax-campus-title" className="ax-display-title">한경국립대 학교 정보 챗봇</h2>
          <div className="ax-campus-layout">
            <dl className="ax-problem">
              <div><dt>문제</dt><dd>공지, 학사일정, 식단이 여러 학교 사이트에 흩어져 있어 필요한 정보를 한곳에서 찾기 어려웠습니다.</dd></div>
              <div><dt>해결</dt><dd>팀에서 약 6개 학교 사이트의 정보를 크롤링해 한 챗봇에서 찾을 수 있게 했습니다.</dd></div>
              <div><dt>담당</dt><dd>React와 TypeScript로 채팅, 공지, 일정 화면을 만들고 학교 정보 API를 연결했습니다. 답변에서 공지 원문과 학사일정도 확인할 수 있게 했습니다.</dd></div>
            </dl>
            <figure className="ax-campus">
              <button className="ax-image-button" type="button" aria-label="학교 정보 챗봇 화면 크게 보기" onClick={() => setZoom({src:media + 'campus-chat.png',alt:'학교 챗봇의 공지와 식단 답변'})}>
                <img src={media + 'campus-chat.png'} alt="학교 챗봇의 공지와 식단 답변" width={1273} height={938} loading="lazy" />
              </button>
              <figcaption>학교 챗봇의 공지와 식단 답변</figcaption>
            </figure>
          </div>
        </section>

        <section className="ax-wrap ax-education" aria-labelledby="ax-education-title">
          <h2 id="ax-education-title">학습과 연구</h2>
          <ul>
            <li>한경국립대학교 소프트웨어융합학과 졸업</li>
            <li>LG CNS AM Inspire Camp 7기 교육 중</li>
            <li>생성형 AI 기반 포트폴리오 요약 플랫폼 논문 제1저자</li>
            <li>BRIGHT MAKERS EXPO 2025 캡스톤디자인 경진대회 우수상</li>
          </ul>
        </section>

      </main>

      <footer id="contact" className="ax-footer">
        <div className="ax-wrap"><h2 className="ax-display-title">연락처</h2><a href={'mailto:' + contact}>{contact}</a><a href="#top">위로 이동 ↑</a></div>
      </footer>

      <dialog ref={dialog} className="ax-image-dialog" aria-label="화면 확대" onClose={() => setZoom(undefined)} onClick={event => {if (event.target === event.currentTarget) event.currentTarget.close();}}>
        {zoom && <div>
          <div className="ax-dialog-actions">
            <a href={zoom.src} target="_blank" rel="noreferrer">이미지 원본</a>
            <form method="dialog"><button type="submit" autoFocus>닫기</button></form>
          </div>
          <img src={zoom.src} alt={zoom.alt} />
        </div>}
      </dialog>
    </div>
  );
}
