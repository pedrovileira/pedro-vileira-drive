# PEDRO VILEIRA — DRIVE

Aplicação administrativa independente para organizar projetos e arquivos de mídia.
Projeto preparado para um repositório e deploy próprios, por exemplo:
`drive.pedrovileira.com`.

## O que está incluído

- Login privado com cookie assinado no servidor.
- Painel de projetos com criação, edição, exclusão e status `draft`/`published`.
- Upload direto para Cloudinary usando assinatura gerada no servidor.
- Metadados de projetos e mídias armazenados no Upstash Redis.
- Organização de imagens e vídeos por projeto.
- Marcação de capa, ordenação e remoção de itens do catálogo.
- Layout responsivo escuro, adequado para desktop, tablet e celular.
- Segredos mantidos exclusivamente no servidor.

## Requisitos

- Node.js 20.9 ou superior.
- Conta Cloudinary.
- Banco Upstash Redis.
- Projeto Vercel (opcional para deploy).

## Instalação local

1. Extraia o ZIP.
2. Abra a pasta no VS Code.
3. Execute `npm install`.
4. Copie `.env.example` para `.env.local`.
5. Preencha as variáveis com credenciais reais. Nunca publique `.env.local`.
6. Execute `npm run dev` e abra `http://localhost:3000`.

## Deploy

1. Crie um repositório GitHub vazio, por exemplo `pedro.viliera-drive`.
2. Envie o conteúdo desta pasta para o repositório.
3. Importe o repositório na Vercel.
4. Configure todas as variáveis de `.env.example` nas Environment Variables da Vercel.
5. Faça o deploy.
6. Em Vercel > Settings > Domains, adicione `drive.pedrovileira.com`.
7. Configure no Cloudflare exatamente o registro DNS indicado pela Vercel. Não altere os registros do domínio raiz nem de `links`.

## Modelo de dados

Os registros usam o prefixo `DRIVE_REDIS_PREFIX` (padrão `pvdrive:v1`) e chaves:
- `...:project-ids` — lista de IDs de projetos.
- `...:project:<id>` — JSON de cada projeto e seus metadados de mídia.

Cada projeto contém `id`, `slug`, `title`, `description`, `status`, `coverMediaId`,
`createdAt`, `updatedAt` e `media[]`. Cada mídia contém `id`, `publicId`, `secureUrl`,
`resourceType`, `format`, `bytes`, `width`, `height`, `alt`, `order` e `createdAt`.

## IMPORTANTE: integração com o portfólio

Este ZIP entrega o Drive independente. Ele **não altera automaticamente** o código de
`pedrovileira.com`. Para que projetos publicados no Drive apareçam no portfólio sem
novo deploy, o portfólio precisa receber uma integração única para ler o mesmo schema
ou consumir uma API autenticada/validada.

Antes de apontar o portfólio para este banco:
1. Faça backup dos dados existentes.
2. Compare o schema atual do portfólio (inclusive vídeos) com o schema `pvdrive:v1`.
3. Implemente no portfólio um leitor somente de projetos `published`.
4. Preserve o renderer, rotas, SEO e URLs atuais.
5. Não exponha registros `draft` nem URLs de mídia privada.
6. Faça migração idempotente dos projetos existentes; não crie arquivos fictícios.

Não reutilize diretamente as chaves Redis antigas sem auditar o formato. O prefixo novo
evita colisão, mas significa que a sincronização com o portfólio ainda precisa ser feita.

## Segurança

- `DRIVE_ADMIN_PASSWORD`, `DRIVE_SESSION_SECRET`, token Redis e segredo Cloudinary
  são variáveis server-only. Não use prefixo `NEXT_PUBLIC_` nelas.
- Use senha forte e segredo de sessão aleatório.
- O painel não oferece cadastro público.
- Faça HTTPS via Vercel.
- Este projeto inicial não implementa múltiplos usuários, MFA, histórico de versões
  ou lixeira recuperável.
- A exclusão de mídia remove o item do catálogo Redis; a remoção física do Cloudinary
  deve ser feita no console Cloudinary até a integração de exclusão assinada ser adicionada.

## Scripts

- `npm run dev` — desenvolvimento.
- `npm run build` — build de produção.
- `npm start` — servidor de produção.


## Integração com o portfólio
Na primeira abertura autenticada do painel, se o catálogo Redis estiver vazio, os seis projetos legados do portfólio são importados como publicados. O projeto do portfólio precisa receber as variáveis `KV_REST_API_URL`, `KV_REST_API_TOKEN` e `DRIVE_REDIS_PREFIX=pvdrive:v1` no próprio projeto Vercel para ler as publicações.
