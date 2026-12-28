import {useEffect, useRef, useState} from 'react';
import type {CSSProperties, ReactNode, RefObject} from 'react';

// AX 포트폴리오(/ax 개편)의 공통 부품. 점 하나 = 10분.
// 화면에 들어오면 저절로 움직이고, 인쇄(PDF)에서는 끝난 상태로 보인다.

const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useInView<T extends Element>(ref: RefObject<T | null>, options: IntersectionObserverInit = {threshold: .45}, once = true) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      if (entry.isIntersecting && once) io.disconnect();
    }, options);
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once]); // eslint-disable-line react-hooks/exhaustive-deps
  return inView;
}

/** 보이는 동안 "손으로 하던 상태 → 자동화 뒤"를 반복한다. 처음엔 반드시 손으로 하던 상태부터 보여 준다 */
export function useLoop<T extends Element>(ref: RefObject<T | null>, before = 2400, after = 4600) {
  const visible = useInView(ref, {threshold: .3}, false);
  const [isAfter, setAfter] = useState(false);
  useEffect(() => {
    if (!visible) { setAfter(false); return; }
    if (reduceMotion()) { setAfter(true); return; }
    let timer: ReturnType<typeof setTimeout>;
    const run = (next: boolean) => { setAfter(next); timer = setTimeout(() => run(!next), next ? after : before); };
    timer = setTimeout(() => run(true), before);
    return () => clearTimeout(timer);
  }, [visible, before, after]);
  return isAfter;
}

/** 점판. off가 없으면 보이는 동안 keep만 남기고 꺼졌다가 다시 켜지기를 반복한다. off를 주면 그 개수만큼 뒤에서부터 꺼진다 */
export function Dots({n, keep, tbd = false, keepTbd = false, off, highlight = false, size}: {n: number; keep: number; tbd?: boolean; keepTbd?: boolean; off?: number; highlight?: boolean; size?: 'sm' | 'lg'}) {
  const ref = useRef<HTMLDivElement>(null);
  const auto = useLoop(ref);
  const gone = off !== undefined ? off : auto ? n - keep : 0;
  const lit = off !== undefined ? highlight : auto;
  const step = Math.min(16, 900 / Math.max(n, 1));
  return (
    <div ref={ref} className={`axb-dots${size ? ' axb-dots--' + size : ''}`} data-final-off={n - keep} role="img"
      aria-label={`점 ${n}개 중 ${n - keep}개가 꺼지고 ${keep}개가 남음. 점 하나는 10분`}>
      {Array.from({length: n}, (_, i) => {
        const isGone = i >= n - gone;
        const isKeep = !isGone && lit && i < keep;
        return <i key={i} className={(tbd || (keepTbd && i < keep && lit) ? 't ' : '') + (isGone ? 'go' : isKeep ? 'keep' : '')} data-final={i < keep ? 'keep' : 'go'}
          style={{transitionDelay: isGone ? `${(n - i) * step}ms` : '0ms'}} />;
      })}
    </div>
  );
}

/** value가 바뀌면 그 값까지 숫자가 굴러간다. final은 인쇄(PDF)에서 보일 값 */
export function RollNumber({value, final, decimals = 0}: {value: number; final: number; decimals?: number}) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduceMotion()) { setShown(value); from.current = value; return; }
    let frame = 0;
    const start = performance.now(), a = from.current;
    const tick = (now: number) => {
      const p = Math.min((now - start) / 1300, 1), v = a + (value - a) * (1 - Math.pow(1 - p, 3));
      setShown(v); from.current = v;
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span className="axb-num axb-roll" data-final={final.toFixed(decimals)}>{shown.toFixed(decimals)}</span>;
}

export type Scene = {time: string; label: string; body: ReactNode};

/** 작업 화면. 화면에 보이는 동안 장면이 저절로 넘어가고, 단계를 누르면 그 장면부터 이어 간다 */
export function WorkScreen({title, note = '가상 자료 · 저절로 재생', scenes, tall = false, interval = 3000}: {title: string; note?: string; scenes: Scene[]; tall?: boolean; interval?: number}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, {threshold: .3}, false);
  const [index, setIndex] = useState(0);
  // 장면마다 타이머를 새로 건다. 단계를 누르면 그 장면부터 다시 이어서 넘어간다
  useEffect(() => {
    if (!visible || reduceMotion()) return;
    const t = setTimeout(() => setIndex(i => (i + 1) % scenes.length), interval);
    return () => clearTimeout(t);
  }, [visible, index, interval, scenes.length]);
  return (
    <div ref={ref} className={'axb-win' + (visible ? ' playing' : '')} style={{'--scene-ms': interval + 'ms'} as CSSProperties}>
      <div className="axb-win-top"><span>{title}</span><em>{note}</em></div>
      <div className={'axb-screen' + (tall ? ' tall' : '')}>
        {scenes.map((scene, i) => <section key={scene.time + scene.label} className={'axb-scene' + (i === index ? ' on' : '')} aria-hidden={i !== index}>
          <h3><span className="axb-num">{scene.time}</span> · {scene.label}</h3>
          {scene.body}
        </section>)}
      </div>
      <div className="axb-track" role="tablist" aria-label={title + ' 단계'}>
        {scenes.map((scene, i) => <button key={scene.time + scene.label + (i === index ? index : '')} type="button" role="tab" aria-selected={i === index} className={i === index ? 'on' : i < index ? 'past' : ''}
          onClick={() => setIndex(i)}><span className="axb-num">{scene.time}</span>{scene.label}</button>)}
      </div>
    </div>
  );
}

