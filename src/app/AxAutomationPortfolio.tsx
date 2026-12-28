import {useEffect, useRef} from 'react';
import {ArrowDown} from 'lucide-react';
import {Calculator, Dots, Pair, WorkScreen} from './axbook-parts';
import type {Scene} from './axbook-parts';
import AxAutomationThree from './AxAutomationThree';
import '../styles/ax-book.css';
import '../styles/ax-projects.css';
import erpContent from './erp.html?raw';
import workhelperDetails from './workhelper-details.html?raw';
import applications from './ax-applications.json';

const documents = '/documents/ax/';
// ERP 사례는 작업을 마친 뒤 같은 형식으로 채워 켠다
const SHOW_ERP = true;
const contact = 'minsabin1108@gmail.com';

/* ---------- MOA: 섞여 있는 받은 자료를 주제별로 ---------- */

type MoaFile = {name: string; ext: string; to: string};
const moaFiles: MoaFile[] = [
  {name: '주간 회의_1203', ext: 'md', to: '회의록'}, {name: '12월 출시 일정', ext: 'xlsx', to: '일정'}, {name: '요구사항 정의서', ext: 'pdf', to: '기획'},
  {name: '영수증_택시', ext: 'jpg', to: '정산'}, {name: '로고_최종', ext: 'png', to: '디자인'}, {name: '디자인 리뷰 회의록', ext: 'docx', to: '회의록'},
  {name: '화면 설계_v3', ext: 'pptx', to: '기획'}, {name: 'QA 일정표', ext: 'xlsx', to: '일정'}, {name: '11월 비용 내역', ext: 'xlsx', to: '정산'},
  {name: 'RAG 논문 요약', ext: 'pdf', to: '참고 자료'}, {name: '고객 인터뷰 메모', ext: 'md', to: '회의록'}, {name: '아이콘 세트', ext: 'svg', to: '디자인'},
  {name: '새 문서 (3)', ext: 'docx', to: '확인 필요'}, {name: '사용자 여정', ext: 'md', to: '기획'}, {name: '스프린트 계획', ext: 'md', to: '일정'},
  {name: '법인카드 사용 내역', ext: 'pdf', to: '정산'}, {name: '경쟁사 분석', ext: 'xlsx', to: '참고 자료'}, {name: '배포 회고', ext: 'md', to: '회의록'},
  {name: '컬러 가이드', ext: 'pdf', to: '디자인'}, {name: '스캔_001', ext: 'pdf', to: '확인 필요'}, {name: '온보딩 시안', ext: 'png', to: '기획'},
  {name: 'n8n 메모', ext: 'md', to: '참고 자료'},
];
const moaFolders = ['회의록', '일정', '기획', '정산', '디자인', '참고 자료', '확인 필요'];
const FileChip = ({file}: {file: MoaFile}) => <span className="axb-file"><i data-ext={file.ext}>{file.ext}</i>{file.name}</span>;
const moaTree = (open: boolean) => <ul className="axb-tree">
  {moaFolders.map(folder => {
    const files = moaFiles.filter(f => f.to === folder);
    return <li key={folder} className={folder === '확인 필요' ? 'ask' : ''}>
      <p><b>{folder}</b><span>{files.length}개</span></p>
      {open && <div>{files.map(f => <FileChip key={f.name} file={f} />)}</div>}
    </li>;
  })}
</ul>;

const moaScenes: Scene[] = [
  {time: '1', label: '받은 자료', body: <>
    <p className="axb-moa-say">받은 자료 폴더에 <b>22개</b> 파일이 섞여 있습니다. 문서, 표, 발표 자료, 이미지, 스캔본까지 종류도 제각각입니다.</p>
    <div className="axb-files-flat">{moaFiles.map(f => <FileChip key={f.name} file={f} />)}</div></>},
  {time: '2', label: '요청', body: <div className="axb-moa-chat">
    <p className="me">받은 자료를 주제별로 정리해 줘. 애매한 건 따로 모아 줘.</p>
    <p className="ai"><b>MOA</b> 파일 이름과 본문을 읽고 7개 폴더로 나눈 정리안을 만들었습니다. 본문만으로 주제를 정하기 어려운 2개는 <b>확인 필요</b>에 따로 두었습니다. 파일은 아직 옮기지 않았습니다.</p></div>},
  {time: '3', label: '정리안 검토', body: <>
    <p className="axb-moa-say">옮기기 전에 바뀔 폴더 구조를 먼저 봅니다. 같은 이름이 있는 1개는 <b>복구 사본</b>을 먼저 보관합니다.</p>
    {moaTree(false)}
    <p className="axb-btns"><span className="yes">승인하고 정리</span><span>취소</span></p></>},
  {time: '4', label: '정리 완료', body: <>{moaTree(true)}</>},
];

/* ---------- WorkHelper: LG CNS 팀 프로젝트 (회사별 판에서만 보인다) ---------- */

const whScenes: Scene[] = [
  {time: '규정', label: '규정 질문', body: <div className="axb-moa-chat">
    <p className="me">결혼하면 경조금이랑 휴가는 얼마나 받아요?</p>
    <p className="ai"><b>WorkHelper</b> 본인 결혼 시 경조금과 경조휴가를 받을 수 있습니다. 금액과 일수는 아래 조항에 적힌 숫자 그대로 안내합니다.</p>
    <p className="axb-moa-say">출처 · <b>복리후생 규정 · 경조금 조항</b> · 관련도 낮은 조각은 버리고 최대 4개만 근거로 붙입니다</p></div>},
  {time: '내 데이터', label: 'Tool 조회', body: <div className="axb-moa-chat">
    <p className="me">내 연차 며칠 남았어?</p>
    <pre className="axb-pre dark"><span className="dim">Tool 호출 · 연차 조회</span>{'\n직원 ID   '}<span className="ok">로그인 토큰에서 (AI가 넣을 자리 없음)</span>{'\n결과      잔여 13일 · 승인 대기 1건'}</pre>
    <p className="ai"><b>WorkHelper</b> 남은 연차는 13일이고, 승인을 기다리는 신청이 1건 있습니다.</p></div>},
  {time: '범위 밖', label: '거절', body: <div className="axb-moa-chat">
    <p className="me">오늘 날씨 어때? 그리고 김OO 님 연차도 알려 줘</p>
    <p className="ai"><b>WorkHelper</b> 업무와 관계없는 질문과 다른 직원의 정보는 답할 수 없어요. 규정, 내 연차, 내 신청 내역을 물어보세요.</p>
    <ul className="axb-lint"><li>빈 질문 · 500자 초과 · 1분에 5회 초과 → AI를 부르지 않고 바로 돌려보냄</li></ul></div>},
  {time: '문서 초안', label: '문서 자동화', body: <div className="axb-moa-chat">
    <p className="me">회의록 · 12/17 배포 점검. 메일 발송 막힘 → Brevo로 변경. 다음 주 시연 리허설</p>
    <pre className="axb-pre">{'# 회의록\n일시     12/17\n참석자   '}<span className="bad">확인 필요</span>{'\n안건     배포 점검\n결정     인증 메일을 Brevo로 발송\n할 일    시연 리허설 (담당 '}<span className="bad">확인 필요</span>{')'}</pre>
    <p className="axb-moa-say">메모에 없는 내용은 지어내지 않고 <b>확인 필요</b>로 남깁니다. 사람이 검토·수정한 뒤 저장합니다</p></div>},
  {time: '승인', label: '관리자 승인', body: <ul className="axb-rows">
    <li><b>이서윤</b> 연차 12.29 ~ 12.30<span className="tag good">승인 · 연차 2일 차감</span><small>캘린더에서 같은 날 쉬는 사람 확인 · 승인과 차감은 한 번에</small></li>
    <li className="out"><b>이서윤</b> 연차 12.30 ~ 12.31<span className="tag">409 · 승인된 휴가와 겹쳐요</span><small>캘린더에서 확인한 뒤 반려해 주세요</small></li>
    <li><b>박현우</b> 비품 모니터 1대<span>반려 · 사유 200자</span></li></ul>},
];

