export default function Home() {
  return <>
    <link rel="stylesheet" href="/styles.css" />
    <div id="app"><div className="loading-screen"><span className="brand-name">всего полно<span>.</span></span><p>Загружаем маршрут…</p></div></div>
    <dialog id="dialog" aria-labelledby="dialog-title" />
    <div id="toast" className="toast" role="status" hidden />
    <script type="module" src="/app.js?v=legal-text" />
  </>;
}