export type ScrollStep = {who: '규칙' | 'AI' | '제가'; title: ReactNode; text: ReactNode; off: number; left: string; fix?: {title: string; text: ReactNode}};

/** 읽어 내려가면 단계마다 점이 꺼지고 남은 시간이 줄어드는 구간 */
export function ScrollDots({total, keep, start, steps, legend}: {total: number; keep: number; start: string; steps: ScrollStep[]; legend: string}) {
  const [active, setActive] = useState(-1);
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) setActive(refs.current.indexOf(entry.target as HTMLElement));
    }), {rootMargin: '-45% 0px -45% 0px'});
    refs.current.forEach(el => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  const step = steps[active];
  const last = active === steps.length - 1;
  return (
    <div className="axb-scroll">
      <aside className="axb-pin">
        <Dots n={total} keep={keep} off={step ? step.off : 0} highlight={last} size="lg" />
        <p className="axb-pin-left">한 주에 제가 쓰는 시간<strong className={last ? 'low' : ''}>{step ? step.left : start}</strong></p>
        <p className="axb-key"><span><i />남은 10분</span><span><i className="g" />자동화가 가져간 10분</span><span><i className="k" />지금도 제가 쓰는 10분</span></p>
      </aside>
      <div className="axb-steps">
        {steps.map((s, i) => <section key={i} ref={el => { refs.current[i] = el; }} className={'axb-step' + (i === active ? ' on' : '') + (s.who === '제가' ? ' me' : '')}>
          <p className="axb-who">{s.who}</p>
          <h4>{s.title}</h4>
          <p>{s.text}</p>
          {s.fix && <div className="axb-fix"><b>{s.fix.title}</b>{s.fix.text}</div>}
        </section>)}
        <p className="axb-scroll-note">{legend}</p>
      </div>
    </div>
  );
}

/** 처음 방식 | 고친 방식. 실제 산출물(지시문, 검사 결과, 폴더)을 나란히 둔다 */
export function Pair({title, intro, was, now}: {
  title: string; intro: ReactNode;
  was: {title: string; cap: ReactNode; body: ReactNode};
  now: {title: string; cap: ReactNode; body: ReactNode; extra?: ReactNode};
}) {
  return (
    <section className="axb-pair-block">
      <h3>{title}</h3>
      <p className="axb-pair-intro">{intro}</p>
      <div className="axb-pair">
        <div className="was"><h4>처음 방식 · {was.title}</h4><p className="cap">{was.cap}</p>{was.body}</div>
        <div className="now"><h4>고친 방식 · {now.title}</h4><p className="cap">{now.cap}</p>{now.body}{now.extra}</div>
      </div>
    </section>
  );
}

export function Calculator() {
  const [before, setBefore] = useState(60);
  const [after, setAfter] = useState(10);
  const [times, setTimes] = useState(5);
  const fmt = (m: number) => m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}` : `${m}분`;
  const saved = Math.max((before - after) * times, 0);
  return (
    <div className="axb-calc">
      <div className="axb-fields">
        <label>손으로 한 번 <output>{fmt(before)}</output><input type="range" aria-label="손으로 한 번 걸리는 분" min={5} max={240} step={5} value={before} onChange={e => setBefore(+e.target.value)} /></label>
        <label>자동화 뒤 한 번 (확인 포함) <output>{fmt(after)}</output><input type="range" aria-label="자동화 뒤 한 번 걸리는 분" min={1} max={60} value={after} onChange={e => setAfter(+e.target.value)} /></label>
        <label>한 주 횟수 <output>{times}번</output><input type="range" aria-label="한 주 횟수" min={1} max={20} value={times} onChange={e => setTimes(+e.target.value)} /></label>
      </div>
      <p className="axb-calc-out"><span>한 주에 돌려받는 시간</span><strong className="axb-num">{fmt(saved)}</strong><small>4주면 {fmt(saved * 4)}</small></p>
    </div>
  );
}
