import type {ReactNode} from 'react';
import {ArrowRight, Ban, FileText, Server, UserRound} from 'lucide-react';

// 전과 후를 나란히 놓아 기다리지 않고 비교한다. 값이 없는 부분은 '예시'라고 적는다.

function Case({title, note, wide, before, after}: {title: string; note: string; wide?: boolean; before: ReactNode; after: ReactNode}) {
  return <article className={'fe-viz' + (wide ? ' fe-viz-wide' : '')}>
    <h3>{title}</h3>
    <div className="fe-pair">
      <div className="fe-side is-before"><b className="fe-tag">바꾸기 전</b>{before}</div>
      <div className="fe-side is-after"><b className="fe-tag">바꾼 뒤</b>{after}</div>
    </div>
    <p className="fe-note">{note}</p>
  </article>;
}

function Session({fixed}: {fixed: boolean}) {
  return <div className="fe-row">
    <span className="fe-chip"><FileText size={22} aria-hidden="true" />A의 휴가 신청</span>
    <ArrowRight className="fe-arrow" aria-hidden="true" />
    <span className="fe-chip"><UserRound size={22} aria-hidden="true" />그새 B가 로그인</span>
    <ArrowRight className="fe-arrow" aria-hidden="true" />
    <span className="fe-chip fe-result-chip">
      {fixed ? <Ban size={26} aria-hidden="true" /> : <Server size={26} aria-hidden="true" />}
      <strong>{fixed ? '전송 안 함' : 'B 이름으로 저장'}</strong>
    </span>
  </div>;
}

function Pending({fixed}: {fixed: boolean}) {
  return <>
    <span className="fe-small">1건 승인 후 승인 대기</span>
    <strong className="fe-big">{fixed ? '2건' : '3건'}</strong>
    <span className="fe-small">{fixed ? '늦게 온 옛 응답을 버림' : '늦게 온 옛 응답이 덮음'}</span>
  </>;
}

// 날짜 배치는 예시다. 두 신청의 합은 7일, 실제로 겹치지 않는 날은 5일.
function Leave({fixed}: {fixed: boolean}) {
  return <>
    <div className="fe-cal" role="img" aria-label={fixed ? '겹치는 두 번째 휴가는 승인되지 않음' : '화요일과 수요일이 두 번 차감됨'}>
      {['월', '화', '수', '목', '금'].map((d, i) => <span key={d} style={{gridColumn: i + 1}} className={!fixed && (i === 1 || i === 2) ? 'fe-day is-twice' : 'fe-day'}>{d}</span>)}
      <i className="fe-req fe-req-1">휴가 ① 3일</i>
      <i className={'fe-req fe-req-2' + (fixed ? ' is-blocked' : '')}>{fixed ? '② 승인 안 됨' : '휴가 ② 4일'}</i>
    </div>
    <span className="fe-small">차감된 연차</span>
    <strong className="fe-big">{fixed ? '3일' : '7일'}</strong>
  </>;
}

const speed = [
  {name: '설정 준비 시간', note: '같은 조건 반복 측정의 중앙값', before: 1.541, after: 0.675, unit: '초', gain: '56% 단축'},
  {name: '24쪽 PDF 본문 준비', note: '저장한 추출 결과를 다시 쓸 때', before: 103.75, after: 1.25, unit: 'ms', gain: '99% 단축'},
  {name: '화면 밀림(최대 CLS)', note: '전후 각 3회 관측', before: 0.036, after: 0.007, unit: '', gain: '81% 감소'},
  {name: '단계 상단의 이동', note: '폴더를 바꿀 때', before: 76.27, after: 0, unit: 'px', gain: '이동 없음'},
];

export default function FrontendVisuals() {
  return <section className="ax-wrap ax-section ax-feature-project" id="results" aria-labelledby="fe-results-title">
    <h2 id="fe-results-title">바꾼 전후를 한눈에</h2>

    <h3 className="ax-subhead">WorkHelper · 잘못 저장되고 잘못 보이던 화면</h3>
    <div className="fe-viz-grid">
      <Case title="승인한 건이 다시 대기로 보이지 않습니다" note="요청 번호와 로그인 세션을 확인합니다. 건수는 예시 값입니다."
        before={<Pending fixed={false} />} after={<Pending fixed />} />
      <Case title="겹친 휴가를 두 번 차감하지 않습니다" note="날짜를 고를 때 알리고 서버가 승인 때 다시 검사합니다. 날짜 배치는 예시입니다."
        before={<Leave fixed={false} />} after={<Leave fixed />} />
      <Case wide title="A의 신청이 B 이름으로 저장되지 않습니다" note="코드 리뷰에서 지적된 경로입니다. 로그인마다 세션 ID를 만들어 전송 직전에 비교합니다."
        before={<Session fixed={false} />} after={<Session fixed />} />
    </div>

    <h3 className="ax-subhead">MOA · 기다림과 화면 흔들림</h3>
    <ul className="fe-speed">
      {speed.map(s => <li key={s.name}>
        <div className="fe-speed-name"><b>{s.name}</b><small>{s.note}</small></div>
        <div className="fe-gauge" role="img" aria-label={`바꾸기 전 ${s.before}${s.unit}, 바꾼 뒤 ${s.after}${s.unit}`}>
          <i style={{width: `${(s.after / s.before) * 100}%`}} />
        </div>
        <div className="fe-speed-value">
          <strong><s>{s.before}{s.unit}</s> {s.after}{s.unit}</strong>
          <small>{s.gain}</small>
        </div>
      </li>)}
    </ul>
    <p className="fe-note">파랑은 바꾼 뒤, 빗금은 줄어든 부분입니다. 항목마다 바꾸기 전을 100%로 그렸습니다.</p>
  </section>;
}
