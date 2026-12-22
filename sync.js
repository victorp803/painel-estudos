/* Login + sincronização do progresso com o Supabase.
   Sem config (config.js vazio) o site funciona como antes, só no navegador. */
(function () {
  const C = window.PAINEL_CFG || {};
  if (!C.url || !C.key || !window.supabase) return;

  const sb = window.supabase.createClient(C.url, C.key);
  const RX = /^(roadmap-state|hide-|aula-done-|aula-pos-)/;
  const LS = window.localStorage;
  let user = null, timer = null, applying = false;

  /* ---------- progresso ---------- */
  function snap() {
    const o = {};
    for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (RX.test(k)) o[k] = LS.getItem(k); }
    return o;
  }
  function parse(v) { try { return JSON.parse(v); } catch (e) { return null; } }

  /* junta o que está no banco com o que está no navegador, sem perder conclusões */
  function merge(remote, local) {
    const out = Object.assign({}, local, remote);
    for (const k of Object.keys(local)) {
      if (/^(aula-done-|hide-)/.test(k) && local[k] === '1') out[k] = '1';
    }
    if (local['roadmap-state'] && remote['roadmap-state']) {
      const a = parse(local['roadmap-state']) || {}, b = parse(remote['roadmap-state']) || {};
      b.done = Object.assign({}, a.done || {}, b.done || {});
      out['roadmap-state'] = JSON.stringify(b);
    }
    return out;
  }

  async function push() {
    if (!user) return;
    const { error } = await sb.from('progresso').upsert({
      user_id: user.id, dados: snap(), atualizado_em: new Date().toISOString()
    });
    if (error) console.warn('[sync] não salvou:', error.message);
  }
  const later = () => { clearTimeout(timer); timer = setTimeout(push, 800); };

  const oSet = Storage.prototype.setItem, oDel = Storage.prototype.removeItem;
  Storage.prototype.setItem = function (k, v) { oSet.call(this, k, v); if (this === LS && !applying && RX.test(k)) later(); };
  Storage.prototype.removeItem = function (k) { oDel.call(this, k); if (this === LS && !applying && RX.test(k)) later(); };
  addEventListener('pagehide', () => { if (timer) { clearTimeout(timer); push(); } });

  async function pull() {
    const { data, error } = await sb.from('progresso').select('dados').eq('user_id', user.id).maybeSingle();
    if (error) { console.warn('[sync] não leu:', error.message); return; }
    const local = snap();
    const next = data && data.dados ? merge(data.dados, local) : local;
    const changed = JSON.stringify(next) !== JSON.stringify(local);
    applying = true;
    for (const k of Object.keys(next)) oSet.call(LS, k, next[k]);
    applying = false;
    await push();
    /* recarrega uma vez para a tela mostrar o progresso vindo do banco */
    if (changed && !sessionStorage.getItem('sync-reload')) {
      sessionStorage.setItem('sync-reload', '1');
      location.reload();
    } else sessionStorage.removeItem('sync-reload');
  }

  /* ---------- tela de login ---------- */
  const css = `
  #lg{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;
    background:#f4f5f2;font:15px/1.5 Inter,system-ui,sans-serif;color:#1d2430}
  #lg form{width:100%;max-width:360px;background:#fff;border:1px solid #e3e5df;border-radius:16px;
    padding:28px;box-shadow:0 8px 30px rgba(20,30,40,.06)}
  #lg h1{font:700 22px/1.2 "Inter Tight",Inter,system-ui,sans-serif;margin:0 0 4px}
  #lg p{margin:0 0 20px;color:#5c6570;font-size:14px}
  #lg label{display:block;font-size:13px;font-weight:600;margin:12px 0 6px}
  #lg input{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #cfd3cc;border-radius:10px;font:inherit}
  #lg input:focus{outline:2px solid #1f5fa8;outline-offset:1px;border-color:transparent}
  #lg button{width:100%;margin-top:20px;padding:12px;border:0;border-radius:10px;background:#1f5fa8;color:#fff;
    font:600 15px Inter,system-ui,sans-serif;cursor:pointer}
  #lg button:disabled{opacity:.6;cursor:wait}
  #lg .err{color:#b42318;font-size:13px;margin-top:12px;min-height:18px}
  #lgout{position:fixed;left:12px;bottom:12px;z-index:9998;padding:6px 12px;border:1px solid #d6d9d2;
    border-radius:999px;background:#fff;color:#5c6570;font:500 12px Inter,system-ui,sans-serif;cursor:pointer}
  body.lg-lock{overflow:hidden}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function gate() {
    if (document.getElementById('lg')) return;
    document.body.classList.add('lg-lock');
    const w = document.createElement('div'); w.id = 'lg';
    w.innerHTML = `<form autocomplete="on">
      <h1>Painel de estudos</h1><p>Entre para ver e salvar seu progresso.</p>
      <label for="lg-e">E-mail</label><input id="lg-e" type="email" autocomplete="username" required>
      <label for="lg-s">Senha</label><input id="lg-s" type="password" autocomplete="current-password" required>
      <button type="submit">Entrar</button><div class="err" role="alert"></div></form>`;
    document.body.appendChild(w);
    const f = w.querySelector('form'), b = f.querySelector('button'), er = f.querySelector('.err');
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); b.disabled = true; er.textContent = '';
      const { error } = await sb.auth.signInWithPassword({
        email: f.querySelector('#lg-e').value.trim(), password: f.querySelector('#lg-s').value
      });
      b.disabled = false;
      if (error) er.textContent = /invalid/i.test(error.message) ? 'E-mail ou senha incorretos.' : 'Não foi possível entrar. Tente de novo.';
    });
    setTimeout(() => f.querySelector('#lg-e').focus(), 50);
  }
  function ungate() {
    const w = document.getElementById('lg'); if (w) w.remove();
    document.body.classList.remove('lg-lock');
    if (!/aulas/.test(location.pathname) && !document.getElementById('lgout')) {
      const o = document.createElement('button'); o.id = 'lgout'; o.textContent = 'Sair';
      o.title = user && user.email ? 'Conectado como ' + user.email : 'Sair';
      o.onclick = async () => { await push(); await sb.auth.signOut(); };
      document.body.appendChild(o);
    }
  }

  async function start() {
    const { data } = await sb.auth.getSession();
    user = data.session ? data.session.user : null;
    if (user) { ungate(); pull(); } else gate();
    sb.auth.onAuthStateChange((ev, s) => {
      const was = user; user = s ? s.user : null;
      if (user && !was) { ungate(); pull(); }
      if (!user && was) { const o = document.getElementById('lgout'); if (o) o.remove(); gate(); }
    });
  }
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
