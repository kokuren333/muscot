// ミュスコット参照実装（コピーしてスペース化する用）
// ガラスは bilalgursen/liquid-glass (MIT) の実コンポーネントを取り込むこと。
// Springboard挙動は lukejacksonn/homescreen (MIT) 参考。帰属は ../../NOTICE.md
import React, { useEffect, useRef, useState } from "react";
import config from "../muscot.config.json";

type AppDef = { id: string; name: string; url?: string; builtin?: boolean; permissionLevel?: number };
type Folder = { id: string; name: string; appIds: string[] };

const initialApps: AppDef[] = config.apps as AppDef[];

export default function Muscot() {
  const [apps] = useState(initialApps);
  const [levels, setLevels] = useState<Record<string, number>>(
    Object.fromEntries(initialApps.map((a) => [a.id, a.permissionLevel ?? 0])),
  );
  const [order, setOrder] = useState<string[]>(initialApps.map((a) => a.id));
  const [folders, setFolders] = useState<Folder[]>([]);
  const [edit, setEdit] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [mascot, setMascot] = useState({ x: 24, y: 24, visible: true, opacity: config.mascot.opacity });
  const [bubble, setBubble] = useState("常駐してる。何かあったら吹き出しで言う。");
  const [chat, setChat] = useState("");
  const [answer, setAnswer] = useState("");
  const [stopped, setStopped] = useState(false);
  const pressTimer = useRef<number | undefined>(undefined);
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  // レイアウト・レベル保存（各自の保存層に置き換え可）
  useEffect(() => {
    try { localStorage.setItem("muscot-layout", JSON.stringify({ order, folders, levels })); } catch {}
  }, [order, folders, levels]);

  const stream = (text: string) => {
    setAnswer("");
    let i = 0;
    const t = setInterval(() => {
      i += 2; setAnswer(text.slice(0, i));
      if (i >= text.length) clearInterval(t);
    }, 24);
  };

  const ask = () => {
    if (!chat.trim()) return;
    const active = apps.filter((a) => (levels[a.id] ?? 0) > 0).map((a) => a.name);
    stream(active.length
      ? `有効なアプリは ${active.join("、")}。新着は各アプリ画面で確認して。`
      : "全アプリ許可レベル0。設定でレベルを上げると読み込みを始める。");
    setChat("");
  };

  const onIconDown = () => { pressTimer.current = window.setTimeout(() => setEdit(true), 550); };
  const onIconUp = (id: string) => {
    clearTimeout(pressTimer.current);
    if (!edit) setOpen(id);
  };

  const move = (id: string, dir: -1 | 1) => {
    const i = order.indexOf(id); const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order]; [next[i], next[j]] = [next[j], next[i]]; setOrder(next);
  };

  const folderize = (id: string) => {
    const others = order.filter((x) => x !== id);
    if (!others.length) return;
    setFolders((f) => [...f, { id: `folder-${Date.now()}`, name: "フォルダ", appIds: [others[0], id] }]);
    setOrder((o) => o.filter((x) => x !== id && x !== others[0]));
  };

  const bubbleStyle: React.CSSProperties = {
    position: "absolute", maxWidth: 260,
    left: Math.min(Math.max(mascot.x - 40, 8), window.innerWidth - 276),
    bottom: mascot.y + 96,
  };

  return (
    <div style={{ minHeight: "100dvh", overflowX: "hidden", fontFamily: "system-ui", padding: 16, boxSizing: "border-box" }}>
      <header style={{ display: "flex", justifyContent: "space-between" }}>
        <span>{new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
        <button onClick={() => setStopped((s) => !s)}>{stopped ? "緊急停止中（解除）" : "全体緊急停止"}</button>
      </header>

      {open ? (
        <main>
          <button onClick={() => setOpen(null)}>‹ ホーム</button>
          <h2>{apps.find((a) => a.id === open)?.name}</h2>
          {open === "settings" ? (
            <section>
              {apps.filter((a) => !a.builtin).map((a) => (
                <div key={a.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}>
                  <span>{a.name}（レベル{levels[a.id] ?? 0}）</span>
                  <span>{[0, 1, 2, 3, 4].map((n) => (
                    <button key={n} disabled={stopped && n > 0} onClick={() => setLevels((l) => ({ ...l, [a.id]: n }))}>{n}</button>
                  ))}</span>
                </div>
              ))}
              <label>マスコット表示 <input type="checkbox" checked={mascot.visible}
                onChange={(e) => setMascot((m) => ({ ...m, visible: e.target.checked }))} /></label>
              <label>透明度 <input type="range" min={0.2} max={1} step={0.05} value={mascot.opacity}
                onChange={(e) => setMascot((m) => ({ ...m, opacity: Number(e.target.value) }))} /></label>
            </section>
          ) : open === "guide" ? (
            <p>導入: GitHubリンクを自分のMuseに渡す。アプリ追加: muscot.config.json の apps に追加（レベル初期値0）。
               改造: テーマ・マスコット画像・配置は設定と長押し編集から。廃棄: 設定から一括削除。</p>
          ) : (
            <p>{(levels[open] ?? 0) === 0
              ? "許可レベル0のため読み込んでいません。設定でレベルを上げてください。"
              : "新着はここに表示されます（接続先の取得結果を差し込む）。"}</p>
          )}
        </main>
      ) : (
        <main>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${config.home.columns}, 1fr)`, gap: 18, textAlign: "center" }}>
            {order.map((id) => {
              const a = apps.find((x) => x.id === id)!;
              return (
                <div key={id} style={{ animation: edit ? "muscot-jiggle .25s infinite alternate" : undefined }}>
                  <button aria-label={a.name}
                    onPointerDown={onIconDown} onPointerUp={() => onIconUp(id)}
                    style={{ width: 60, height: 60, borderRadius: 14, border: 0, WebkitTapHighlightColor: "transparent" }}>
                    {a.name.slice(0, 1)}
                  </button>
                  <div style={{ fontSize: 12 }}>{a.name}</div>
                  {edit && <div>
                    <button onClick={() => move(id, -1)}>←</button>
                    <button onClick={() => move(id, 1)}>→</button>
                    <button onClick={() => folderize(id)}>フォルダ化</button>
                  </div>}
                </div>
              );
            })}
            {folders.map((f) => (
              <div key={f.id}>
                <button style={{ width: 60, height: 60, borderRadius: 14 }}
                  onClick={() => setBubble(`${f.name}: ${f.appIds.join(", ")}`)}>▦</button>
                <div style={{ fontSize: 12 }}>{f.name}</div>
              </div>
            ))}
          </div>
          {edit && <button onClick={() => setEdit(false)}>完了</button>}
        </main>
      )}

      {mascot.visible && (
        <div style={{ position: "fixed", right: mascot.x, bottom: mascot.y, opacity: mascot.opacity, touchAction: "none" }}
          onPointerDown={(e) => { drag.current = { dx: e.clientX, dy: e.clientY }; }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            setMascot((m) => ({ ...m,
              x: Math.max(8, m.x - (e.clientX - drag.current!.dx)),
              y: Math.max(8, m.y - (e.clientY - drag.current!.dy)) }));
            drag.current = { dx: e.clientX, dy: e.clientY };
          }}
          onPointerUp={() => { drag.current = null; setBubble("どうした？下の「Muscotにきく」から聞いて。"); }}>
          <div style={bubbleStyle}>{answer || bubble}</div>
          <div style={{ fontSize: 56, lineHeight: 1 }}>🐻</div>
        </div>
      )}

      <footer style={{ position: "fixed", left: 12, right: 12, bottom: 12, display: "flex", gap: 8 }}>
        <input value={chat} onChange={(e) => setChat(e.target.value)} placeholder="Muscotにきく"
          onKeyDown={(e) => e.key === "Enter" && ask()} style={{ flex: 1 }} />
        <label aria-label="画像入力">🖼<input type="file" accept="image/*" hidden
          onChange={() => stream("画像を受け取った。質問の文脈としてだけ使う。")} /></label>
        <button aria-label="音声入力" onClick={() => {
          const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
          if (!SR) { stream("音声入力はこの環境では使えません（文字・画像は使えます）。"); return; }
          const r = new SR(); r.lang = "ja-JP";
          r.onresult = (e: any) => setChat(e.results[0][0].transcript); r.start();
        }}>🎙</button>
        <button onClick={ask}>↑</button>
      </footer>
      <style>{`@keyframes muscot-jiggle{from{transform:rotate(-1.2deg)}to{transform:rotate(1.2deg)}}`}</style>
    </div>
  );
}
