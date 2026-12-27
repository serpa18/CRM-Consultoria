# Ares CRM

![PHP](https://img.shields.io/badge/PHP-7.4%2B-777BB4?style=flat-square&logo=php&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Storage](https://img.shields.io/badge/Storage-JSON%20%2B%20flock-0E1015?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-C43C7B?style=flat-square)

CRM web leve, responsivo e sem dependências de build ou banco de dados externo, desenvolvido para **consultorias fitness e treinadores online** acompanharem leads comerciais, alunos ativos, vencimentos, renovações e faturamento em um único lugar.

![Dashboard Hoje do Ares CRM](docs/preview-dashboard.png)

---

## Capturas de tela

| Funil de Vendas (Kanban) | Alunos Ativos & Renovações |
| :---: | :---: |
| ![Funil Kanban](docs/preview-funil.png) | ![Alunos Ativos](docs/preview-alunos.png) |

| Financeiro & MRR | Tela de Login |
| :---: | :---: |
| ![Financeiro](docs/preview-financeiro.png) | ![Login do CRM](docs/preview-login.png) |

<p align="center">
  <strong>Versão Mobile (390px)</strong><br><br>
  <img src="docs/preview-mobile.png" alt="Ares CRM no celular" width="320">
</p>

---

## Principais funcionalidades

- **Acesso fechado e seguro**
  - Autenticação por número de WhatsApp (com DDD) e senha.
  - Sessões PHP com cookie `HttpOnly`, `SameSite=Lax` e `Secure` em HTTPS.
  - Suporte a `password_verify` (bcrypt) com upgrade transparente de hashes legados no login.
  - Arquivos de dados protegidos contra acesso HTTP direto via `.htaccess`.
- **Hoje (Resumo diário)**
  - KPIs em tempo real: **Alunos Ativos**, **MRR Estimado**, **Em Negociação** e **Taxa de Conversão**.
  - Resumo clicável por etapa do funil.
  - Painéis de alertas do dia: **Renovações & Vencimentos** (vencidos ou vencendo nos próximos 7 dias) e **Follow-ups de Leads** (hoje ou atrasados), com disparo direto no WhatsApp.
- **Funil de Vendas (Leads)**
  - Visualização em **Kanban** (com drag-and-drop entre `Novo Lead`, `Em Conversa`, `Proposta Enviada`, `Fechado` e `Perdido`) e em **Lista** com filtros.
  - Busca instantânea sem perda de foco, ficha completa com histórico de anotações e exportação **CSV** (protegida contra *formula injection*).
  - **Conversão em 1 clique:** transforma um lead em aluno ativo, calcula o vencimento conforme o plano e já registra o lançamento no Financeiro.
- **Alunos Ativos & Renovações**
  - Filtros com contagem (`Todos`, `Ativos`, `Vencendo ≤7d`, `Vencidos`, `Pausados/Cancel.`).
  - Ordenação por vencimento, nome (A → Z), mais recentes ou maior valor.
  - **Renovação em 1 clique:** soma os dias do plano sobre a data atual ou sobre o vencimento vigente e registra o pagamento automaticamente.
- **Financeiro**
  - Recebido no mês atual, MRR estimado, ticket médio, pagamentos pendentes, distribuição por plano e histórico dos últimos lançamentos.
- **Configurações**
  - Planos da consultoria editáveis (nome, duração em dias e valor padrão).
  - Templates prontos de WhatsApp editáveis com variáveis `{nome}`, `{plano}` e `{vencimento}`.
  - Gestão de administradores com acesso ao CRM e troca de senha pessoal.

---

## Stack & Arquitetura

- **Back-end:** PHP 7.4+ (API REST em `api.php` com escrita atômica `LOCK_EX`).
- **Front-end:** SPA em Vanilla JavaScript (ES6+), HTML5 e CSS3 (Grid / Flexbox, dark mode responsivo com barra inferior no mobile).
- **Persistência:** arquivos JSON protegidos em `data/` (`admins.json` e `crm.json`).

```text
ares-crm/
├── api.php                 # API REST autenticada (auth, leads, alunos, renovações, financeiro, config)
├── index.html              # Shell da SPA com meta noindex, nofollow
├── .htaccess               # Bloqueio de listagem, JSON/logs e headers de segurança
├── assets/
│   ├── css/styles.css      # Design system responsivo (desktop + mobile)
│   ├── js/app.js           # Estado, roteamento de views, Kanban, modais e integração com API
│   └── img/                # Logo e ícone
├── data/
│   ├── .htaccess           # Bloqueio HTTP direto ao diretório de dados
│   ├── admins.example.json # Exemplo de conta administradora demo
│   └── crm.example.json    # Planos, templates e dados fictícios para demonstração
└── docs/
    ├── preview-dashboard.png   # Resumo diário (Hoje)
    ├── preview-funil.png       # Funil Kanban de leads
    ├── preview-alunos.png      # Tabela de alunos e renovações
    ├── preview-financeiro.png  # Métricas financeiras e MRR
    ├── preview-login.png       # Tela de login restrita
    └── preview-mobile.png      # Visualização responsiva mobile
```

---

## Como rodar localmente

Requer **PHP 7.4+** (com extensão JSON padrão).

```bash
git clone https://github.com/serpa18/ares-crm.git
cd ares-crm

# Crie os arquivos locais de dados a partir dos exemplos
cp data/admins.example.json data/admins.json
cp data/crm.example.json data/crm.json

# Suba o servidor embutido do PHP
php -S 127.0.0.1:8000
```

Acesse `http://127.0.0.1:8000/` e entre com a conta de demonstração:

- **WhatsApp:** `(11) 99999-0001`
- **Senha:** `demo1234`

> **Importante:** antes de usar em produção, troque a senha em **Configurações → Alterar Minha Senha** ou crie seus próprios administradores e remova a conta demo.

---

## Deploy em hospedagem compartilhada (cPanel / Apache / LiteSpeed)

1. Envie os arquivos para a pasta raiz do domínio ou subdomínio (ex.: `crm.seudominio.com.br`).
2. Copie `data/admins.example.json` para `data/admins.json` e `data/crm.example.json` para `data/crm.json` (garantindo permissão de escrita para o PHP na pasta `data/`).
3. Ative **HTTPS (SSL)** para que o cookie de sessão trafegue com a flag `Secure`.

---

## Segurança & Privacidade

- Os arquivos reais `data/admins.json` e `data/crm.json` estão listados no `.gitignore` e **não fazem parte deste repositório**.
- Todos os exemplos incluídos usam dados 100% fictícios.
- Em servidores Apache/LiteSpeed, os arquivos `.htaccess` bloqueiam o acesso público direto a qualquer `.json` ou `.log`. Se usar Nginx, adicione uma regra `deny all;` equivalente para `/data/`.

---

## Licença

Distribuído sob a licença **MIT**. Veja [LICENSE](LICENSE) para mais detalhes.
