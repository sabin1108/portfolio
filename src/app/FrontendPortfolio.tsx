import {useEffect, useRef, useState} from 'react';
import {ArrowDown, ArrowUpRight} from 'lucide-react';
import MoaPreviewDemo from './MoaPreviewDemo';
import cases from './kmong-cases.json';
import FrontendVisuals from './FrontendVisuals';
import FrontendAi from './FrontendAi';
import FrontendArch from './FrontendArch';
import '../styles/ax-web.css';
import '../styles/frontend.css';

// /Frontend 와 프론트엔드 직무 지원 주소(/ax/<회사>)가 함께 쓰는 화면.
// 순서: 화면 문제 해결(WorkHelper·MOA) → 기본기 → AI 활용과 자동화.

const media = '/documents/ax/media/';
const projects = '/media/ax-projects/';
const contact = 'minsabin1108@gmail.com';

export const frontendCompanies: Record<string, {name: string; statement: string; first: 'workhelper' | 'moa'; erpFirst?: boolean; resume: string}> = {
  bitdal: {name: '빛달', statement: '관리 화면을 만들고, 그 화면이 쓰이는 ERP 업무까지 이해합니다.', first: 'workhelper', erpFirst: true, resume: '/documents/applications/bitdal/민사빈_빛달_이력서.pdf'},
  tpc: {name: '티피씨(LIKEY)', statement: '늦게 온 응답과 새로고침에도 사용자가 하던 일이 끊기지 않게 만듭니다.', first: 'moa', resume: '/documents/applications/tpc/민사빈_티피씨(LIKEY)_이력서.pdf'},
  tubeplus: {name: '투브플러스', statement: '직접 만든 화면으로 보여 주고, 바꾼 전후를 설명합니다.', first: 'moa', resume: '/documents/applications/tubeplus/민사빈_투브플러스_이력서.pdf'},
  gunganguri: {name: '건강누리', statement: 'JavaScript 기본기 위에서, 오류가 나는 조건을 찾아 고칩니다.', first: 'workhelper', resume: '/documents/applications/gunganguri/민사빈_건강누리_이력서.pdf'},
};

type Case = {title: string; problem: string; change: string; check?: string};

const workhelperCases: Case[] = [
  {
    title: '로그인이 만료되면 하던 작업이 끊길 수 있었습니다',
    problem: '서버는 토큰을 다시 발급할 때마다 이전 것을 거부해, 여러 요청이 동시에 재발급을 시도하면 로그아웃될 수 있었습니다.',
    change: '재발급은 한 번만 하고 나머지 요청은 그 결과를 기다리게 한 뒤, 실패했던 요청을 새 토큰으로 다시 보냈습니다.',
  },
  {
    title: '늦게 도착한 응답이 최신 승인 대기 건수를 덮었습니다',
    problem: '상태별 API를 함께 호출하는 화면에서 먼저 보낸 요청의 응답이 나중에 도착할 수 있었습니다.',
    change: '요청 번호와 로그인 세션을 함께 확인해 옛 응답은 버렸습니다. 건수만 필요한 조회는 size=1의 totalElements를 병렬로 읽었습니다.',
  },
  {
    title: '병가 신청 하나로 관리자 화면이 멈출 수 있었습니다',
    problem: '달력이 신청 기간을 하루씩 펼쳐 셌습니다. 종료일이 9999-12-31이면 약 291만 개의 날짜 항목이 만들어졌습니다.',
    change: '화면에 보이는 날짜 구간만 집계하고 겹침은 구간끼리 비교했습니다. 신청 폼에서도 병가 5일 기준으로 막았습니다.',
    check: '종료일이 멀어도 보이는 한 달만 계산합니다.',
  },
  {
    title: '휴가는 5일인데 연차가 7일 차감됐습니다',
    problem: '기간이 겹치는 휴가 두 건이 모두 승인되는 것을 시연 데이터로 발견했습니다.',
    change: '재현 순서를 백엔드 담당 팀원에게 전달해 서버가 승인 때 다시 검사하게 됐습니다. 화면에서는 날짜를 고를 때 겹침을 알리고, 409를 받으면 어떤 휴가와 겹치는지 보여 준 뒤 달력을 다시 불러왔습니다.',
    check: '화면의 사전 안내와 서버 검사를 각각 확인했습니다.',
  },
  {
    title: '이전 직원의 신청이 다음 직원 명의로 저장될 수 있었습니다',
    problem: '401 뒤 토큰을 재발급해 요청을 다시 보내는 사이에 A가 로그아웃하고 B가 로그인하면, A의 신청에 B의 토큰이 붙었습니다. 코드 리뷰에서 지적된 실패 경로입니다.',
    change: '로그인마다 세션 ID를 만들고, 재발급 응답 저장·재전송·토큰 부착 직전에 같은 세션인지 확인했습니다.',
    check: '실제 백엔드에서 응답 전 로그아웃은 재전송이 0회이고, 같은 세션의 재발급은 그대로 재전송되는지 확인했습니다.',
  },
];

