import {Ban, CheckCheck, Eye, FileText} from 'lucide-react';
import logos from './arch-logos.json';

// 설정 파일에 실제로 있는 규칙만 한 장에 보여 준다.
function Mark({name}: {name: 'claude' | 'openai' | 'git'}) {
  return <span className="fe-ai-logo" aria-hidden="true"><svg viewBox="0 0 24 24" fill={logos[name].color}><path d={logos[name].d} /></svg></span>;
}

export default function FrontendAi() {
  return <section className="ax-wrap ax-section ax-feature-project" id="ai" aria-labelledby="fe-ai-title">
    <h2 id="fe-ai-title">AI 에이전트를 나눠 일하게 하고, 품질은 장치로 지킵니다</h2>
    <ol className="fe-ai-flow">
      <li>
        <div className="fe-ai-art"><FileText size={44} strokeWidth={1.5} aria-hidden="true" /></div>
        <h3>기준을 문서로</h3>
        <p>AGENTS.md · HANDOFF.md</p>
      </li>
      <li className="is-wide">
        <div className="fe-ai-art"><Mark name="claude" /><Mark name="openai" /></div>
        <h3>나눠 구현</h3>
        <p><Mark name="git" />Orca에서 worktree 분리<br />Claude Code · Codex</p>
      </li>
      <li>
        <div className="fe-ai-art"><Eye size={44} strokeWidth={1.5} aria-hidden="true" /></div>
        <h3>따로 검토</h3>
        <p>읽기 전용 에이전트<br />접근성 · 디자인 값 · 재사용</p>
      </li>
      <li className="is-guard">
        <div className="fe-ai-art"><Ban size={44} strokeWidth={1.75} aria-hidden="true" /></div>
        <h3>훅이 차단</h3>
        <p>main 직접 푸시 · .env 수정<br />수정 후 ESLint 자동 실행</p>
      </li>
      <li>
        <div className="fe-ai-art"><CheckCheck size={44} strokeWidth={1.75} aria-hidden="true" /></div>
        <h3>직접 확인</h3>
        <p>빌드 · 테스트 · 실제 화면<br />PR로 병합</p>
      </li>
    </ol>
  </section>;
}
