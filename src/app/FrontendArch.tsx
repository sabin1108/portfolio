import {Bot, Database, FileText, Layers, ScanSearch, FolderOpen, HardDrive, Mail, ShieldUser, Store, UserRound} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import logos from './arch-logos.json';

// WorkHelper는 발표 자료의 아키텍처 슬라이드, MOA는 public/media/moa-architecture.svg의 구성이다.
type LogoName = keyof typeof logos;
type Mark = LogoName | LucideIcon;
type Item = {mark?: Mark; name: string; text: string};
type Box = {mark: Mark; title: string; port: string; items: Item[]; inner?: {mark: Mark; title: string; items: Item[]}; mine?: boolean};
type Link = {lines: string[]; both?: boolean};
type Out = {link: Link; mark: Mark; name: string; port: string; text: string; ai?: boolean};
type Diagram = {label: string; note: string; actors: {mark: Mark; name: string; text: string}[]; first: Link; front: Box; second: Link; back: Box; outs: Out[]};

const diagrams: Record<'workhelper' | 'moa', Diagram> = {
  workhelper: {
    label: 'WorkHelper 시스템 아키텍처',
    note: '브라우저는 /api만 호출하고 OpenAI 키와 DB는 서버 뒤에 있습니다. Spring AI는 별도 서버가 아니라 Backend 안의 라이브러리이고, 업무 데이터와 벡터 데이터는 DB를 나눴습니다. 포트는 로컬 기준입니다.',
    actors: [
      {mark: UserRound, name: '직원', text: '신청·조회, AI 질문'},
      {mark: ShieldUser, name: '관리자', text: '승인·반려, 공지 작성'},
    ],
    first: {lines: ['브라우저', 'HTTPS'], both: true},
    front: {mark: 'react', title: 'Frontend · React', port: ':3000 Vite · 배포는 nginx', mine: true, items: [
      {mark: FileText, name: 'Pages', text: '로그인·메인·휴가·비품·공지·승인·AI'},
      {mark: 'reactrouter', name: 'ProtectedRoute', text: '로그인·관리자 권한 확인'},
      {mark: Store, name: 'authStore', text: 'Zustand, 토큰은 탭 단위 sessionStorage'},
      {mark: 'axios', name: 'Axios client', text: 'Bearer 토큰 주입, 401이면 한 번만 재발급 후 재시도'},
      {mark: 'tailwindcss', name: '공통 컴포넌트', text: '아토믹 구조와 Tailwind 디자인 토큰'},
    ]},
    second: {lines: ['REST /api/**', 'JSON · Bearer JWT', '업로드는 multipart'], both: true},
    back: {mark: 'springboot', title: 'Backend · Spring Boot', port: ':8080 · Java 17', items: [
      {mark: 'springsecurity', name: 'Spring Security', text: 'JWT 필터로 직원 ID·권한 확인'},
      {mark: Layers, name: 'Controller · Service', text: '입력 검증, 트랜잭션과 업무 규칙'},
      {mark: Database, name: 'Repository', text: 'Spring Data JPA, DataSource 2개'},
    ], inner: {mark: 'spring', title: 'Spring AI', items: [
      {mark: Bot, name: 'ChatClient', text: '시스템 프롬프트, 규정 검색, @Tool'},
      {mark: ScanSearch, name: 'VectorStore', text: '문서 조각 저장과 유사도 검색'},
    ]}},
    outs: [
      {link: {lines: ['JPA', '저장 · 조회'], both: true}, mark: 'mariadb', name: 'MariaDB', port: ':3306', text: '직원·신청·공지·토큰'},
      {link: {lines: ['조각 저장', '유사도 검색'], both: true}, mark: 'postgresql', name: 'PGvector', port: ':5432', text: '규정 조각과 임베딩'},
      {link: {lines: ['프롬프트', '답변·임베딩'], both: true}, mark: 'openai', name: 'OpenAI', port: 'gpt-4o-mini', text: '키는 서버 환경변수만', ai: true},
      {link: {lines: ['HTTPS', '인증 코드']}, mark: Mail, name: '메일', port: 'Brevo API', text: '개발 환경은 Mailpit'},
    ],
  },
  moa: {
    label: 'MOA 시스템 아키텍처',
    note: '개인 프로젝트라 전 영역을 만들었습니다. 파일 처리는 브라우저에서, 인증과 AI 요청은 서버에서 합니다.',
    actors: [
      {mark: UserRound, name: '사용자', text: '요청, 검토, 승인'},
      {mark: FolderOpen, name: '로컬 폴더', text: '승인한 파일만 변경'},
    ],
    first: {lines: ['화면 조작', '파일 읽기·쓰기'], both: true},
    front: {mark: 'react', title: 'Frontend · React', port: '브라우저', mine: true, items: [
      {mark: 'nextdotjs', name: '화면', text: 'Next.js, 단계와 상태는 URL·Context'},
      {mark: 'typescript', name: 'TypeScript', text: '화면과 데이터 타입'},
      {mark: FolderOpen, name: '파일 처리', text: 'File System Access API'},
      {mark: FileText, name: '본문 추출', text: 'Web Workers, PDF.js'},
      {mark: HardDrive, name: 'IndexedDB', text: '추출 결과와 검토 초안'},
    ]},
    second: {lines: ['HTTPS', '요청 · 응답'], both: true},
    back: {mark: 'nextdotjs', title: 'Backend · Next.js', port: 'Vercel', mine: true, items: [
      {mark: 'vercel', name: 'API · Server Actions', text: '요청 처리와 모델 호출'},
      {mark: 'betterauth', name: 'Better Auth', text: '로그인 세션 확인'},
      {mark: 'prisma', name: 'Prisma', text: 'DB 접근'},
    ]},
    outs: [
      {link: {lines: ['서버에서 호출', '답변 · 계획'], both: true}, mark: 'openai', name: 'OpenAI', port: 'API', text: '답변과 정리 계획', ai: true},
      {link: {lines: ['SQL', '저장 · 조회'], both: true}, mark: 'supabase', name: 'PostgreSQL', port: 'Supabase', text: '계정·세션·앱 데이터'},
    ],
  },
};

