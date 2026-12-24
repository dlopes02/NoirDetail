# Noir Detail

Site institucional da Noir Detail para apresentar serviços de limpeza detalhada e detailing premium ao domicílio para automóveis e motociclos.

- Repositório: [github.com/dlopes02/NoirDetail](https://github.com/dlopes02/NoirDetail)
- Site: `https://noirdetail.pt`

## Visão Geral

Página única, moderna e responsiva (360px a 1920px+ com container desktop expandido para `1560px`) que permite:

- Apresentar a marca Noir Detail, o estúdio móvel interativo (Auto & Moto) e as garantias do serviço ao domicílio
- Explorar fichas técnicas de Exterior, Interior e Motor com etapas incluídas, duração estimada e adição direta do extra de Motor
- Consultar a tabela de preços e selecionar packs ou serviços diretamente nos cartões com sincronização em tempo real
- Montar a marcação com estimativa indicativa de valor e tempo estimado em tempo real, marca/modelo, zona e preferência de horário
- Esclarecer dúvidas numa secção de perguntas frequentes
- Contactar por WhatsApp (incluindo acesso rápido flutuante), Email, Instagram e TikTok

## Tecnologias

- **HTML5**: estrutura semântica do site
- **CSS3**: Design System Dual-Surface com tokens em `:root`, container desktop de `1560px`, animações GPU (`transform`/`opacity`) e suporte a `prefers-reduced-motion`
- **JavaScript (vanilla)**: barra de progresso de scroll, menu mobile, animações ao scroll, navegação ativa, spotlight e tilt 3D/parallax no Hero (com alternância Auto/Moto por clique em ecrãs táteis), cartões interativos de serviços/preços, estimador de valor/duração, FAQ, toasts, cópia de contactos, botão flutuante WhatsApp e submissão do formulário
- **Node.js + Express**: servidor local e backend de validação das marcações (`helmet`, `express-rate-limit`, `nodemailer`, `dotenv`)
- **Cloudflare Turnstile**: CAPTCHA opcional contra bots (ativo quando as chaves estão definidas)

Sem frameworks externos no frontend e sem dependência de plataformas de alojamento específicas.

## Estrutura do Projeto

```bash
NoirDetail/
├── files/
│   ├── MavenPro-*.ttf (fontes Maven Pro)
│   ├── noir-detail-favicon.svg
│   ├── noir-detail-logo.svg
│   └── noir-detail-share.png
├── index.html
├── style.css
├── script.js
├── server.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

## Como Executar

### Localmente com Node.js (recomendado)

Requer Node.js instalado.

1. Instalar dependências: `npm install`
2. (Opcional) Copiar `.env.example` para `.env` e ajustar as variáveis descritas abaixo
3. Iniciar o servidor: `npm start` (ou `npm run dev` com reinício automático via `node --watch`)
4. Abrir `http://localhost:3000` no navegador

### Abrir `index.html` diretamente (modo fallback)

Se o `index.html` for aberto sem servidor (`file://`), o site continua totalmente funcional: o formulário não usa backend nem CAPTCHA e abre diretamente o WhatsApp ou o Gmail Web com a mensagem completa (viatura, modelo, localidade, horário, serviço, extras, estimativa e tempo estimado).

### Variáveis de Ambiente (`.env`)

| Variável | Descrição | Por omissão |
| --- | --- | --- |
| `PORT` | Porta do servidor | `3000` |
| `WHATSAPP_NUMBER` | Número de WhatsApp (formato internacional, sem `+`) | `351925070415` |
| `CONTACT_EMAIL` | Email de destino das marcações | `dario@noirdetail.pt` |
| `ALLOWED_ORIGINS` | Origens autorizadas (separadas por vírgulas) | `https://www.noirdetail.pt,https://noirdetail.pt,http://localhost:3000,http://127.0.0.1:3000` |
| `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Chaves do Cloudflare Turnstile (CAPTCHA ativo quando ambas existem) | vazio |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE` | Envio de email via SMTP (opcional) | vazio |
| `MAIL_FROM`, `MAIL_TO` | Remetente e destinatário do SMTP | `CONTACT_EMAIL` |

Sem SMTP configurado, a opção Email devolve um link `mailto:` aberto diretamente sem criar um separador vazio no navegador.

## Funcionalidades

### Página Inicial & Barra de Progresso

- Cabeçalho fixo com emblema monograma **ND** em moldura chanfrada e barra de progresso de leitura (`.scroll-progress`) animada via `transform: scaleX(...)`
- Proposta de valor com 3 níveis de CTA: WhatsApp (primário), Email (secundário) e Ver preços (terciário)
- Palco de estúdio 3D interativo (`.hero-stage`) com spotlight, tilt 3D e parallax subtil em desktop (respeitando `prefers-reduced-motion`)
- Alternância entre **Coupé** e **Mota Desportiva** (no hover em desktop ou por toque/clique em dispositivos táteis) com feixe de brilho na pintura, gotas/enxaguamento, ondulações de água e reflexo invertido no piso molhado
- Destaque para serviços rápidos desde 30€

### Faixa de Garantias (`.trust-strip`)

- Transição escura (`#121118`) entre o Hero e os Serviços com 4 pilares do serviço ao domicílio: **100% Ao Domicílio**, **Produtos Seguros**, **Auto, SUV & Moto** e **Pagamento no Final**

### Serviços Interativos (`#servicos`)

- Fichas técnicas para **01 Exterior**, **02 Interior** e **03 Motor** com 3 etapas incluídas e badge de duração estimada (`~1h`, `1h30–2h`, `~45 min`)
- Em **Exterior** e **Interior**, ação `Ver preços` com ligação direta à tabela de preços (`#prices`)
- Em **Motor**, botão toggle `Adicionar extra +20€` / `Extra adicionado` (`aria-pressed`) que ativa ou desativa o extra `Limpeza de Motor` no estimador em tempo real com toast de confirmação

### Tabela de Preços Interativa

- Pack Detail (75€), Exterior (30€), Interior (45€) e Manutenção Regular (35€; ou 20€ Exterior / 20€ Interior em separado)
- Cada cartão tem um botão `Selecionar pack` / `Selecionar serviço` que alterna para estado ativo (`Pack selecionado` / `Serviço selecionado`, `aria-pressed`), destaca o cartão, sincroniza com o estimador e apresenta toast de confirmação

### Seletor Rápido + Estimador de Valor e Tempo (formulário)

- **Botão "Limpar seleção"**: repõe viatura (`Automóvel`), serviço (`Outro / A combinar`), extras, preferência de horário (`Flexível`) e sincroniza a mensagem sem sobrescrever texto personalizado
- **Viatura:** Automóvel (base), SUV / Carrinha (+10€, +30 min) e Motociclo (sob avaliação, desde 25€, com aviso contextual caso seja selecionado o serviço Interior)
- **Serviço:** Pack Detail (`~3h15`), Exterior (`~1h`), Interior (`~1h45`), Manutenção Regular (`~1h15`) ou Outro / A combinar (`A confirmar`)
- **Extras:** Limpeza de Motor (+20€, +45 min) e Remoção de pelos / sujidade intensa (+15€, +30 min)
- **Detalhes práticos opcionais:** `Marca / Modelo da viatura`, `Localidade / Zona` e seletor compacto de `Preferência de horário` (`Flexível`, `Manhã`, `Tarde`, `Fim de semana`)
- **Resumo em tempo real:** exibe lado a lado a estimativa indicativa e o tempo estimado (`tabular-nums`), incluindo todos os detalhes automaticamente no payload de `POST /api/contact` e na mensagem de fallback

### Processo

- Timeline de 3 passos (horizontal em desktop, vertical em mobile)

### Contacto e Redes Sociais

- Formulário com validação anti-spam: rate limit no cliente e no servidor, honeypot, tempo mínimo de preenchimento e CAPTCHA Turnstile (com `resetCaptcha()` também após redirecionamento bem-sucedido)
- Painel com Instagram, TikTok e WhatsApp, e botões de cópia rápida (email e WhatsApp) com toast de confirmação

### FAQ

- Acordeão acessível (`aria-expanded` / `aria-controls`) com 6 perguntas sobre duração, requisitos no local, motociclos/SUVs, Manutenção Regular, pagamento e valores

### Ações Rápidas de UX

- Botão flutuante de WhatsApp (`.floating-whatsapp`, após `scrollY > 320`) com rate-limit client-side, posicionado acima de `.back-to-top` sem sobreposição com `.toast`
- Botão "Voltar ao topo" após `scrollY > 520`
- `Escape` fecha o dropdown de marcação e o menu mobile
- O menu mobile fecha ao clicar fora ou ao passar para largura desktop (`> 1024px`)
- `.cursor-glow` desativado em dispositivos táteis e com `prefers-reduced-motion`

## Design e Identidade Visual

Estética **Dual-Surface** preservada a 100% (`Hero Escuro → Faixa de Garantias Escura → Serviços Claro → Preços Escuro → Processo Claro → Contacto Escuro → FAQ Claro → Footer Escuro`):

- **Obsidiana** `#0E0E13`, `#15141B`, `#1F1D27`, `#17161E` e `#0C0C10` nas superfícies escuras
- **Branco gloss** `#FDFFFC` e pérola `#F5F4F8` nas superfícies claras
- **Rosa carmim** `#EE4266` (hover `#FF597B`, sobre claro `#C8244C`) como cor de assinatura e `#C8C5CC` como detalhe metálico
- Container expandido para `1560px` (`--container-pad: clamp(1rem, 3vw, 2.75rem)`) mantendo limites confortáveis de leitura nos blocos de texto
- Identidade com emblema monograma **ND** e favicon/logo vetoriais dedicados (`noir-detail-logo.svg`, `noir-detail-favicon.svg`)
- Tipografia **Maven Pro** (pesos estáticos `Regular`, `Medium`, `Bold`, `ExtraBold` e `Black`) com `tabular-nums` em preços, durações e números
- Menu mobile com `100dvh`, alvos de toque de `44px–48px` e suporte a `env(safe-area-inset-bottom)`

## Segurança

- `helmet` com Content Security Policy restritiva
- `express-rate-limit` em `POST /api/contact` (5 pedidos / 10 minutos)
- Verificação de origem (`ALLOWED_ORIGINS`), honeypot `website`, tempo mínimo de 2500ms e sanitização de todos os campos (`name`, `contact`, `vehicleModel`, `location`, `timeSlot`, `message`, `vehicle`, `service`, `extras`, `estimate`, `duration`)

## Links

- [Instagram](https://www.instagram.com/noir.detail/)
- [TikTok](https://www.tiktok.com/@noir.detail)
- [WhatsApp](https://wa.me/351925070415)
- [Repositório no GitHub](https://github.com/dlopes02/NoirDetail)

---

@ Noir Detail
