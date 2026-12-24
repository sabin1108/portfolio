import type {CSSProperties, ReactNode} from 'react';
import '../styles/ax-three.css';

/* 학습 기록 · 채용 공고 · AI 소식: 줄어든 시간과 세 단계를 한 구역에서 본다. 화면 속 내용은 예시 */

type Flow = {id: string; name: string; sub: string; save: string; before: string; after: string; left: string;
  steps: [string, ReactNode][]};

const flows: Flow[] = [
  {id: 'til', name: '학습 기록', sub: '평일 18:05 · n8n · Codex', save: '11시간 55분 절약', before: '12시간 30분', after: '35분 + 검토', left: '4.7%', steps: [
    ['① 그날 자료만 모읍니다', <>
      <li><i>PDF</i>Spring_트랜잭션</li>
      <li><i>PDF</i>JPA_연관관계</li>
      <li><i>링크</i>질문 · 실습 커밋</li></>],
    ['② AI가 쓰고 검사합니다', <>
      <li><s>아래는 커밋에서 가져온 코드다.</s></li>
      <li><b>+ 전파 속성: 경계를 정하는 규칙이다.</b></li>
      <li>검사 문제 3건<em>→ 0건</em></li></>],
    ['③ 읽고 승인하면 게시합니다', <>
      <li><strong>TIL 21일차 초안 도착</strong></li>
      <li className="btns"><span>승인</span><span>반려</span></li>
      <li className="soft">승인 → Velog 게시</li></>],
  ]},
  {id: 'jobs', name: '채용 공고', sub: '매일 08:30 · n8n · Codex', save: '10시간 절약', before: '12시간 30분', after: '2시간 30분', left: '20%', steps: [
    ['① 두 사이트를 검색합니다', <>
      <li>A사 업무자동화<em>서울 · 신입</em></li>
      <li>B사 AX 엔지니어<em>부산 · 신입</em></li>
      <li>C사 RPA 개발<em>경력 5년↑</em></li></>],
    ['② 조건에 안 맞으면 뺍니다', <>
      <li>A사<i className="end">통과</i></li>
      <li className="out"><s>B사</s><i className="end">제외 · 지역</i></li>
      <li className="out"><s>C사</s><i className="end">제외 · 경력</i></li></>],
    ['③ AI가 점수와 이유를 답니다', <>
      <li><strong>A사 업무자동화</strong><em>91점</em></li>
      <li className="meter"><span style={{width: '91%'}} /></li>
      <li>강점 n8n 운영</li>
      <li>부족 ERP 실무</li></>],
  ]},
  {id: 'ai', name: 'AI 소식', sub: '매일 09:00 · RSS 11곳 · Codex', save: '6시간 40분 절약', before: '7시간 30분', after: '50분', left: '11.1%', steps: [
    ['① 새 기사를 모읍니다', <>
      <li><i>AI타임스</i>에이전트 도입 사례</li>
      <li><i>GeekNews</i>RAG 도입 후기</li>
      <li><i>HN</i>RAG 도입 후기</li></>],
    ['② 같은 기사는 합칩니다', <>
      <li>에이전트 도입 사례</li>
      <li>RAG 도입 후기</li>
      <li className="out"><s>RAG 도입 후기</s><i className="end">중복</i></li></>],
    ['③ 분류해 요약을 보냅니다', <>
      <li>업무 자동화·AX<em>2건</em></li>
      <li>개발 도구<em>3건</em></li>
      <li>모델<em>2건</em></li></>],
  ]},
];

export default function AxAutomationThree() {
  return (
    <section className="axb-wrap axt" id="week">
      <header>
        <h2>매일 하던 세 가지를 자동화했습니다</h2>
        <p><s>32시간 30분</s> → <b>3시간 55분</b><strong>한 주 28시간 35분 절약</strong></p>
      </header>
      {flows.map(flow => <article key={flow.id} id={flow.id}>
        <div>
          <h3>{flow.name}<small>{flow.sub}</small></h3>
          <p className="axt-save">{flow.save}</p>
          <p className="axt-time" style={{'--left': flow.left} as CSSProperties}>
            <i aria-hidden="true" /><span>{flow.before}</span>
            <i className="new" aria-hidden="true" /><b>{flow.after}</b>
          </p>
        </div>
        <ol>{flow.steps.map(([title, body]) => <li key={title}><h4>{title}</h4><ul>{body}</ul></li>)}</ol>
      </article>)}
      <p className="axt-note">평일 5일 기준 · 손으로 하던 시간은 직접 잡은 값이며, 학습 기록 검토 시간은 아직 빠져 있습니다. 화면 속 내용은 예시입니다.</p>
    </section>
  );
}
