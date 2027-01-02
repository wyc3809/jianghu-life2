import { recordError } from '../telemetry/collector';
import { Component, type ErrorInfo, type ReactNode } from 'react';

/**
 * 全局錯誤保護（2026-12-20）：任何畫面出錯都唔再白屏，改出提示同「重新載入」。
 * 存檔唔受影響（存檔喺事件結算時已寫入）。
 */
export class AppErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: ErrorInfo) { recordError(error); console.error('畫面錯誤', error, info.componentStack); }
  render() {
    if (!this.state.error) return this.props.children;
    return <main className="app-error" role="alert" style={{ minHeight: '100dvh', display: 'grid', placeContent: 'center', gap: 16, padding: 24, textAlign: 'center', background: '#fbf6ec', color: '#2f2a20', fontFamily: 'serif' }}>
      <h2 style={{ margin: 0 }}>畫面出了點差錯</h2>
      <p style={{ margin: 0, lineHeight: 1.6 }}>進度已經保存。重新載入後會回到鎮居。</p>
      <button type="button" style={{ minHeight: 48, padding: '0 24px', border: '1px solid #96382a', background: '#a33a32', color: '#fff9ef', fontSize: 16 }}
        onClick={() => location.reload()}>重新載入</button>
    </main>;
  }
}
