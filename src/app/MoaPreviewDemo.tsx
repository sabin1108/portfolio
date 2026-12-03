import {useLayoutEffect, useRef, useState} from 'react';
import type {FormEvent} from 'react';

const incoming = '받은 자료';
const meetingFolder = '정리한 자료 / 회의록';
const scheduleFolder = '정리한 자료 / 일정';
const folders = [incoming, meetingFolder, scheduleFolder, '정리한 자료 / 기획', '정리한 자료 / 정산'] as const;
type Folder = typeof folders[number];
type Kind = 'meeting' | 'schedule' | 'other';
type SampleFile = {name: string; kind: Kind; folder: Folder};
type Move = {name: string; from: Folder; to: Folder};
type Point = {x: number; y: number};
type Reply = {request: string; moves: Move[]; status: 'review' | 'applied' | 'cancelled' | 'unsupported' | 'empty'; origins?: Point[]};

const iconPaths = {
  folder: 'M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z',
  file: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Zm0 0v6h6M8 13h8M8 17h5',
};
const flightTime = 840;
const flightGap = 145;

function FileIcon({kind, origin}: {kind: keyof typeof iconPaths; origin?: string}) {
  return <svg className={`ax-demo-icon ax-demo-icon--${kind}`} data-move-origin={origin} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[kind]} /></svg>;
}

const sampleGroups: {folder: Folder; kind: Kind; names: string[]}[] = [
  {folder: incoming, kind: 'meeting', names: ['01-주간 회의.md', '디자인 회의록.md', '기능 검토 회의.md', '배포 회고 회의.md', '사용자 인터뷰 회의.md']},
  {folder: incoming, kind: 'schedule', names: ['15-일정 모음.md', '12월 출시 일정.md', '테스트 일정표.xlsx']},
  {folder: incoming, kind: 'other', names: ['03-교통비 정산.md', '05-트랜잭션 메모.md', '07-조사 학습.md', '고객 문의 정리.md', '화면 수정 목록.md', '검색 조건 메모.txt', '인수인계.pdf', '학습계획.xlsx', '배포 체크리스트.md', '사용 가이드 초안.md', '파일 분류 기준.md', '오류 재현 기록.md', '유지보수 체크리스트.md', '개인정보 처리 검토.md']},
  {folder: meetingFolder, kind: 'other', names: ['10월 정기 회의록.md', '폴더 연결 검토 회의.md']},
  {folder: scheduleFolder, kind: 'other', names: ['10월 프로젝트 일정.md', '정기 배포 달력.xlsx']},
  {folder: '정리한 자료 / 기획', kind: 'other', names: ['요구사항 목록.md', '기능별 화면 구성.md', '온보딩 시안.pdf', '사용자 여정.md']},
  {folder: '정리한 자료 / 정산', kind: 'other', names: ['10월 비용 내역.xlsx', '영수증 검토 기록.md']},
];
const originalFiles: SampleFile[] = sampleGroups.flatMap(({folder, kind, names}) => names.map(name => ({name, kind, folder})));

const examples = [
  {label: '회의 자료 정리', prompt: '회의 자료를 찾아서 회의록 폴더로 옮겨줘.', kind: 'meeting', destination: meetingFolder},
  {label: '일정 문서 정리', prompt: '일정 문서를 일정 폴더로 옮겨줘.', kind: 'schedule', destination: scheduleFolder},
] as const;

const steps = ['채팅으로 요청', '정리안 검토', '정리 완료'];
const statusMessages = {
  cancelled: '정리 요청을 취소했습니다. 폴더를 확인하고 새 요청을 보낼 수 있습니다.',
  unsupported: '아래의 두 가지 예시 요청 중 하나를 골라 보내 보세요.',
  empty: '받은 자료에 옮길 문서가 없습니다. 다른 예시 요청을 골라 보세요.',
};

function normalizeRequest(value: string) {
  return value.trim().replace(/[.!?。]+$/, '').replace(/\s+/g, ' ');
}

function moveFiles(files: SampleFile[], moves: Move[]) {
  return files.map(file => {
    const move = moves.find(item => item.name === file.name && item.from === file.folder);
    return move ? {...file, folder: move.to} : file;
  });
}