const moaCases: Case[] = [0, 1, 2, 3].map(i => cases[i]);

// WorkHelper의 AI 서버·챗봇 화면은 담당 팀원의 구현이다. 표의 수치는 팀 코드 리뷰(12/18 측정) 기준.
const teamAi = [
  ['검색 품질', '500토큰 분할을 조항·FAQ 단위로 바꿔 청크 17개 → 59개. 상위 4개 밖이던 경조사 휴가 조항이 1순위로 검색'],
  ['임계값', '0.30 → 0.35. 인사말에도 규정 문서가 붙던 문제 해결'],
  ['답변 평가', '채팅 8문항 8개 통과. 연동 테스트 6문항은 5개 통과·1개 부분 통과'],
  ['권한과 비용', '직원 ID는 모델이 아니라 서버가 Tool에 전달. 호출은 1분에 직원별 5회·전체 20회로 제한'],
];

const automations = [
  ['학습 기록', '주 12시간 30분 → 35분. Codex 초안 → 규칙 검사 → 승인하면 게시 (최종 검토 시간 별도)'],
  ['채용 공고 브리핑', '주 12시간 30분 → 2시간 30분. 조건은 코드로 먼저 거르고, AI는 정해진 JSON 형식으로만 평가'],
  ['AI 소식', '주 7시간 30분 → 50분. RSS 11곳 중복 제거를 테스트로 고정'],
];
const basics = [
  ['컴포넌트 설계', 'WorkHelper의 공통 컴포넌트·레이아웃·모바일 메뉴, MOA의 탐색창·경로 입력·생성 폼 재사용'],
  ['상태 관리', 'Zustand로 화면과 axios가 로그인 상태 공유, 단계는 URL·입력은 IndexedDB'],
  ['API 연동', 'axios 인터셉터의 인증·재발급, 공통 응답 형식으로 입력 오류·네트워크 실패·세션 변경 구분'],
  ['권한과 입력', 'ProtectedRoute·AdminRoute, 서버 규칙을 입력칸에 미리 안내'],
  ['검증', 'Vitest로 실패 조건 재현, Playwright로 실제 화면 확인, API 38개 항목 실행·캡처 자동화'],
  ['협업', '7인 팀에서 재현 순서를 정리해 백엔드 담당자에게 전달, 응답 형식·오류 코드를 먼저 합의'],
];