function Logo({mark}: {mark?: Mark}) {
  if (!mark) return <span className="fe-logo fe-logo-dot" aria-hidden="true" />;
  if (typeof mark === 'string') {
    const {d, color} = logos[mark];
    return <span className="fe-logo" aria-hidden="true"><svg viewBox="0 0 24 24" fill={color}><path d={d} /></svg></span>;
  }
  const Icon = mark;
  return <span className="fe-logo" aria-hidden="true"><Icon size={16} /></span>;
}

function Items({items}: {items: Item[]}) {
  return <ul>{items.map(i => <li key={i.name}><Logo mark={i.mark} /><p><b>{i.name}</b> {i.text}</p></li>)}</ul>;
}

function Wire({lines, both}: Link) {
  return <div className={'fe-wire-link' + (both ? ' is-both' : '')}>
    <span>{lines.map(l => <span key={l}>{l}</span>)}</span>
    <i aria-hidden="true" />
  </div>;
}

function Node({box}: {box: Box}) {
  return <div className={'fe-box' + (box.mine ? ' is-mine' : '')}>
    {box.mine && <span className="fe-badge">담당</span>}
    <h4><Logo mark={box.mark} />{box.title}</h4>
    <small>{box.port}</small>
    <Items items={box.items} />
    {box.inner && <div className="fe-box-inner">
      <h5><Logo mark={box.inner.mark} />{box.inner.title}</h5>
      <Items items={box.inner.items} />
    </div>}
  </div>;
}

export default function FrontendArch({kind}: {kind: 'workhelper' | 'moa'}) {
  const d = diagrams[kind];
  return <>
    <h3 className="ax-subhead">시스템 아키텍처</h3>
    <figure className="fe-arch" aria-label={d.label}>
      <div className="fe-arch-body">
        <div className="fe-actors">{d.actors.map(a => <div key={a.name}><Logo mark={a.mark} /><b>{a.name}</b><small>{a.text}</small></div>)}</div>
        <Wire {...d.first} />
        <Node box={d.front} />
        <Wire {...d.second} />
        <Node box={d.back} />
        <div className="fe-outs">{d.outs.map(o => <div key={o.name} className="fe-out">
          <Wire {...o.link} />
          <div className={'fe-box fe-box-out' + (o.ai ? ' is-ai' : '')}>
            <h4><Logo mark={o.mark} />{o.name}</h4>
            <small>{o.port}</small>
            <p>{o.text}</p>
          </div>
        </div>)}</div>
      </div>
      <figcaption className="fe-note">{d.note}</figcaption>
    </figure>
  </>;
}