function FolderPane({title, files, moves = [], destination, completed = false, animateArrival = false}: {
  title: string;
  files: SampleFile[];
  moves?: Move[];
  destination?: Folder;
  completed?: boolean;
  animateArrival?: boolean;
}) {
  const order = new Map(moves.map((move, index) => [move.name, index]));
  const orderedFolders = destination ? [destination, ...folders.filter(folder => folder !== destination)] : folders;

  return (
    <section className="ax-folder-pane" aria-label={title}>
      <h4>{title}</h4>
      <div className="ax-folder-scroll" role="region" tabIndex={0} aria-label={title + ' 파일 목록'}>
        {orderedFolders.map(folder => {
          const visible = files.filter(file => file.folder === folder);
          return <section key={folder} className="ax-demo-folder" aria-label={folder}>
            <h5>
              <span className="ax-demo-folder-label" data-move-target={completed && folder === destination ? folder : undefined}
                style={animateArrival && folder === destination ? {animationDelay: `${flightTime - 80 + (moves.length - 1) * flightGap}ms`} : undefined}>
                <FileIcon kind="folder" />{folder}
              </span>
              <span>{visible.length}개</span>
            </h5>
            <ul>{visible.map(file => {
              const moveIndex = order.get(file.name);
              const isMoving = moveIndex !== undefined;
              return <li key={file.name} data-moving={isMoving || undefined} data-arrived={completed && isMoving || undefined}
                style={animateArrival && moveIndex !== undefined ? {animationDelay: `${flightTime - 80 + moveIndex * flightGap}ms`} : undefined}>
                <span className="ax-demo-file-name"><FileIcon kind="file" origin={isMoving && !destination ? file.name : undefined} />{file.name}</span>
                {isMoving && <span className="ax-demo-file-status">{completed ? '이동 완료' : destination ? '이동 예정' : '이동 대상'}</span>}
              </li>;
            })}</ul>
          </section>;
        })}
      </div>
    </section>
  );
}

