# ⚡ Focus — Produtividade

Um app de produtividade pessoal com estética **Futuristic Zen** — glassmorphism, cores aurora e animações fluidas. Roda 100% no navegador, sem backend, sem instalação.

---

## Funcionalidades

- **Gestão de tarefas** — crie, edite e exclua tarefas com categoria, prioridade e tempo estimado
- **Progresso diário** — anel de progresso SVG animado com contagem em tempo real
- **Meu Propósito** — painel fixo na home para registrar sua motivação do dia
- **Filtros por categoria** — Dia, Faculdade e Trabalho
- **Resumo diário** — estatísticas, gráfico semanal e mensagem motivacional adaptativa
- **Aba Inspirar** — quote do dia + biblioteca de citações estoicas e de inovadores
- **Shimmer + quote toast** — animação e frase motivacional ao concluir uma tarefa
- **Haptic feedback** — vibração sutil em dispositivos móveis ao marcar tarefas
- **Persistência local** — tudo salvo no `localStorage`, sem conta ou login

---

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Markup | HTML5 semântico |
| Estilo | CSS3 puro (variáveis, animações, glassmorphism) |
| Lógica | Vanilla JavaScript (ES2020+) |
| Dados  | `localStorage` |
| Fonte  | Inter via Google Fonts |

Nenhuma dependência externa. Nenhum framework. Nenhum bundler.

---

## Estrutura

```
/
├── index.html        # Estrutura HTML e modais
├── css/
│   └── styles.css    # Design system completo
└── js/
    └── app.js        # Lógica, estado e renderização
```

---

## Como usar

1. Clone ou baixe o repositório
2. Abra `index.html` em qualquer navegador moderno
3. Pronto — não precisa de servidor

```bash
git clone https://github.com/seu-usuario/focus-produtividade.git
cd focus-produtividade
# abra index.html no navegador
```

---

## Armazenamento

Todos os dados ficam no `localStorage` do navegador:

| Chave | Conteúdo |
|-------|----------|
| `fp_name` | Nome do usuário |
| `fp_tasks` | Array de tarefas (JSON) |
| `fp_purpose` | Frase de propósito |
| `fp_weekly` | Histórico semanal por data |

---

## Otimizações de performance

- Animações 100% compositor (`transform` + `opacity`) — zero layout reflow
- `backdrop-filter` limitado a ~6 elementos fixos (modal, nav, toasts)
- `contain: layout style` nos cards para isolar cálculos de layout
- `touch-action: manipulation` elimina o delay de 300ms em mobile
- DOM cacheado no startup — sem `getElementById` em hot paths
- `snapshotToday()` debounced em 600ms para reduzir writes no localStorage
- Hint de `preconnect` para Google Fonts antes do parse do HTML

---

## Licença

MIT