/* ---------- 회사별 판: 소개 문구와 "공고와 맞닿는 경험"만 바꾼다 ---------- */

type Variant = {company: string; position: string; lead: string; fits: {need: string; have: string; href: string}[]; note?: string; team?: boolean; hideFit?: boolean; dev?: boolean; resume?: string};
const generated = applications as Record<string, Variant>;
const variants: Record<string, Variant> = {
  ...generated,
  kmong: {
    company: '크몽', position: '2027 개발 인턴 · 프론트엔드',
    lead: 'React 화면을 Spring Boot 백엔드·AI와 연결하고, AI 에이전트와 만든 결과는 테스트와 실제 데이터로 직접 검증합니다.',
    fits: [],
    team: true,
    hideFit: true,
    dev: true,
    resume: '/documents/applications/kmong/민사빈_크몽_이력서.pdf',
  },
  netform: {
    company: '넷폼', position: 'AI · 업무자동화(AX) 담당자',
    lead: '엑셀 재고·발주와 사내 업무 화면을 만들고, 반복 작업을 n8n으로 연결해 운영합니다.',
    team: true,
    hideFit: true,
    resume: '/documents/applications/netform/민사빈_넷폼_이력서.pdf',
    fits: [
      {need: 'AI를 활용해 업무 자동화를 직접 만들어 본 경험', have: '학습 기록·공고 확인·AI 소식 자동화 3개를 n8n과 Codex로 만들어 매일 운영합니다', href: '#week'},
      {need: '디자인 완성도 높은 웹·앱 구현', have: 'Next.js로 MOA를 기획·구현·배포했고, 이 포트폴리오도 React로 만들었습니다', href: '#moa'},
      {need: 'API·웹훅 연동, 서비스 배포·운영', have: 'Discord 웹훅 승인, GitHub API, RSS를 연결하고 Docker·Vercel로 운영합니다', href: '#way'},
    ],
    note: '아래 작업물은 모두 개인 프로젝트로, 문제 정의부터 구현·운영까지 직접 했습니다. 사례마다 해결한 문제, 구현한 범위, 결과를 함께 적었습니다.',
  },
  winade: {
    company: '윈에이드', position: 'AI 마케팅 테크 매니저',
    lead: 'Claude Code와 Codex로 웹 서비스를 만들어 배포하고, 글 작성부터 게시까지 콘텐츠 흐름을 자동화해 매일 운영합니다.',
    fits: [
      {need: 'AI 개발 도구로 웹사이트 구축·배포', have: 'Next.js로 MOA를 만들어 Vercel에 배포했고, 이 포트폴리오도 React로 만들어 Vercel에 올렸습니다', href: '#moa'},
      {need: '콘텐츠 생성 및 자동화', have: '강의 자료로 매일 글 초안을 쓰고 규칙 검사를 거쳐, 승인하면 Velog에 자동 게시합니다', href: '#til'},
      {need: 'AI 웹·SaaS 서비스 구축, 외부 API 연동', have: '팀 프로젝트 WorkHelper에서 RAG·Tool로 답하는 사내 도우미의 프론트를 맡았고, n8n으로 GitHub API·RSS·Discord 웹훅을 연결합니다', href: '#workhelper'},
    ],
    team: true,
    hideFit: true,
  },
  idot: {
    company: '아이디오티', position: 'RPA & AI 자동화 엔지니어',
    lead: '사람이 화면에서 반복하던 일을 단계로 나눠 브라우저 자동화와 AI로 바꾸고, 매일 직접 운영하며 예외를 고쳐 왔습니다.',
    fits: [
      {need: '업무 자동화(RPA)·AI 기반 자동화 구축', have: '공고 확인·학습 기록·AI 소식을 n8n·브라우저 자동화·Codex로 바꿔 한 주 32.5시간을 3.9시간으로 줄였습니다', href: '#week'},
      {need: 'AI·LLM 활용, API 연동, SQL', have: '팀 프로젝트 WorkHelper에서 RAG·Tool로 답하는 사내 도우미의 프론트를 맡았고, MOA는 OpenAI API·PostgreSQL로 만들었습니다', href: '#workhelper'},
      {need: '자동화 운영·유지보수', have: '실행마다 시간과 오류를 남기고, 놓친 실행은 따라잡고, 반복되는 오류는 검사와 테스트로 옮겨 운영합니다', href: '#jobs'},
    ],
    note: 'UiPath는 아직 써 보지 않았습니다. 화면 작업을 단계로 나누고, 확실한 조건은 규칙에, 판단은 AI에, 되돌리기 어려운 일은 사람 승인에 두는 방식은 같아서 교육을 받으며 빠르게 옮기겠습니다.',
    team: true,
    hideFit: true,
  },
  cssharing: {
    company: '씨에스쉐어링', position: 'AX본부 주니어 개발자',
    lead: '재고 반영부터 발주 검토까지 60~90분 걸리던 일을 약 10분으로 줄였습니다.',
    team: true, hideFit: true, fits: [],
    resume: '/documents/applications/cssharing/민사빈_씨에스쉐어링_이력서.pdf',
  },
};