export default function MoaPreviewDemo() {
  const [draft, setDraft] = useState<string>(examples[0].prompt);
  const [demo, setDemo] = useState<{files: SampleFile[]; reply: Reply | null}>({files: originalFiles, reply: null});
  const [moving, setMoving] = useState(false);
  const previousStep = useRef(0);
  const view = useRef<HTMLDivElement>(null);
  const reply = demo.reply;
  const step = reply?.status === 'applied' ? 2 : reply?.status === 'review' ? 1 : 0;

  useLayoutEffect(() => {
    if (previousStep.current !== step) {
      view.current?.querySelector<HTMLElement>('[data-stage-heading]')?.focus({preventScroll: true});
      previousStep.current = step;
    }
  }, [step]);

  useLayoutEffect(() => {
    const workspace = view.current;
    const origins = reply?.origins;
    if (!workspace || !origins?.length) return;
    const target = workspace.querySelector('[data-move-target] svg');
    if (!target) {
      setMoving(false);
      return;
    }
    const bounds = workspace.getBoundingClientRect();
    const folder = target.getBoundingClientRect();

    const animations = Array.from(workspace.querySelectorAll('.ax-demo-flight'), (icon, index) => {
      const origin = origins[index];
      const x = folder.left + folder.width / 2 - bounds.left - origin.x;
      const y = folder.top + folder.height / 2 - bounds.top - origin.y;
      return icon.animate([
        {translate: '0 0', scale: '1', opacity: 1},
        {translate: `${x * .56}px ${y * .56 - 18}px`, scale: '1.12', opacity: 1, offset: .58},
        {translate: `${x}px ${y}px`, scale: '.28', opacity: 0},
      ], {duration: flightTime, delay: index * flightGap, easing: 'cubic-bezier(.22,.68,.3,1)', fill: 'forwards'});
    });
    void Promise.allSettled(animations.map(animation => animation.finished)).then(results => {
      if (results.every(result => result.status === 'fulfilled')) setMoving(false);
    });
    return () => animations.forEach(animation => animation.cancel());
  }, [reply]);

  function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const request = draft.trim();
    if (!request || step !== 0) return;
    const example = examples.find(item => normalizeRequest(item.prompt) === normalizeRequest(request));

    setDemo(current => {
      if (current.reply?.status === 'review') return current;
      const moves = example ? current.files.filter(file => file.kind === example.kind && file.folder === incoming)
        .map(file => ({name: file.name, from: file.folder, to: example.destination})) : [];
      return {...current, reply: {request, moves, status: !example ? 'unsupported' : moves.length ? 'review' : 'empty'}};
    });
    setDraft('');
  }

  function approvePlan() {
    const workspace = view.current;
    const sourceList = workspace?.querySelector('.ax-demo-compare .ax-folder-scroll');
    let origins: Point[] | undefined;
    if (reply?.status === 'review' && workspace && sourceList && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const bounds = workspace.getBoundingClientRect();
      const list = sourceList.getBoundingClientRect();
      const icons = new Map(Array.from(sourceList.querySelectorAll('[data-move-origin]'), icon => [icon.getAttribute('data-move-origin'), icon.getBoundingClientRect()]));
      origins = reply.moves.map(move => {
        const icon = icons.get(move.name);
        if (!icon) return {x: list.left + 12 - bounds.left, y: list.top + 12 - bounds.top};
        return {
          x: icon.left + icon.width / 2 - bounds.left,
          y: Math.max(list.top + 12, Math.min(list.bottom - 12, icon.top + icon.height / 2)) - bounds.top,
        };
      });
    }
    setMoving(!!origins?.length);
    setDemo(current => current.reply?.status === 'review' ? {
      files: moveFiles(current.files, current.reply.moves),
      reply: {...current.reply, status: 'applied', origins},
    } : current);
  }

  function cancelPlan() {
    setDemo(current => current.reply?.status === 'review'
      ? {...current, reply: {...current.reply, status: 'cancelled'}}
      : current);
  }

  function restart() {
    setMoving(false);
    setDemo({files: originalFiles, reply: null});
    setDraft(examples[0].prompt);
  }

  function nextRequest() {
    setDemo(current => ({...current, reply: null}));
    setDraft('');
  }

  return (
    <section className="ax-moa-demo" id="moa-demo" aria-labelledby="moa-demo-title" data-ui>
      <header>
        <div>
          <h3 id="moa-demo-title">채팅으로 폴더 정리해 보기</h3>
          <p>요청을 보낸 뒤, 정리 전후를 비교하고 파일 이동을 승인해 보세요.</p>
          <p className="ax-demo-mode">포트폴리오 안에서 작동하는 예시 파일입니다.</p>
        </div>
        <button className="ax-action ax-demo-reset" type="button" onClick={restart}>처음부터</button>
      </header>

      <ol className="ax-demo-steps" aria-label="파일 정리 진행 단계">
        {steps.map((label, index) => <li key={label} aria-current={(moving ? 1 : step) === index ? 'step' : undefined}>{label}</li>)}
      </ol>

      <div className="ax-demo-workspace" ref={view}>
        {reply?.status === 'review' ? (
          <div key="review" className="ax-demo-stage ax-demo-stage--review" data-stage="review">
            <div className="ax-demo-stage-header">
              <h4 tabIndex={-1} data-stage-heading>정리안 검토</h4>
              <p>{reply.moves.length}개 파일을 {reply.moves[0].to} 폴더로 옮길 예정입니다.</p>
            </div>
            <div className="ax-demo-compare">
              <FolderPane title="현재 폴더" files={demo.files} moves={reply.moves} />
              <FolderPane title="이동 후 예상 폴더" files={moveFiles(demo.files, reply.moves)} moves={reply.moves} destination={reply.moves[0].to} />
            </div>
            <div className="ax-demo-stage-actions" aria-label="이동 계획 선택">
              <button className="ax-action ax-action-solid" type="button" onClick={approvePlan}>승인하고 이동</button>
              <button className="ax-action" type="button" onClick={cancelPlan}>취소</button>
            </div>
          </div>
        ) : reply?.status === 'applied' ? (
          <div key="result" className="ax-demo-stage ax-demo-stage--split" data-stage="result">
            <div className="ax-demo-result">
              <div className="ax-demo-result-body">
                <h4 tabIndex={-1} data-stage-heading aria-live="polite">파일 {reply.moves.length}개 {moving ? '이동 중' : '이동 완료'}</h4>
                <div className="ax-demo-transfer" aria-label="파일 이동 경로">
                  <span className="ax-demo-folder-label"><FileIcon kind="folder" />{reply.moves[0].from}</span>
                  <span aria-hidden="true">→</span>
                  <strong className="ax-demo-folder-label"><FileIcon kind="folder" />{reply.moves[0].to}</strong>
                </div>
                <p>{moving ? '옮기는 파일' : '옮긴 파일'}</p>
                <ul>{reply.moves.map(move => <li key={move.name} className="ax-demo-file-name"><FileIcon kind="file" />{move.name}</li>)}</ul>
              </div>
              <div className="ax-demo-stage-actions">
                <button className="ax-action ax-action-solid" type="button" onClick={nextRequest} disabled={moving}>다른 정리 요청</button>
              </div>
            </div>
            <FolderPane title="폴더" files={demo.files} moves={reply.moves} destination={reply.moves[0].to} completed animateArrival={!!reply.origins?.length} />
          </div>
        ) : (
          <div key="request" className="ax-demo-stage ax-demo-stage--split" data-stage="request">
            <div className="ax-demo-chat">
              <h4 tabIndex={-1} data-stage-heading>모아 채팅</h4>
              <div aria-live="polite" className="ax-demo-conversation">
                {reply && <p className="ax-demo-request"><strong>나</strong> {reply.request}</p>}
                <p className="ax-demo-welcome"><strong>모아</strong> {reply ? statusMessages[reply.status] : '받은 자료에서 어떤 파일을 정리할까요?'}</p>
              </div>
              <form className="ax-demo-composer" onSubmit={submitRequest}>
                <div className="ax-demo-examples" aria-label="예시 요청">
                  {examples.map(example => <button key={example.kind} className="ax-action" type="button" onClick={() => setDraft(example.prompt)}>{example.label}</button>)}
                </div>
                <label htmlFor="ax-demo-request">모아에게 요청하기</label>
                <div className="ax-demo-send">
                  <input id="ax-demo-request" type="text" value={draft} onChange={event => setDraft(event.target.value)} placeholder="예시 요청을 골라 보내 보세요" />
                  <button className="ax-action ax-action-solid" type="submit" disabled={!draft.trim()}>요청 보내기</button>
                </div>
              </form>
            </div>
            <FolderPane title="폴더" files={demo.files} />
          </div>
        )}
        {reply?.origins?.map((point, index) => <span key={reply.moves[index].name} className="ax-demo-flight" aria-hidden="true"
          style={{left: point.x, top: point.y}}><FileIcon kind="file" /></span>)}
      </div>
    </section>
  );
}
