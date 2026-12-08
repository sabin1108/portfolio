import {ArrowDown, ArrowUpRight} from 'lucide-react';
import {useEffect, useState} from 'react';
import '../styles/ax-web.css';
import '../styles/inbody-web.css';

type Page = {id: string; title: string; html: string};
type DocumentEntry = {pdf: string; pages: Page[]};
type Manifest = {
  profile: {name: string; email: string};
  documents: {portfolio: DocumentEntry; resume?: DocumentEntry};
};
type AxContent = {
  kind: 'portfolio';
  profile: Manifest['profile'];
  portfolio: DocumentEntry;
  headline: string;
  summary: string[];
  metrics: {label: string; value: string}[];
} | {
  kind: 'resume';
  profile: Manifest['profile'];
  resume: DocumentEntry;
};

const companies = {
  inbody: {name: '인바디', path: '/InBody', role: 'AX 기획 및 개발'},
  teamjcurve: {name: '팀제이커브', path: '/TeamJCurve', role: 'AX 프로젝트 매니저'},
  mplayground: {name: '엠플레이그라운드', path: '/MPlayground', role: 'AX 프로젝트 담당자'},
};
type Company = keyof typeof companies;
const reviewImage = '/documents/ax/media/moa-review-browser.png';
const inBodySectionIds = ['project', 'architecture', 'workflow', 'document-results', 'results', 'codex', 'validation', 'retrospective'];

function isDocumentEntry(value: unknown, documentPath: string): value is DocumentEntry {
  if (!value || typeof value !== 'object') return false;
  const document = value as Partial<DocumentEntry>;
  return typeof document.pdf === 'string'
    && document.pdf.startsWith(documentPath)
    && document.pdf.endsWith('.pdf')
    && Array.isArray(document.pages)
    && document.pages.length > 0
    && document.pages.every(page => page && typeof page.id === 'string'
      && typeof page.title === 'string' && typeof page.html === 'string');
}

function readContent(manifest: Partial<Manifest>, documentPath: string, resumeOnly: boolean, sectionIds: string[]): AxContent {
  const {profile, documents} = manifest;
  if (typeof profile?.name !== 'string' || typeof profile?.email !== 'string') {
    throw new Error('Invalid AX profile');
  }
  if (resumeOnly) {
    const resume = documents?.resume;
    if (!isDocumentEntry(resume, documentPath)) throw new Error('Invalid AX resume');
    return {kind: 'resume', profile, resume};
  }
  const portfolio = documents?.portfolio;
  if (!isDocumentEntry(portfolio, documentPath)) throw new Error('Invalid AX portfolio');

  // The same-origin manifest contains our authored web markup.
  const parser = new DOMParser();
  const [cover, ...details] = portfolio.pages;
  const coverMarkup = parser.parseFromString(cover.html, 'text/html');
  const summary = [...coverMarkup.querySelectorAll('.inbody-items > .panel > p')]
    .map(p => p.textContent?.trim() || '').filter(Boolean);
  const metricValues = [...coverMarkup.querySelectorAll('.inbody-cover-metrics td')];
  const metrics = [...coverMarkup.querySelectorAll('.inbody-cover-metrics th')].flatMap((heading, i) => {
    const label = heading.textContent?.trim();
    const value = metricValues[i]?.textContent?.trim();
    return label && value ? [{label, value}] : [];
  });
  const pages = details.map((page, index) => {
    const id = sectionIds[index] ?? page.id;
    const document = parser.parseFromString(page.html, 'text/html');
    const content = document.querySelector('.ax-content');
    if (!content) throw new Error('Invalid AX section');
    content.querySelectorAll('h2').forEach(heading => {
      const subheading = document.createElement('h3');
      subheading.append(...heading.childNodes);
      heading.replaceWith(subheading);
    });
    const previousTitle = content.querySelector('h1');
    const title = document.createElement('h2');
    title.id = `${id}-title`;
    title.textContent = page.title;
    previousTitle?.remove();
    content.prepend(title);
    content.querySelectorAll('img').forEach(image => {
      image.loading = 'lazy';
      image.decoding = 'async';
    });
    return {id, title: page.title, html: content.innerHTML};
  });

  return {kind: 'portfolio', profile, portfolio: {...portfolio, pages}, headline: cover.title, summary, metrics};
}