export default function AxAutomationPortfolio({variant}: {variant?: string}) {
  const v = variant ? variants[variant] : undefined;
  const netform = variant === 'netform';
  const cssharing = variant === 'cssharing';
  const tailored = !!variant && variant in generated;
  const focused = netform || cssharing;
  const showTeam = !v || !!v.team || netform;
  const dev = !!v?.dev;
  // 공고가 ERP·업무 프로세스 중심인 판은 ERP를 맨 앞에 두고 분석 순서를 더한다
  const erpFirst = variant === 'anesi';
  useEffect(() => { document.title = v ? `민사빈 | ${v.company} ${v.position}` : '민사빈 | AX Developer'; }, [v]);

  useEffect(() => {
    // AX routes mount after the browser's initial fragment navigation.
    const hash = window.location.hash;
    const section = document.getElementById(hash.slice(1));
    if (!section) return;
    const images = Array.from(document.querySelectorAll<HTMLImageElement>('.ax-project-content img'));
    Promise.allSettled([document.fonts.ready, ...images.map(image => image.decode())]).then(() => {
      if (section.isConnected && window.location.hash === hash && window.scrollY === 0) {
        section.scrollIntoView({behavior: 'instant'});
      }
    });
  }, []);

  const moaSection = (
    <section className="axb-case axb-moa" id="moa">
      <div className="axb-wrap">
        <header className="axb-case-head">
          <div><h2>자료를 정리해 주는<br />AI 챗봇 MOA</h2><p className="axb-state">개인 프로젝트 · 기획·구현·배포 · Next.js · TypeScript · IndexedDB · Better Auth · PostgreSQL · OpenAI API</p>
            {dev && <p className="axb-links"><a href="https://github.com/sabin1108/file_moa" target="_blank" rel="noreferrer">GitHub ↗</a></p>}</div>
          <p>흩어진 자료를 찾아 근거와 함께 답하고, AI가 제안한 폴더 정리안을 <b>사용자가 확인하고 승인해야</b> 파일을 옮기는 웹 서비스입니다. 요청 → 정리안 검토 → 승인 후 실행으로 나누고, 덮어쓸 때는 복구 사본을 먼저 보관합니다.{dev && ' 단계는 URL에, 입력과 계획은 IndexedDB에 남겨 새로고침 뒤에도 이어 갑니다.'}</p>
        </header>
        <div className="axb-moa-body">
          {dev ? <dl className="axb-moa-facts">
            <div><dt>기다리는 시간</dt><dd>설정 표시 정보는 Next.js Data Cache, 같은 PDF 본문은 IndexedDB에서 재사용 · 설정 준비 <b className="hl">1.541초 → 0.675초</b>, 24쪽 PDF 본문 처리 <b className="hl">103.75ms → 1.25ms</b></dd></div>
            <div><dt>비동기 처리</dt><dd>취소한 요청의 늦은 응답이 완료 화면을 띄우던 문제 · 화면 반영과 저장 직전에 <b>지금 요청인지·취소됐는지</b> 다시 확인</dd></div>
            <div><dt>AI 결과 검증</dt><dd>개발 문서 398개를 10개 영역·38개 주제로 나누며 AI 제안을 원문과 대조 · <b className="hl">335개 중 27개</b> 오분류를 고침</dd></div>
          </dl> : <dl className="axb-moa-facts">
            <div><dt>AI 결과 검증</dt><dd>개발 문서 398개를 10개 업무 영역·38개 주제로 분류하며 AI가 낸 분류 335건을 원문과 하나씩 대조해, <b className="hl">틀린 27건</b>을 고쳤습니다.</dd></div>
            <div><dt>원본 보호</dt><dd>다른 프로그램에서 바뀐 파일을 덮어쓰지 않도록 저장 직후 다시 읽어 비교 · <b className="hl">관련 검사 58개 통과</b></dd></div>
            <div><dt>기다리는 시간</dt><dd>설정 정보를 저장해 두고 다시 써서 준비 시간 단축 · <b className="hl">1.541초 → 0.675초</b></dd></div>
          </dl>}
          <WorkScreen title="MOA · 받은 자료" note="가상 자료 · 저절로 재생" scenes={moaScenes} tall interval={3600} />
        </div>
        {cssharing && <div className="axb-tools">
          <article><h3>한 요청의 사용량은 한 번만 기록</h3><p>OpenAI API 요청별로 모델과 토큰 사용량을 기록했습니다. PostgreSQL에서 작업 공간 ID와 요청 ID를 묶어 고유 제약을 걸었습니다. 같은 작업 공간에서 요청 ID가 같으면 두 번째 기록은 저장되지 않습니다.</p></article>
          <article><h3>현재 작업 공간의 최근 50건 조회</h3><p>Prisma로 작업 공간을 먼저 한정하고 생성 시각의 내림차순으로 최근 50건을 조회합니다. 이 조회 조건과 정렬 순서에 맞춰 작업 공간 ID와 생성 시각에 복합 인덱스를 만들었습니다.</p></article>
        </div>}
        {dev && <div className="axb-issues">
          <h3 className="axb-issues-title">만들며 부딪힌 문제</h3>
          <Pair title="같은 설정과 PDF를 매번 다시 읽었습니다"
            intro="채팅을 열 때마다 설정 표시 정보를 다시 불러오고, 같은 PDF도 질문할 때마다 본문을 다시 추출했습니다. 바뀌지 않는 값을 매번 새로 만들고 있었습니다."
            was={{title: '요청마다 새로 준비', cap: '반복 측정 중앙값입니다.', body: <pre className="axb-pre">{'설정 준비        '}<span className="bad">1.541초</span>{'\n24쪽 PDF 본문    '}<span className="bad">103.75ms</span>{'\n'}<span className="bad">→ 같은 값을 매번 다시 계산</span></pre>}}
            now={{title: '바뀌지 않는 값은 재사용', cap: '설정 표시 정보는 Next.js Data Cache에 두고, 원본과 추출 조건이 같은 PDF 본문은 IndexedDB에서 꺼냅니다. 원본이 바뀌면 다시 추출합니다.',
              body: <pre className="axb-pre dark">{'설정 준비        '}<span className="ok">0.675초</span>{'\n24쪽 PDF 본문    '}<span className="ok">1.25ms</span>{'\n'}<span className="dim">원본·추출 조건이 같을 때만 재사용</span></pre>}} />
          <Pair title="취소한 요청의 늦은 응답이 완료 화면을 띄웠습니다"
            intro="요청을 취소했는데, 이미 출발한 응답이 늦게 도착해 완료 화면으로 바뀌었습니다. 중단 요청만으로는 이미 받은 응답을 막지 못했습니다."
            was={{title: '응답이 오면 그대로 반영', cap: '취소 뒤에도 늦은 결과가 화면과 저장에 들어갔습니다.', body: <pre className="axb-pre">{'요청 A  시작\n요청 A  취소\n'}<span className="bad">{'응답 A  도착 → 완료 화면'}</span></pre>}}
            now={{title: '반영·저장 직전에 다시 확인', cap: 'AbortController로 중단을 요청하고, 화면 반영과 저장 직전에 지금 요청인지와 취소 여부를 다시 확인합니다. 저장 전후 취소를 각각 재현해 확인했습니다.',
              body: <pre className="axb-pre dark">{'응답 A  도착\n'}<span className="dim">{'현재 요청? 아니오 · 취소됨? 예'}</span>{'\n'}<span className="ok">{'→ 반영하지 않음'}</span>{'\n'}<span className="ok">{'이미 끝난 정상 저장은 유지'}</span></pre>}} />
        </div>}
      </div>
    </section>
  );

  const erpSection = SHOW_ERP && (!v || focused || tailored) && (
    <section className="axb-case" id="erp">
      <div className="axb-wrap ax-project-content">
        <header className="axb-case-head"><div><h2>ERP 자재관리<br />자동화 프로그램</h2><p className="axb-state">개인 · 개발 중 · Python · openpyxl · Excel · Windows OCR{erpFirst && ' · Codex CLI'}</p></div><p>{erpFirst ? '화장품 제조사의 자재 업무입니다. 거래명세서를 보며 엑셀과 ERP에 수량을 옮기고, 처방을 곱해 발주량을 계산하던 일을 업무 단계부터 다시 나눴습니다.' : '거래명세서를 보며 엑셀과 ERP에 수량을 옮기던 일을 줄이기 위해 만들었습니다. 재고·처방 엑셀과 증빙을 연결해 재고를 반영하고, 생산계획에 맞춘 발주 검토본과 오류 점검표를 만듭니다.'}</p></header>
        <div className="axb-case-dots">
          <Dots n={9} keep={1} />
          <p><span className="hl">수작업 60~90분 → 검토 포함 약 10분</span> · <span style={{whiteSpace: 'nowrap'}}><span className="hl">1회 약 50~80분 절약</span> (약 83~89% 단축)</span></p>
        </div>
        <p className="module-note">거래처에서 받은 파일이 많을 때, 15년 경력의 담당자가 같은 분량을 처리하는 데 걸린 시간입니다. 자동화 후에는 원본과 점검표를 대조하는 일이 남았습니다. (점 1개당 10분, 수작업 90분 기준)</p>
        {erpFirst && <>
          <h3 className="axb-issues-title">업무 분석 · 어디서 시간이 들고 틀리는가</h3>
          <dl className="axb-moa-facts">
            <div><dt>증빙 입력</dt><dd>명세서·출고증·환입증을 하나씩 옮겨 적어 빠지거나 두 번 들어갔습니다. → <b>날짜별 열에 자동으로 입력하고, 같은 파일을 두 번 넣거나 기존 값과 다르면 멈춥니다.</b></dd></div>
            <div><dt>품목 찾기</dt><dd>거래처마다 같은 자재의 코드와 이름이 다릅니다. → <b>코드와 이름을 각각 조회하고, 서로 다른 품목이면 넣지 않고 이유를 남깁니다.</b></dd></div>
            <div><dt>발주량 계산</dt><dd>처방을 하나씩 곱하고 더하다 계산 실수와 빠진 자재가 생겼습니다. → <b>생산계획 × 처방량을 자재별로 합산하고 재고를 빼서 계산한 뒤 다시 검산합니다.</b></dd></div>
            <div><dt>발주 수량 확인</dt><dd>‘0’ 하나를 더 치면 100개가 1,000개가 됩니다. → <b>필요한 양의 3배 이상이면 노란색으로 표시합니다.</b></dd></div>
            <div><dt>발주서 작성</dt><dd>업체별로 다시 나눠 적었습니다. → <b>업체별 발주서 초안과 점검표를 한 번에 만듭니다.</b></dd></div>
          </dl>
          <h3 className="axb-issues-title">재설계 · AI, 프로그램, 사람의 역할</h3>
          <div className="axb-tools module-three">
            <article><h3>AI가 읽기</h3><p>사진 명세서를 Codex가 읽어 입력 초안을 만듭니다. 사진마다 외부 전송 동의를 받고, 원하지 않으면 PC 안에서 글자를 읽습니다.</p></article>
            <article><h3>프로그램이 계산</h3><p>품목 대조, 재고 반영, 발주량 계산은 정해진 규칙으로만 처리합니다. 없는 값은 채우지 않고 비워 둡니다.</p></article>
            <article><h3>사람이 결정</h3><p>AI가 읽은 값은 원본과 대조한 뒤 저장합니다. 발주서는 자동으로 보내지 않고 담당자가 확인해 보냅니다.</p></article>
          </div>
          <p className="module-note">코드를 먼저 믿고 맞추면 다른 품목에 수량이 들어갈 수 있는 것을 확인해, 대조 기준과 계산은 AI에게 맡기지 않고 코드로 고정했습니다.</p>
          <h3 className="axb-issues-title">구현 · 사용한 기술과 맡긴 일</h3>
          <dl className="axb-moa-facts">
            <div><dt>Python · openpyxl</dt><dd>증빙 읽기, 품목 대조, 발주량 계산, 업체별 파일 생성</dd></div>
            <div><dt>Excel 파일 처리</dt><dd>현업이 쓰던 양식 그대로, 수식·서식·그림을 건드리지 않고 값만 입력</dd></div>
            <div><dt>Codex CLI</dt><dd>사진 명세서 판독. 파일 수정 없이 읽기만 허용하고, 정해진 항목으로만 결과를 받음</dd></div>
            <div><dt>Windows OCR</dt><dd>외부 전송 없이 PC에서 사진의 글자 읽기</dd></div>
            <div><dt>HTML · JavaScript</dt><dd>파일 선택, 사진 대조, 실행 기록을 확인하는 화면</dd></div>
            <div><dt>PyInstaller</dt><dd>Python 설치 없이 켜는 실행 파일. 화면을 따라 하는 사용법을 함께 만듦</dd></div>
          </dl>
        </>}
        <div dangerouslySetInnerHTML={{__html: erpContent}} />
      </div>
    </section>
  );

  return (
    <div className="axb" id="top">
      <a className="axb-skip" href="#main">본문으로 건너뛰기</a>
      <header className="axb-bar">
        <div className="axb-wrap">
          <a className="axb-brand" href="#top">{dev ? '민사빈 · Front-End' : '민사빈 · AX'}</a>
          {dev ? <nav aria-label="목차">
            <a href="#workhelper">WorkHelper</a><a href="#moa">MOA</a><a href="#way">AI와 개발</a><a href="#automation">자동화</a><a href="#contact">연락처</a>
          </nav> : <nav aria-label="목차">
            {erpFirst && <a href="#erp">ERP</a>}<a href="#week">시간 절약</a>{!erpFirst && (!v || focused || tailored) && <a href="#erp">ERP</a>}{showTeam && <a href="#workhelper">WorkHelper</a>}{(!v || tailored) && <a href="#mail">자동화 관리</a>}<a href="#way">일하는 방식</a>{!netform && <a href="#moa">MOA</a>}
          </nav>}
          <a className="axb-cta" href={v?.resume ?? documents + '민사빈_AX_이력서.pdf'} download>이력서 PDF <ArrowDown size={14} aria-hidden="true" /></a>
        </div>
      </header>

      <main id="main">
        {/* 소개 */}
        <section className="axb-wrap axb-intro" id="about">
          <div>
            <p className="axb-role">AX Developer · 업무 자동화</p>
            <h1>민사빈</h1>
          </div>
          <div className="axb-intro-copy">
            <p className="axb-lead">{v ? v.lead : '매일 반복하던 일을 찾아 AI로 다시 짜고, 사람이 확인할 곳을 남겨 매일 돌아가게 만듭니다.'}</p>
            <p>소프트웨어융합학과를 졸업하고 LG CNS AM Inspire Camp 7기에서 공부하고 있습니다. {erpFirst ? '' : showTeam
              ? '7명이 함께 만든 사내 업무 도우미 WorkHelper에서 React 프론트를 맡아, 규정을 출처와 함께 답하는 RAG·Tool AI와 Spring Boot 백엔드를 화면에 연결했습니다.'
              : 'React와 Next.js로 자료를 정리해 주는 AI 서비스 MOA를 만들며 Codex에 작업 규칙과 완료 기준을 넘기는 방법을 익혔습니다.'}</p>
            {erpFirst ? <p>담당자가 일하는 순서를 먼저 확인합니다. 반복은 프로그램에, 읽기와 초안은 AI에 맡기고, 결정은 사람이 합니다.</p>
              : dev
              ? <p>문제가 생기면 먼저 같은 조건으로 재현하고, 요청·응답과 데이터를 따라가 원인을 찾습니다. 고친 뒤에는 같은 조건으로 다시 재서 확인하고, 반복되는 확인과 일은 스크립트·규칙·skill로 남겨 다음에도 쓰게 합니다.</p>
              : cssharing ? <p>개인 프로젝트 MOA에서는 OpenAI API로 문서 정리안을 만들고, PostgreSQL에 요청별 토큰 사용량을 기록했습니다. 매일 쓰는 학습 기록과 브리핑은 n8n으로 운영합니다.</p>
              : <p>엑셀 업무를 프로그램으로 옮기고, 사내 신청·조회 화면을 팀 API에 연결했습니다. 수업 정리는 n8n과 Codex로 바꿔 직접 씁니다. 확실한 조건은 규칙이, 판단은 AI가, 게시처럼 되돌리기 어려운 일은 제가 맡습니다.</p>}
          </div>
          {dev ? <dl className="axb-stack">
            <div><dt>프론트엔드</dt><dd>TypeScript, React, Next.js, Tailwind, URL 상태, 컴포넌트·훅 설계</dd></div>
            <div><dt>백엔드·데이터</dt><dd>Spring Boot·JPA(팀·교육), PostgreSQL, Prisma, MariaDB, PGvector</dd></div>
            <div><dt>AI</dt><dd>Spring AI(RAG·Tool), OpenAI API, Claude Code, Codex, MCP, 스킬, 훅</dd></div>
            <div><dt>검증·자동화</dt><dd>Vitest, Playwright, GitHub Actions, n8n, 규칙 검사기</dd></div>
          </dl> : <dl className="axb-stack">
            <div><dt>웹 개발</dt><dd>TypeScript, JavaScript, React, Next.js, Node.js</dd></div>
            <div><dt>데이터·배포</dt><dd>Prisma, PostgreSQL, Docker, Vercel</dd></div>
            <div><dt>업무 자동화</dt><dd>{erpFirst && 'Python, Excel, '}n8n, 브라우저 자동화, RSS·API 연동, Discord 웹훅</dd></div>
            <div><dt>AI 활용</dt><dd>Codex, Claude Code, OpenAI API, 하네스, 서브에이전트, MCP, 스킬, 훅, Orca</dd></div>
          </dl>}
          
        </section>

        {/* 개발판: 문제를 푸는 순서 */}
        {dev && <section className="axb-wrap axb-order">
          <h2>문제를 이렇게 풉니다</h2>
          <ol>
            <li><h3>같은 조건으로 재현</h3><p>“가끔 이상하다”로 두지 않고, 어떤 데이터와 순서에서 생기는지 다시 일으킵니다.</p><a href="#workhelper">다른 직원 명의로 재전송 →</a></li>
            <li><h3>요청·응답·데이터 추적</h3><p>화면에서 시작해 API 응답과 DB까지 따라가 어디서 어긋나는지 찾습니다.</p><a href="#workhelper">비어 있던 RAG →</a></li>
            <li><h3>고치고 다시 재기</h3><p>고친 뒤 같은 조건으로 다시 재서 숫자로 확인합니다. 감으로 끝내지 않습니다.</p><a href="#moa">MOA 1.541초 → 0.675초 →</a></li>
            <li><h3>스크립트·규칙으로 남기기</h3><p>반복되는 확인은 스크립트로, AI가 반복하는 실수는 규칙과 검사기로 옮깁니다.</p><a href="#automation">skill과 workflow →</a></li>
          </ol>
        </section>}

        {erpFirst && erpSection}

        {/* 학습 기록 · 채용 공고 · AI 소식 */}
        {!dev && <AxAutomationThree />}

        {/* 일하는 순서 */}
        {!dev && <section className="axb-wrap axb-order">
          <h2>불편에서 운영까지</h2>
          <ol>
            <li><h3>불편 찾기</h3><p>매일 손으로 반복하던 일과 걸리는 시간을 적습니다. 건당 시간 × 횟수가 큰 일부터 바꿉니다.</p><a href="#til">학습 기록 주 12시간 30분 →</a></li>
            <li><h3>역할 나누기</h3><p>확실한 조건은 규칙, 판단은 AI, 되돌리기 어려운 결정은 사람에게 둡니다.</p><a href="#jobs">공고 브리핑 →</a></li>
            <li><h3>매일 돌리기</h3><p>작게 완성해 실제 일정에 올리고, PC가 꺼져 놓친 실행도 따라잡게 합니다.</p><a href="#way">운영 구조 →</a></li>
            <li><h3>기록으로 고치기</h3><p>실행마다 시간과 오류를 남기고, 반복되는 문제는 검사와 테스트로 옮깁니다.</p><a href="#til">규칙 검사기 →</a></li>
          </ol>
        </section>}

        {!erpFirst && erpSection}

        {/* WorkHelper (팀 프로젝트) */}
        {showTeam && <section className="axb-case axb-moa" id="workhelper">
          <div className="axb-wrap">
            <header className="axb-case-head">
              <div><h2>사내 업무 도우미<br />WorkHelper</h2><p className="axb-state">LG CNS 팀 프로젝트 · 7명 · React · Spring Boot · Spring AI(RAG·Tool) · PGvector · Railway</p>
                <p className="axb-links">
                  <a className="primary" href="https://frontend-production-bf3c5a27.up.railway.app/demo" target="_blank" rel="noreferrer">데모 열기 ↗</a>
                  <a href="https://github.com/AM07Mini2-Team3/AM07_mini2_team3" target="_blank" rel="noreferrer">GitHub ↗</a>
                </p>
                <p className="axb-links-note">시연용 직원 계정으로 바로 로그인됩니다. 데모에서는 AI 답변이 일시적으로 제한될 수 있습니다.</p></div>
              <p>휴가·비품 신청과 관리자 승인, 사내 규정을 <b>출처와 함께</b> 답하는 AI 도우미, 업무 메모로 보고서·회의록 초안을 만드는 문서 자동화를 한 서비스로 묶었습니다. 저는 <b>화면의 기본 구조와 공통 부품, 로그인·계정 등록, 휴가·비품 신청, 관리자 승인 화면</b>을 맡았습니다.</p>
            </header>
            <div className="axb-case-dots">
              <div className="axb-dots" aria-hidden="true">{Array.from({length: 8}, (_, i) => <i key={i} className="keep" />)}</div>
              <p>팀 채팅 평가 <b className="hl">8/8 통과</b> · 규정 답변과 출처 5건, 답변 거절 2건, 업무 외 질문 안내 1건</p>
            </div>
            <div className="axb-moa-body">
              {dev ? <dl className="axb-moa-facts">
                <div><dt>RAG · 규정 답변</dt><dd>규정·복리후생 문서를 조항·FAQ 단위로 나눠 검색(상위 4개·유사도 0.35 이상) · “찾을 수 없음”만 하던 AI가 <b>조항 출처를 붙여 답하고</b>, 규정 밖 질문은 거절</dd></div>
                <div><dt>Tool · 내 데이터</dt><dd>내 연차·휴가·비품 현황은 Tool 3개가 DB에서 조회 · 직원 ID는 로그인 토큰에서만 꺼내 <b>본인 데이터만</b> 답변</dd></div>
                <div><dt>인증 · 토큰 재발급</dt><dd>401 → Refresh Token 재발급 → 재전송을 만들고, 로그인 세션 ID로 <b>이전 직원의 요청이 다음 직원 토큰으로 재전송되지 않게</b> 막음 (CodeRabbit Major 대응)</dd></div>
                <div><dt>관리자 달력</dt><dd>기간을 하루씩 펼치던 집계를 보이는 날짜·구간 비교로 바꿔, 9999년까지의 병가 1건이 만들던 <b>약 291만 개 날짜 항목</b>을 없앰 (CodeRabbit 보안 Major 대응)</dd></div>
                <div><dt>문서 자동화 (팀)</dt><dd>업무 메모로 보고서·회의록·공지 초안을 만들고 사람이 검토해 저장</dd></div>
              </dl> : <dl className="axb-moa-facts">
                <div><dt>화면 개발 · 7인 팀</dt><dd>팀은 <b>컴포넌트 67개로 화면 13개</b>를 구성했습니다. 저는 공통 컴포넌트와 로그인, 신청, 관리자 승인 화면을 맡았습니다.</dd></div>
                <div><dt>AI 연동 · 팀</dt><dd>규정 질문에는 관련 조항과 출처를 보여줍니다. 연차와 휴가·비품 신청 내역은 로그인한 직원의 정보만 조회합니다.</dd></div>
                <div><dt>API 테스트 자동화</dt><dd>API 38개 항목을 스크립트로 실행하고 결과 화면을 캡처해 문서에 붙입니다. 토큰·비밀번호·인증 코드는 가린 뒤 저장하고, 실제 값이 남아 있으면 저장을 멈춥니다. <b className="hl">38개 항목 통과</b></dd></div>
              </dl>}
              <WorkScreen title="WorkHelper · AI 도우미와 신청" note="시연 데이터 · 저절로 재생" scenes={whScenes} interval={3600} />
            </div>
            {(!v || focused || tailored) && (
              <section id="workhelper-tests" className="ax-project-content" aria-labelledby="wh-tests-title">
                <h3 id="wh-tests-title" className="axb-issues-title">RAG·Tool 연동 검증</h3>
                <p className="module-note">채팅 평가 8문항과 별도로, 팀은 질문 6개에 대한 답변과 서버 로그를 대조해 규정 검색과 개인별 업무 조회가 어떻게 실행됐는지 확인했습니다.</p>
                <div className="axb-tools module-three">
                  <article><h3>API 요청 6건 모두 성공</h3><p>로컬 환경에서 질문 6개에 답하는 데 한 건당 평균 4.42초가 걸렸습니다.</p></article>
                  <article><h3>Tool 호출 5회 모두 성공</h3><p>잔여 연차, 최근 휴가 신청, 비품 신청을 조회했습니다. 다른 직원의 연봉을 묻자 Tool을 호출하지 않고 답변을 거절했습니다.</p></article>
                  <article><h3>답변 6개 중 5개 통과</h3><p>나머지 1개는 부분 통과였습니다. 휴가 시작일을 알려주지 않았는데도 신청 마감일을 수요일로 단정했습니다.</p></article>
                </div>
                <p className="module-note">팀 테스트 기준 · 2026년 12월 18일 로컬 환경 · AI 모듈 연동 명세서 8.2</p>
              </section>
            )}
            {cssharing && <div className="axb-tools">
              <article><h3>휴가는 5일인데 연차는 7일 차감됐습니다</h3><p>기간이 겹치는 두 신청을 차례로 승인해 문제를 재현하고 백엔드 담당자에게 순서를 공유했습니다. 팀원은 서버에서 승인 직전까지 기간을 확인하도록 수정했습니다. 저는 날짜를 고를 때 중복을 안내하고, 서버가 409를 반환하면 달력을 갱신해 겹치는 일정을 보여줬습니다.</p></article>
              <article><h3>API 테스트 38개 항목 자동화</h3><p>반복해서 확인하던 요청을 Node.js 스크립트로 실행하고 응답을 항목별 HTML로 만들어 Playwright로 캡처했습니다. 토큰과 비밀번호, 인증 코드를 가리고 실제 값이 남으면 저장을 중단했습니다.</p></article>
            </div>}
            <div className="ax-project-content" dangerouslySetInnerHTML={{__html: workhelperDetails}} />
            <div className="axb-issues">
              <h3 className="axb-issues-title">화면을 백엔드·AI와 연결하며 부딪힌 문제</h3>
              <Pair title="AI 도우미가 규정을 하나도 찾지 못했습니다"
                intro="배포한 화면에서 규정 질문을 해 보니 모두 ‘찾을 수 없습니다’로 답했습니다. 모델이나 프롬프트 문제처럼 보였지만, 실제로는 AI가 찾아볼 규정 문서가 한 건도 저장돼 있지 않았습니다."
                was={{title: '빈 벡터 DB에 질문', cap: '규정 질문 5개가 모두 같은 답이었습니다.', body: <pre className="axb-pre">{'Q 경조금은 얼마인가요?\n'}<span className="bad">{'A 규정에서 찾을 수 없습니다'}</span>{'\n\n저장된 규정 문서  '}<span className="bad">0건</span>{'\n'}<span className="bad">→ 근거가 없으니 AI가 거절</span></pre>}}
                now={{title: '문서 적재 후 조항 단위로 다시 적재', cap: '관리자 문서 등록 API로 규정 3개를 넣어 질문 5개가 답을 찾는 것을 확인했습니다. 팀원이 조항 단위 분할로 바꾼 뒤에는 다시 적재해 질문마다 출처를 확인했습니다.',
                  body: <pre className="axb-pre dark">{'POST /api/admin/documents  × 3\n취업규칙 22 · 비품관리 17 · 복리후생 20 조각\n'}<span className="ok">{'규정 질문    조항 출처와 함께 답'}</span>{'\n'}<span className="ok">{'규정 밖 질문   거절'}</span></pre>}} />
              <Pair title="이전 직원의 휴가 신청이 다음 직원 명의로 저장될 수 있었습니다"
                intro="토큰이 만료되면 401을 받고 Refresh Token으로 재발급한 뒤 요청을 다시 보내는 흐름을 만들었습니다. CodeRabbit 리뷰(Major)가 실패 경로를 짚었습니다. 401이 늦게 오는 사이 A가 로그아웃하고 B가 로그인하면, A의 신청에 B의 토큰이 붙어 다시 나갑니다. 늦게 온 재발급 응답이 로그아웃을 되돌리기도 했습니다."
                was={{title: '토큰이 바뀌었으면 재전송', cap: '토큰이 다르다는 것만으로 같은 세션에서 갱신됐다고 판단했습니다.', body: <pre className="axb-pre">{'A  휴가 신청 → 401 (늦게 도착)\nA  로그아웃\nB  로그인\n'}<span className="bad">{'A의 신청 + B의 토큰 → 재전송'}</span>{'\n'}<span className="bad">{'→ B 명의로 저장될 수 있음'}</span></pre>}}
                now={{title: '로그인 세션 ID로 세 번 확인', cap: '로그인마다 세션 ID(crypto 16바이트)를 만들고 요청에 기록합니다. 재발급 응답을 저장할 때, 401 뒤 재전송할 때, 토큰을 붙이기 직전에 같은 세션인지 다시 봅니다. 실제 백엔드로 응답 전 로그아웃과 같은 세션 재발급을 각각 확인했습니다. (세션 값은 예시)',
                  body: <pre className="axb-pre dark">{'보낸 로그인  a1f…  지금 로그인  9c2…\n'}<span className="err">로그인한 사람이 바뀌어 보내지 않음</span>{'\n'}<span className="ok">{'재발급 0회 · 네트워크 요청 0회'}</span>{'\n'}<span className="ok">{'같은 세션 재발급 → 재전송 그대로'}</span></pre>}} />
              <Pair title="병가 신청 하나로 관리자 승인 화면이 멈출 수 있었습니다"
                intro="관리자 승인 화면의 휴가 달력은 신청 기간을 하루씩 펼쳐 날짜별 인원을 셌습니다. CodeRabbit 보안 리뷰(Major)가 짚은 대로, 종료일 상한이 없던 병가를 9999-12-31까지 신청하면 관리자 브라우저가 이 기간을 모두 펼쳐야 했습니다."
                was={{title: '기간을 하루씩 펼쳐 집계', cap: '렌더링마다, 대기 행마다 다시 계산했습니다.', body: <pre className="axb-pre">{'병가 2027-01-01 ~ 9999-12-31\n'}<span className="bad">{'날짜 항목 약 291만 개 생성'}</span>{'\n'}<span className="bad">{'→ 관리자 화면이 멈출 수 있음'}</span></pre>}}
                now={{title: '보이는 날짜만, 구간끼리 비교', cap: '달력 집계는 화면에 보이는 날짜 구간으로 자르고, 같은 날 인원은 날짜를 펼치지 않고 구간끼리 비교합니다. 병가 기간은 백엔드의 최대 5일 기준과 같게 신청 폼에서도 막았습니다.',
                  body: <pre className="axb-pre dark">{'집계 범위  화면에 보이는 한 달\n겹침 계산  구간 비교 (펼치지 않음)\n'}<span className="ok">{'종료일이 아무리 멀어도 바로 계산'}</span>{'\n'}<span className="ok">{'병가 6일 이상 → 신청 전 안내'}</span></pre>}} />            </div>
          </div>
        </section>}

        {dev && moaSection}

        {!dev && <>
        {/* 메일과 자동화 상태 관리 */}
        {(!v || tailored) && <section className="axb-case" id="mail">
          <div className="axb-wrap">
            <header className="axb-case-head">
              <div><h2>메일과 자동화를<br />한곳에서 관리</h2><p className="axb-state">개인 프로젝트 · 2026.12 · n8n · IMAP · Discord · Claude Code</p></div>
              <p>자동화를 만들고 나니 잘 돌았는지 한 번에 볼 곳이 없었고, 지원 답장은 Gmail과 네이버로 나뉘어 왔습니다. <b>자동화의 상태와 확인할 메일</b>을 한 화면에서 보고, 문제가 생기면 Discord로 알려주게 했습니다.</p>
            </header>

            <div className="ax-project-content">
              <figure className="module-figure">
                <img src="/media/ax-projects/n8n-hub-automation.png" width={3200} height={864} loading="lazy" alt="자동화 화면. 자동화 세 개의 날짜별 정상·실패 기록 달력" />
                <figcaption><span>자동화 상태 · 날짜별 정상·실패 기록 (예시 데이터)</span></figcaption>
              </figure>
              <div className="axb-tools module-three">
                <article><h3>자동화 상태</h3><p>학습 기록, 공고 브리핑, AI 소식의 날짜별 결과와 단계마다 걸린 시간, 오류 기록을 한 화면에서 봅니다.</p></article>
                <article><h3>메일</h3><p>두 메일함의 지원 답장을 모으고 지원완료 같은 자동 알림은 따로 둡니다. 답장에서 원본 메일을 바로 엽니다.</p></article>
                <article><h3>알림</h3><p>어느 단계에서 왜 실패했는지, 어느 메일함이 끊겼는지, 실행 서버가 꺼졌는지를 Discord로 알립니다.</p></article>
              </div>
              <figure className="module-figure">
                <img src="/media/ax-projects/n8n-hub-home.png" width={3200} height={2192} loading="lazy" alt="자동화 허브 홈 화면. 확인할 답장, 다가오는 일정, 오늘 시간표, 추천 공고, AI 소식, 스크랩 마감이 한 화면에 있다" />
                <figcaption><span>홈 · 확인할 답장, 일정, 오늘 돌 자동화를 함께 봅니다 (예시 데이터)</span></figcaption>
              </figure>
              <p className="module-note">무엇을 확인할 답장으로 볼지와 화면 기준은 직접 정하고, 구현과 시험은 Claude Code에 맡겼습니다.</p>
            </div>
          </div>
        </section>}

        </>}

        {/* 일하는 방식 */}
        <section className="axb-case axb-way" id="way">
          <div className="axb-wrap">
            <header className="axb-case-head">
              <div><h2>{dev ? <>AI 에이전트와<br />개발하는 방식</> : 'AI와 일하는 방식'}</h2><p className="axb-state">하네스 · 스킬 · 서브에이전트 · MCP · 훅 · Orca</p></div>
              <p>{dev
                ? <>Claude Code·Codex로 구현할 때는 <b>완료 기준을 먼저 문서와 검사로</b> 남기고, 결과는 다른 에이전트의 검토와 테스트, 원문 대조로 제가 직접 확인합니다.</>
                : <>AI에 일을 맡길 때는 <b>무엇을 지켜야 하는지 먼저 문서와 검사로</b> 남깁니다. ERP·WorkHelper·자동화 개발에서 같은 방식을 썼습니다.</>}</p>
            </header>
            <div className="axb-tools">
              <article><h3>하네스 · AGENTS.md</h3><p>참고할 자료, 작성 규칙, 검사 순서를 적어 AI가 매번 같은 기준으로 일하게 합니다. 학습 기록은 재료 범위와 형식을, ERP는 재고·발주 계산과 확인 규칙을 연결했습니다.</p>
                <pre className="axb-pre">{'## 재료 수집과 규칙 검사\n- make: manifest를 만들고 그 재료만 쓴다\n- 재료가 없으면 지어내지 않는다\n- 저장 뒤 til-lint 실행, 오류는 한 번 고쳐 쓴다'}</pre></article>
              <article><h3>AI 답 형식 고정</h3><p>AI의 답을 정해진 형식으로만 받습니다. 날마다 답의 모양이 달라지지 않아 공고끼리 비교하고 그대로 디스코드에 보낼 수 있습니다.</p>
                <pre className="axb-pre">{'점수        100점 만점\n이유        3개까지\n부족한 점   2개까지\n보낼 이력서  AX 또는 프론트엔드'}</pre></article>
              <article><h3>실행기 · 토큰 · 줄 세우기</h3><p>n8n은 Docker에, Codex와 로그인된 브라우저가 필요한 작업은 PC의 실행기에 둡니다. 실행기는 PC 안에서만 열리고 토큰이 있어야 동작하며, AI·브라우저 단계는 하나씩 처리합니다.</p>
                <pre className="axb-pre">{'n8n (Docker)\n  └ PC 실행기에 요청 (비밀번호 확인)\n      └ Codex · 브라우저 · API\n          └ 디스코드 승인 → 게시 · 기록'}</pre></article>
              <article><h3>스킬 · 서브에이전트 · 독립 검토</h3><p>요구 정리, 화면 설계, 파일 보호, 코드 검토에 맞는 스킬을 골라 쓰고, 구현과 테스트를 서브에이전트에 나눠 맡깁니다. 구현 대화를 보지 않은 에이전트에게 따로 검토를 맡겨 빠진 조건을 찾았습니다.</p>
                <ul className="axb-facts"><li><b>훅</b>에이전트 시작·종료 이벤트를 모아 작업실 화면에 표시</li><li><b>Orca</b>기능마다 git worktree를 나눠 Codex와 Claude Code 결과를 비교해 합침</li><li><b>MCP</b>GitHub에서 커밋 검사 상태 확인</li></ul></article>
            </div>
          </div>
        </section>

        {!dev && !netform && moaSection}

        {/* 개발판: 자동화 요약 */}
        {dev && <section className="axb-case axb-way" id="automation">
          <div className="axb-wrap">
            <header className="axb-case-head">
              <div><h2>반복되는 일은<br />skill과 workflow로</h2><p className="axb-state">매일 운영 중 · n8n(Docker) · PC 실행기 · Codex · 규칙 검사기 · Discord</p></div>
              <p>제가 매일 하던 일 세 개를 자동화해 지금도 씁니다. 확실한 조건은 코드와 규칙이, 판단은 AI가, 게시처럼 되돌리기 어려운 일은 제가 맡습니다. AI가 반복하는 실수는 지시문을 늘리지 않고 <b>검사기와 테스트로</b> 옮겼습니다.</p>
            </header>
            <div className="axb-case-dots"><Dots n={195} keep={24} /><p>한 주 <b>32시간 30분</b> → <b className="me">3시간 55분</b> · 학습 기록, 공고 확인, AI 소식 정리를 손으로 하던 시간과 지금 확인에 쓰는 시간입니다</p></div>
            <div className="axb-tools">
              <article><h3>학습 기록 · 규칙 검사기</h3><p>재료는 그날 폴더와 메모 링크만 읽게 하고 Codex가 초안을 씁니다. 지시문에만 있던 형식 규칙을 Node.js 검사기로 옮겨, 위반하면 AI가 다시 쓰고 Velog 게시는 제가 승인합니다.</p>
                <ul className="axb-facts"><li><b>시간</b>한 주 12시간 30분 → 35분</li><li><b>품질</b>지난 글 18편 중 규칙 위반 12편 → 이후 0건</li></ul></article>
              <article><h3>공고 브리핑 · JSON 스키마</h3><p>브라우저 자동화로 모은 공고를 지역·경력·마감·지원 여부 규칙으로 먼저 거르고, 남은 공고만 AI가 정해진 JSON 형식으로 평가합니다. 공고마다 제외 사유를 남깁니다.</p>
                <ul className="axb-facts"><li><b>시간</b>한 주 12시간 30분 → 2시간 30분</li><li><b>추적</b>조용히 빠지던 공고를 제외 사유로 찾아 회사명 비교를 고침</li></ul></article>
              <article><h3>AI 소식 · 테스트로 고정</h3><p>RSS 11곳을 모아 주소의 추적값만 지우는 중복 제거를 테스트로 고정하고, Codex가 분류·요약해 Discord로 보냅니다. PC가 꺼져 놓친 실행은 로그인 때 따라잡습니다.</p>
                <ul className="axb-facts"><li><b>시간</b>한 주 7시간 30분 → 50분</li><li><b>복구</b>잘못 합쳐지던 기사 · 하루 후보 12건 → 40건</li></ul></article>
            </div>
            <p className="axb-links"><a href="/ax">운영 과정 자세히 보기 (AX 포트폴리오) →</a></p>
          </div>
        </section>}

        {/* 계산 */}
        {!dev && !focused && <section className="axb-wrap axb-team">
          <div>
            <h2>여러분 팀의 반복 업무도<br />같은 방법으로 셉니다</h2>
            <p>무엇부터 자동화할지는 건당 시간과 한 주 횟수로 정했습니다. 값을 바꿔 팀에서 반복되는 일을 넣어 보세요.</p>
          </div>
          <Calculator />
        </section>}

        <section className="axb-wrap axb-edu">
          <h2>학습과 연구</h2>
          <ul>
            <li>한경국립대학교 소프트웨어융합학과 졸업 · 학점 3.87 / 4.5</li>
            <li>LG CNS AM Inspire Camp 7기 교육 중 · 정보처리기사</li>
            <li>생성형 AI 기반 포트폴리오 요약 플랫폼 · 대한전자공학회논문지 제1저자 · 특허 출원(공동)</li>
            <li>BRIGHT MAKERS EXPO 2025 캡스톤디자인 경진대회 우수상</li>
            {dev && <li>Velog에 학습 노트 평일 매일 게시 · WorkHelper 발표 자료 제작</li>}
          </ul>
        </section>
      </main>

      <footer className="axb-foot" id="contact">
        <div className="axb-wrap"><h2>연락처</h2><a href={'mailto:' + contact}>{contact}</a><a href="https://github.com/sabin1108" target="_blank" rel="noreferrer">github.com/sabin1108</a><a href="#top">위로 ↑</a></div>
      </footer>
    </div>
  );
}
