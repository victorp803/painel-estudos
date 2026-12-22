# Painel de estudos — IA e Dados

Painel com roadmap do básico ao intermediário (5–7 h/semana) e 20 aulas interativas.

- `index.html` — painel
- `aulas.html` — player das aulas (abre em `/aulas/#id`)
- `kit.js`, `kit.css` — player
- `l_*.js` — uma aula por arquivo

Site estático. No Vercel: importar o repositório, sem framework, sem build.

## Login e banco (Supabase)

1. Rode `supabase/schema.sql` no SQL Editor do Supabase.
2. Preencha `config.js` com a Project URL e a anon public key.
3. Crie o usuário em Authentication → Users e desligue novos cadastros.

Sem `config.js` preenchido o site funciona como antes, salvando só no navegador.