export default function CompanyAxPortfolio({company, resumeOnly}: {company: Company; resumeOnly: boolean}) {
  const [data, setData] = useState<AxContent>();
  const [hasError, setHasError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const {name, path, role} = companies[company];
  const documentPath = `/documents/applications/${company}/`;

  useEffect(() => {
    document.title = `${name} ${resumeOnly ? '이력서' : 'AX 포트폴리오'} | 민사빈`;
    const controller = new AbortController();
    fetch(`${documentPath}manifest.json`, {signal: controller.signal})
      .then(response => {
        if (!response.ok) throw new Error('AX portfolio unavailable');
        return response.json();
      })
      .then(manifest => readContent(manifest, documentPath, resumeOnly, company === 'inbody' ? inBodySectionIds : []))
      .then(content => {
        if (!controller.signal.aborted) setData(content);
      })
      .catch(() => {
        if (!controller.signal.aborted) setHasError(true);
      });
    return () => controller.abort();
  }, [attempt, company, documentPath, name, resumeOnly]);

  useEffect(() => {
    if (data?.kind !== 'portfolio') return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, [data]);

  if (!data) {
    return <div className="ax-web ax-site inbody-web"><main className="ax-wrap ax-section">
      {hasError
        ? <><h1>{name} 문서를 불러오지 못했습니다</h1><button className="ax-action" type="button" onClick={() => {
            setHasError(false);
            setAttempt(value => value + 1);
          }}>다시 불러오기</button></>
        : <p role="status">{name} {resumeOnly ? '이력서를' : '포트폴리오를'} 불러오고 있습니다.</p>}
    </main></div>;
  }

  if (data.kind === 'resume') {
    const {profile, resume} = data;
    return <div className="ax-web ax-site inbody-web">
      <a className="ax-skip" href="#resume">본문으로 건너뛰기</a>
      <header className="ax-header">
        <div className="ax-wrap ax-header-inner">
          <a className="ax-brand" href={path}>{profile.name} 포트폴리오</a>
          <a className="ax-action ax-action-solid ax-header-download" href={resume.pdf} download>
            이력서 PDF <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
      </header>
      <main className="ax-wrap ax-section inbody-web-resume" id="resume" aria-labelledby="resume-title">
        <h1 id="resume-title">{name} 이력서</h1>
        <div className="inbody-web-resume-body">
          {resume.pages.map(({id, html}) => <div key={id} dangerouslySetInnerHTML={{__html: html}} />)}
        </div>
      </main>
    </div>;
  }

  const {profile, portfolio, headline, summary, metrics} = data;
  return <div className="ax-web ax-site inbody-web" id="top">
    <a className="ax-skip" href="#ax-main">본문으로 건너뛰기</a>
    <header className="ax-header">
      <div className="ax-wrap ax-header-inner">
        <a className="ax-brand" href="#top">{profile.name}</a>
        <nav aria-label={`${name} 포트폴리오 목차`}>
          <a href="#project">프로젝트</a>
          <a href="#results">성과</a>
          {company === 'mplayground' && <a href="#qa">QA</a>}
          <a href="#codex">Codex</a>
          {company === 'teamjcurve' && <a href="#tools">작은 도구</a>}
          {company === 'inbody' && <a href="#retrospective">회고</a>}
        </nav>
        <a className="ax-action ax-action-solid ax-header-download" href={portfolio.pdf} download>
          포트폴리오 PDF <ArrowDown size={16} aria-hidden="true" />
        </a>
      </div>
    </header>

    <main id="ax-main">
      <div className="ax-wrap ax-hero">
        <div className="ax-intro">
          <div className="ax-hero-introduction">
            <p className="inbody-web-context">{name} {role} 지원</p>
            <h1>{headline}</h1>
            <div className="ax-hero-copy">{summary.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
            <div className="ax-actions ax-hero-demo">
              <a className="ax-action ax-action-solid" href="#project">프로젝트 보기</a>
              {company === 'mplayground' && <a className="ax-action" href={`${path}/resume`}>이력서 보기</a>}
            </div>
          </div>
          <a className="ax-image-button ax-hero-visual" href={reviewImage} target="_blank" rel="noopener noreferrer">
            <img src={reviewImage} width={1440} height={1023} alt="모아에서 정리 전후의 폴더를 비교하는 화면" />
            <span className="ax-hero-visual-caption">MOA 정리안 검토 화면 <ArrowUpRight size={16} aria-hidden="true" /></span>
          </a>
        </div>

        <dl className="ax-hero-skills inbody-web-metrics" aria-label="주요 결과">
          {metrics.map(({label, value}) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>

      <div className="inbody-web-cases">
        {portfolio.pages.map(({id, html}) => <section key={id} id={id} aria-labelledby={`${id}-title`} className="ax-wrap ax-section inbody-web-case">
          <div className="document-sheet"><div className="ax-sheet inbody-portfolio-sheet" dangerouslySetInnerHTML={{__html: html}} /></div>
        </section>)}
      </div>

    </main>

    <footer className="ax-footer">
      <div className="ax-wrap">
        <h2 className="ax-display-title">연락처</h2>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href="#top">위로 이동 ↑</a>
      </div>
    </footer>
  </div>;
}