function Rows({items}: {items: string[][]}) {
  return <dl className="fe-rows">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

function Cases({items}: {items: Case[]}) {
  return <div className="ax-proof-grid ax-kmong-cases">
    {items.map(({title, problem, change, check}) => <article key={title}>
      <h3>{title}</h3>
      <dl className="ax-problem">
        <div><dt>문제</dt><dd>{problem}</dd></div>
        <div><dt>해결</dt><dd>{change}</dd></div>
        {check && <div><dt>확인</dt><dd>{check}</dd></div>}
      </dl>
    </article>)}
  </div>;
}

export default function FrontendPortfolio({company}: {company?: string}) {
  const c = company ? frontendCompanies[company] : undefined;
  const [zoom, setZoom] = useState<{src: string; alt: string}>();
  const dialog = useRef<HTMLDialogElement>(null);
  const resume = c?.resume ?? '/documents/common/민사빈_이력서.pdf';

  useEffect(() => { document.title = c ? `민사빈 | ${c.name} Front-End Developer` : '민사빈 | Front-End Developer'; }, [c]);
  useEffect(() => {
    if (zoom && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [zoom]);
  useEffect(() => { document.getElementById(window.location.hash.slice(1))?.scrollIntoView(); }, []);

  const shot = (src: string, alt: string, width: number, height: number, lazy = true) =>
    <button className="ax-image-button" type="button" aria-label={alt + ' 크게 보기'} onClick={() => setZoom({src, alt})}>
      <img src={src} alt={alt} width={width} height={height} loading={lazy ? 'lazy' : undefined} />
    </button>;

  const workhelper = <section key="workhelper" className="ax-wrap ax-section ax-feature-project" id="workhelper" aria-labelledby="fe-wh-title">
    <div className="ax-section-heading">
      <h2 id="fe-wh-title">사내 업무 도우미 WorkHelper</h2>
      <div className="ax-actions">
        <a className="ax-action ax-action-solid" href="https://frontend-production-bf3c5a27.up.railway.app/demo" target="_blank" rel="noreferrer">데모 열기 <ArrowUpRight size={14} aria-hidden="true" /></a>
        <a className="ax-action" href="https://github.com/AM07Mini2-Team3/AM07_mini2_team3" target="_blank" rel="noreferrer">팀 GitHub</a>
      </div>
    </div>
    <p className="ax-lead">휴가·비품 신청, 관리자 승인, 규정 질문을 한곳에서 처리하는 7인 팀 서비스입니다. React 공통 구조와 로그인·계정 등록, 신청, 관리자 승인, 규정 문서 관리 화면을 담당했습니다.</p>
    <p className="fe-stack">React · Vite · Tailwind · Zustand · Axios · Spring Boot API 연동 · Docker Compose(MariaDB·PGvector) · Railway</p>
    <figure className="fe-wide">{shot(projects + 'workhelper-approvals.png', '관리자의 휴가 캘린더와 승인 대기 목록', 1440, 1000)}<figcaption>관리자 화면 · 휴가가 겹치는 날과 승인 대기 신청을 함께 봅니다. 데모는 시연용 직원 계정으로 바로 로그인됩니다.</figcaption></figure>
    <FrontendArch kind="workhelper" />
    <Cases items={workhelperCases} />
    <h3 className="ax-subhead">AI 도우미(RAG·Tool)와 규정 문서</h3>
    <div className="fe-split">
      <div>
        <h4>담당한 일</h4>
        <p>규정 문서 등록·목록·삭제 화면을 만들었습니다. 목록을 본 뒤 다른 관리자가 문서를 다시 올렸으면 서버의 409를 받아 지우지 않고 목록을 새로 불러옵니다.</p>
        <p className="fe-gap">배포 후 답이 모두 ‘찾을 수 없음’이던 문제는 요청과 벡터 DB를 따라가 문서가 0건인 것을 확인하고 적재했습니다.</p>
      </div>
      <figure>{shot(projects + 'workhelper-chat.png', 'WorkHelper AI 도우미 화면', 1440, 1000)}<figcaption>AI 도우미 화면 · 챗봇 화면과 AI 서버는 담당 팀원의 작업</figcaption></figure>
    </div>
    <h4 className="fe-team">팀의 AI 결과</h4>
    <Rows items={teamAi} />
  </section>;

  const moa = <section key="moa" className="ax-wrap ax-section ax-feature-project" id="moa" aria-labelledby="fe-moa-title">
    <div className="ax-section-heading">
      <h2 id="fe-moa-title">자료를 정리해 주는 AI 챗봇 MOA</h2>
      <div className="ax-actions">
        <a className="ax-action ax-action-solid" href="#moa-demo">직접 해 보기</a>
        <a className="ax-action" href="https://github.com/sabin1108/file_moa" target="_blank" rel="noreferrer">프로젝트 코드</a>
      </div>
    </div>
    <p className="ax-lead">흩어진 자료를 찾고, 바뀔 폴더 구조를 먼저 확인한 뒤 파일을 옮기는 웹 서비스입니다. 개인 프로젝트로 기획부터 배포까지 맡았습니다.</p>
    <p className="fe-stack">Next.js · React · TypeScript · IndexedDB · File System Access API · Web Workers · Better Auth · Prisma · PostgreSQL · Vercel</p>
    <div className="ax-case-main" id="moa-plan">
      <div className="ax-case-text">
        <h3>바꾸기 전에 보고, 승인한 것만 실행합니다</h3>
        <p>요청 → 정리안 검토 → 승인 후 실행으로 화면을 나눴습니다. 덮어쓸 때는 복구 사본을 먼저 보관합니다.</p>
        <dl className="ax-summary-results fe-result">
          <div><dt>설정 준비 시간 · Next.js Data Cache</dt><dd>1.541초 → 0.675초</dd></div>
          <div><dt>AI 분류 제안 검수 · 문서 398개</dt><dd>335개 중 27개 수정</dd></div>
        </dl>      </div>
      <MoaPreviewDemo />
    </div>
    <FrontendArch kind="moa" />
    <Cases items={moaCases} />
  </section>;

  const erp = <article id="erp" className="fe-split">
    <div>
      <h3>엑셀 기반 ERP 자재관리</h3>
      <p>거래명세서의 수량을 옮기고 발주량을 계산하던 일을 프로그램으로 만들었습니다. 증빙을 재고에 반영하고 업체별 발주 검토본과 점검표를 만듭니다. 코드와 품명이 서로 다른 품목을 가리키면 반영을 보류합니다.</p>
      <p className="ax-result"><strong>60~90분 → 약 10분</strong> 검토 포함 · 거래처 파일이 많은 날 15년 경력자 기준</p>
      <p className="fe-note">개인 · 개발 중 · Python · openpyxl · Excel · Windows OCR</p>
    </div>
    <figure>{shot(projects + 'erp-result-example.png', 'ERP 자재관리 결과 화면 예시', 1440, 1000)}<figcaption>가상 예시 데이터의 결과 화면</figcaption></figure>
  </article>;

  return <div className="ax-web ax-site fe" id="top">
    <a className="ax-skip" href="#main">본문으로 건너뛰기</a>
    <header className="ax-header">
      <div className="ax-wrap ax-header-inner">
        <a className="ax-brand" href="#top">민사빈</a>
        <nav aria-label="목차">
          <a href="#ai">AI 활용</a>
          <a href={c?.first === 'moa' ? '#moa' : '#workhelper'}>프로젝트</a>
          <a href="#results">전후 비교</a>
          <a href="#basics">기본기</a>
          <a href="#contact">연락처</a>
        </nav>
        <a className="ax-action ax-action-solid ax-header-download" href={resume} download>이력서 PDF <ArrowDown size={14} aria-hidden="true" /></a>
      </div>
    </header>

    <main id="main">
      <section className="ax-cover" id="about" aria-labelledby="ax-title">
        <div className="ax-wrap ax-hero">
          <div className="ax-intro">
            <div className="ax-hero-introduction">
              <h1 id="ax-title">Front-End <span>Developer</span></h1>
              <div className="ax-hero-copy">
                <p className="ax-hero-statement">{c?.statement ?? <>사용자가 하던 일을<br />이어갈 수 있게 만듭니다.</>}</p>
                <p>팀 서비스 WorkHelper에서 로그인·신청·승인 화면을 만들고, 개인 서비스 MOA를 Next.js로 기획부터 배포까지 했습니다.</p>
                <p>AI 에이전트를 나눠 일하게 하고, 훅과 별도 검토, 직접 확인으로 품질을 지킵니다.</p>
              </div>
              <div className="fe-hero-actions">
                <a className="ax-action ax-action-solid" href="#ai">AI로 일하는 방식</a>
                <a className="ax-action" href={c?.first === 'moa' ? '#moa' : '#workhelper'}>프로젝트 보기</a>
                <a className="ax-action" href="https://github.com/sabin1108" target="_blank" rel="noreferrer">GitHub</a>
              </div>
            </div>
            <div className="fe-hero-shots">
              {shot(media + 'workhelper-leaves.png', 'WorkHelper 휴가 신청 화면', 1366, 950, false)}
              {shot(media + 'moa-intro.png', 'MOA 첫 화면', 1366, 950, false)}
            </div>
          </div>
          <dl className="ax-hero-skills" aria-label="사용한 기술">
            <div><dt>웹 구현</dt><dd>TypeScript, JavaScript, React, Next.js, Tailwind</dd></div>
            <div><dt>상태와 데이터</dt><dd>Zustand, URL 상태, IndexedDB, Prisma, PostgreSQL</dd></div>
            <div><dt>AI 활용</dt><dd>Orca, Claude Code, Codex, 훅·서브에이전트, n8n</dd></div>
            <div><dt>검증과 배포</dt><dd>Vitest, Playwright, Docker, Vercel, Railway</dd></div>
          </dl>
        </div>
      </section>

      <FrontendAi />

      <FrontendVisuals />

      {c?.first === 'moa' ? [moa, workhelper] : [workhelper, moa]}

      {c?.erpFirst && <section className="ax-wrap ax-section ax-feature-project" aria-labelledby="fe-erp-title">
        <h2 id="fe-erp-title">화면 뒤의 업무도 만들어 봤습니다</h2>
        {erp}
      </section>}

      <section className="ax-wrap ax-section ax-feature-project" id="basics" aria-labelledby="fe-basics-title">
        <h2 id="fe-basics-title">화면 개발의 기본기</h2>
        <Rows items={basics} />
      </section>

      <section className="ax-wrap ax-section ax-feature-project" id="automation" aria-labelledby="fe-auto-title">
        <h2 id="fe-auto-title">반복 업무 자동화</h2>

        <h3 className="ax-subhead">n8n·Docker 업무 자동화</h3>
        <p className="fe-note">평일마다 자동 실행 · 평일 5일 기준 주 32시간 30분 → 3시간 55분</p>
        <div className="fe-split">
          <div>
            <p>n8n은 Docker에서 돌고, Codex와 로그인된 브라우저가 필요한 단계는 PC의 실행기가 처리합니다. 실행기는 토큰이 있어야 동작하고, PC가 꺼져 놓친 브리핑은 로그인할 때 따라잡습니다.</p>
            <pre className="fe-pre">{'n8n (Docker) · 예약 / 로그인 시 실행\n  └ POST /run  X-Runner-Token\n      └ PC 실행기 → Codex · 브라우저 · API\n          └ Discord 알림·승인 → 게시 · 기록'}</pre>
          </div>
          <Rows items={automations} />
        </div>
        <p className="fe-note"><a className="ax-text-link" href="/ax">자동화 과정 자세히 보기</a></p>
        {!c?.erpFirst && <><h3 className="ax-subhead">엑셀 업무 자동화</h3>{erp}</>}
      </section>

      <section className="ax-wrap ax-section" id="campus" aria-labelledby="fe-campus-title">
        <h2 id="fe-campus-title">한경국립대 학교 정보 챗봇</h2>
        <div className="ax-campus-layout">
          <dl className="ax-problem">
            <div><dt>문제</dt><dd>공지, 학사일정, 식단이 여러 학교 사이트에 흩어져 있었습니다.</dd></div>
            <div><dt>담당</dt><dd>React와 TypeScript로 채팅, 공지, 일정 화면을 만들고 학교 정보 API를 연결했습니다.</dd></div>
          </dl>
          <figure className="ax-campus">{shot(media + 'campus-chat.png', '학교 챗봇의 공지와 식단 답변', 1273, 938)}</figure>
        </div>
      </section>

      <section className="ax-wrap ax-education" aria-labelledby="fe-edu-title">
        <h2 id="fe-edu-title">학습과 연구</h2>
        <ul>
          <li>한경국립대학교 소프트웨어융합학과 졸업</li>
          <li>LG CNS AM Inspire Camp 7기 교육 중</li>
          <li>정보처리기사</li>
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
  </div>;
}
