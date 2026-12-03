import {ArrowDown, ArrowUpRight} from 'lucide-react';
import {useEffect, useState} from 'react';
import '../styles/ax-web.css';
import '../styles/inbody-web.css';

type Page = {id: string; title: string; html: string};
type DocumentEntry = {pdf: string; pages: Page[]};
type Manifest = {
  profile: {name: string; email: string};
  documents: {portfolio: DocumentEntry; resume: DocumentEntry};
};
type InBodyContent = {
  profile: Manifest['profile'];
  portfolio: DocumentEntry;
  resume: DocumentEntry;
  headline: string;
  summary: string[];
  metrics: {label: string; value: string}[];
};

const documentPath = '/documents/applications/inbody/';
const reviewImage = '/documents/ax/media/moa-review-browser.png';
const sectionIds = ['project', 'architecture', 'workflow', 'document-results', 'results', 'codex', 'validation', 'retrospective'];

function isDocumentEntry(value: unknown): value is DocumentEntry {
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

function readContent(manifest: Partial<Manifest>): InBodyContent {
  const portfolio = manifest.documents?.portfolio;
  const resume = manifest.documents?.resume;
  if (!isDocumentEntry(portfolio) || !isDocumentEntry(resume)
    || typeof manifest.profile?.name !== 'string' || typeof manifest.profile?.email !== 'string') {
    throw new Error('Invalid InBody portfolio manifest');
  }

  // The same-origin manifest contains our authored markup for the web portfolio and resume.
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
    if (!content) throw new Error('Invalid InBody section');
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

  return {profile: manifest.profile, portfolio: {...portfolio, pages}, resume, headline: cover.title, summary, metrics};
}

export default function InBodyPortfolio() {
  const [data, setData] = useState<InBodyContent>();
  const [hasError, setHasError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    document.title = '인바디 AX 포트폴리오와 이력서 | 민사빈';
    const controller = new AbortController();
    fetch(`${documentPath}manifest.json`, {signal: controller.signal})
      .then(response => {
        if (!response.ok) throw new Error('InBody portfolio unavailable');
        return response.json();
      })
      .then(readContent)
      .then(content => {
        if (!controller.signal.aborted) setData(content);
      })
      .catch(() => {
        if (!controller.signal.aborted) setHasError(true);
      });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    if (!data) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, [data]);

  if (!data) {
    return <div className="ax-web ax-site inbody-web"><main className="ax-wrap ax-section">
      {hasError
        ? <><h1>인바디 문서를 불러오지 못했습니다</h1><button className="ax-action" type="button" onClick={() => {
            setHasError(false);
            setAttempt(value => value + 1);
          }}>다시 불러오기</button></>
        : <p role="status">인바디 포트폴리오를 불러오고 있습니다.</p>}
    </main></div>;
  }

  const {profile, portfolio, resume, headline, summary, metrics} = data;
  return <div className="ax-web ax-site inbody-web" id="top">
    <a className="ax-skip" href="#inbody-main">본문으로 건너뛰기</a>
    <header className="ax-header">
      <div className="ax-wrap ax-header-inner">
        <a className="ax-brand" href="#top">{profile.name}</a>
        <nav aria-label="인바디 포트폴리오 목차">
          <a href="#project">프로젝트</a>
          <a href="#results">성과</a>
          <a href="#codex">Codex</a>
          <a href="#retrospective">회고</a>
          <a href="#resume">이력서</a>
        </nav>
        <a className="ax-action ax-action-solid ax-header-download" href={portfolio.pdf} download>
          포트폴리오 PDF <ArrowDown size={16} aria-hidden="true" />
        </a>
      </div>
    </header>

    <main id="inbody-main">
      <div className="ax-wrap ax-hero">
        <div className="ax-intro">
          <div className="ax-hero-introduction">
            <p className="inbody-web-context">인바디 AX 기획 및 개발 지원</p>
            <h1>{headline}</h1>
            <div className="ax-hero-copy">{summary.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
            <div className="ax-actions ax-hero-demo">
              <a className="ax-action ax-action-solid" href="#project">프로젝트 보기</a>
              <a className="ax-action" href="#resume">웹 이력서 보기</a>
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

      <section className="ax-wrap ax-section inbody-web-resume" id="resume" aria-labelledby="resume-title">
        <div className="ax-section-heading">
          <h2 id="resume-title">인바디 이력서</h2>
          <a className="ax-action ax-action-solid" href={resume.pdf} download>이력서 PDF <ArrowDown size={16} aria-hidden="true" /></a>
        </div>
        <div className="inbody-web-resume-body">
          {resume.pages.map(({id, html}) => <div key={id} dangerouslySetInnerHTML={{__html: html}} />)}
        </div>
      </section>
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
