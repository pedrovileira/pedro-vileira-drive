export default function LoginPage() {
  return <main className="loginShell"><section className="loginCard">
    <div className="eyebrow">PEDRO VILEIRA / PRIVATE SYSTEM</div>
    <div className="mark">PV<span>.</span></div>
    <h1>Seu espaço.<br/>Seus projetos.</h1>
    <p className="muted">Acesse o gerenciador privado de mídia.</p>
    <form action="/api/auth/login" method="post" className="loginForm">
      <label htmlFor="password">SENHA DE ACESSO</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required placeholder="Digite sua senha"/>
      <button className="primary" type="submit">Entrar <span>↗</span></button>
    </form>
    <div className="loginFoot">DRIVE — 2026</div>
  </section></main>;
}
