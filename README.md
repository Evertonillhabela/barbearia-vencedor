# Barbearia Vencedor — sistema novo (fora do Muse)

Página pública do cliente + Painel do Dono, como site estático ligado ao
Supabase — o mesmo modelo que já funciona no Restaurante O Sabor Venezuelano.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | Página pública do cliente: serviços, preços, agendamento |
| `painel.html` | Painel do Dono: agenda, clientes, serviços, configurações (com login) |
| `config.js` | Endereço do banco (Supabase) e a chave pública — **preencher antes de publicar** |
| `storage-midias.sql` | Cria o bucket público `midias` do Storage (fotos dos serviços) — rodar no SQL Editor, ver Passo 3 |
| `README.md` | Este guia |

Visual (atualizado em 18/12/2026): cara de site profissional de
agendamento — marca "BV" em círculo dourado, nome em tipografia
elegante (Playfair Display), cartões de serviço com foto grande,
preço em destaque, etapas numeradas 1–4, rodapé com endereço e
horário. Preto/dourado refinado, mobile-first, sem texto sobrando.
O mesmo padrão visual vale para o painel do dono.

Banco: projeto Supabase **barbearia-vencedor**
(`https://dhcaleiztwmdelqmvago.supabase.co`), já criado e populado com o
schema e os dados iniciais (9 serviços, configurações, dias fechados,
agenda de Natal e os 148 clientes importados do Fill).

## Passo 1 · Colar a chave pública (anon) no `config.js`

1. Abra o painel do Supabase do projeto **barbearia-vencedor**.
2. Vá em **Project Settings → API**.
3. Copie a chave **anon public** (nos projetos novos aparece como
   **Publishable key**, começa com `sb_publishable_` ou `eyJ…`).
4. Abra o arquivo `config.js` e cole a chave entre as aspas:

```js
SUPABASE_ANON_KEY: "COLE_AQUI"
```

Essa chave **pode** ficar visível no site: quem protege os dados é o RLS
do banco (cliente sem login só lê o que é público e só consegue gravar
agendamento novo e cadastro de anunciante pendente; agenda e clientes só
o dono logado vê). **Nunca** use aqui a chave `service_role`/secreta.

Sem a chave colada, as páginas mostram o aviso "em configuração" e o
agendamento não funciona.

## Passo 2 · Criar o usuário do dono (login do painel)

1. No painel do Supabase, vá em **Authentication → Users → Add user**.
2. Crie o usuário com o e-mail do Everton e uma senha forte.
   **A senha é criada por ele, na tela segura — nunca pelo chat.**
3. Em **Authentication → Settings** (ou **Providers → Email**), **desligue
   o cadastro público** ("Allow new users to sign up" = desligado).
   Assim só existe o usuário do dono e ninguém mais consegue criar conta.
4. Teste: abra `painel.html`, entre com e-mail e senha. Sem login, a
   agenda e os clientes **não** podem aparecer.

## Passo 3 · Fotos dos serviços (Storage) — rodar ANTES de testar o upload

A foto de cada serviço fica no bucket público **`midias`** do Supabase
Storage e o endereço público é gravado em `servicos.foto_url`.

1. No painel do Supabase do projeto **barbearia-vencedor**, abra o
   **SQL Editor**, cole o conteúdo de **`storage-midias.sql`** e rode.
   Ele cria o bucket público `midias` e as políticas: leitura pública
   (a página do cliente mostra as fotos) e escrita/troca/remoção
   **só para usuário logado** (o dono, pelo painel). É idempotente:
   pode rodar de novo sem problema.
2. Só depois disso teste o upload: no **Painel do Dono → Serviços e
   preços**, cada serviço tem prévia da foto, botão **Enviar
   foto/Trocar foto** (arquivo de imagem de até 5 MB, enviado para
   `servicos/<slug>.<ext>`), botão **Remover foto** e um campo de
   **URL** como alternativa (colar o endereço de uma foto já hospedada
   e salvar o serviço).
3. Sem foto, a página do cliente mostra um fundo elegante com a
   **inicial do serviço** — nada quebra.

Sem rodar este SQL, o envio de foto no painel retorna erro (o bucket
ainda não existe) — o restante do sistema funciona normalmente.

## Passo 4 · Publicar no GitHub Pages (grátis)

> Netlify está pausado até 12/01/2027 (créditos), por isso o caminho
> desta fase é o GitHub Pages, na conta **Evertonillhabela**.

1. No GitHub, crie um repositório novo (ex.: `barbearia-vencedor`),
   pode ser público (o código não tem nenhum segredo — só a chave
   pública, que é pública por desenho).
2. Envie para o repositório os arquivos desta pasta:
   `index.html`, `painel.html`, `config.js` (já com a chave colada)
   e este `README.md`.
3. No repositório: **Settings → Pages → Build and deployment →
   Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. Aguarde 1–2 minutos. O site fica no ar em
   `https://evertonillhabela.github.io/barbearia-vencedor/`
   (página do cliente) e `…/painel.html` (painel do dono).
5. Atualizar o site depois = enviar os arquivos alterados de novo.
   Preço, serviço, horário e dia fechado o Everton muda **pelo painel**,
   sem republicar nada.

Domínio próprio (ex.: barbeariavencedor.com) é opcional, pago e só com
o ok do Everton, numa etapa separada. A página atual dentro do Muse
continua no ar até o link novo ser aprovado e divulgado.

## Como funciona (resumo)

- **Cliente** abre `index.html` → escolhe serviço, dia e hora (domingo,
  dia fechado e horário ocupado não aparecem) → a página calcula o preço
  pela função `calcular_preco` do banco (normal / exclusivo / especial)
  → **grava o agendamento no banco** e **só depois** abre o WhatsApp da
  barbearia com a mensagem pronta. Se a gravação falhar (sem internet),
  a página avisa e **não** abre o WhatsApp — não existe agendamento que
  o painel não tenha visto.
- **Foto do serviço**: o cartão na página do cliente mostra a foto de
  `servicos.foto_url`; sem foto, mostra a inicial do serviço num fundo
  dourado elegante. O Everton envia/troca/remove a foto pelo painel
  (bucket `midias`, ver Passo 3) — sem republicar nada.
- **Política de cancelamento (30 minutos)**: a página mostra o aviso
  na etapa de confirmação e de novo na tela final ("Precisa cancelar?
  Avise com pelo menos 30 minutos de antecedência pelo WhatsApp
  (12) 99194-1475, para não atrapalhar a agenda."), e a mensagem de
  WhatsApp de todo agendamento leva a linha "⚠️ Se precisar cancelar,
  avise com 30 min de antecedência, por favor." No painel, a política
  aparece como texto informativo nas Configurações (fixa nesta versão).
- **Horário exclusivo (20h–23h)**: aparece com o preço do exclusivo e o
  aviso de que depende da autorização do Everton.
- **Resumo falado**: antes de confirmar, a página fala (voz do aparelho,
  pt-BR) só serviço, dia e horário.
- **Cliente que já agendou**: nome e WhatsApp ficam salvos no aparelho
  dele e a etapa de digitar é pulada na próxima visita.
- **Anunciante**: cadastro pelo slider entra no banco como `pendente`
  e abre o WhatsApp para a barbearia — a chave Pix **não** é pública
  no banco; o Everton passa a chave na conversa. Depois do Pix, ele
  muda o anunciante para `ativo` no painel e o anúncio aparece no slider.
- **Painel do dono** (`painel.html`, com login): agenda do dia e próximos
  agendamentos com botões confirmar/concluir/cancelar/faltou, lançamento
  manual (usando o mesmo `calcular_preco`), clientes com busca e botão
  de WhatsApp, edição de serviços e dos três preços, configurações
  (WhatsApp, endereço, chave Pix, horários, dias fechados) e totais do
  dia e do mês (agendamentos confirmados/concluídos).
- **Alerta de agendamento novo**: com o painel **aberto**, ele confere o
  banco a cada 20 segundos; chegando agendamento da página, mostra a
  barrinha dourada, toca o toque de dois tons e fala o agendamento.
  Toque no botão **🔔 Ativar alerta sonoro** uma vez (o navegador exige
  um toque para liberar o som). Com o painel **fechado não toca nada** —
  quem avisa é o WhatsApp do cliente. Push de verdade é fase futura.

## Testes antes de divulgar o link (QA)

Como cliente (celular, sem login):

- [ ] A página abre e mostra os 9 serviços com os preços certos.
- [ ] Domingo e os dias 25/12, 26/12 e 01/01 aparecem riscados.
- [ ] No período temporário (até 19/12/2026) os horários são 9h–18h e
      **não** aparece horário exclusivo; a partir de 21/12 volta 8h–19h
      com exclusivo 20h–23h.
- [ ] Dias 23 e 24/12 mostram preço **especial**; dia 24/12 só até 18h.
- [ ] Agendar um corte às 21h mostra o preço do **exclusivo** e o aviso
      de autorização.
- [ ] Ao confirmar, o agendamento é gravado e o WhatsApp abre com a
      mensagem completa (serviço, dia, hora e valor) **incluindo a
      linha do cancelamento de 30 min**.
- [ ] Na etapa 4 e na tela final aparece o aviso da política de
      cancelamento (30 minutos, WhatsApp (12) 99194-1475).
- [ ] Serviço com foto mostra a foto no cartão; serviço sem foto
      mostra a inicial num fundo dourado.
- [ ] O mesmo horário, voltando na página, aparece **ocupado**.
- [ ] Desligar a internet e tentar confirmar: aparece o aviso de erro e
      o WhatsApp **não** abre.
- [ ] O resumo é falado em português (serviço, dia e horário).
- [ ] Agendar de novo no mesmo aparelho: nome/WhatsApp já vêm salvos.
- [ ] Cadastro de anunciante de teste: grava e abre o WhatsApp; o
      anúncio **não** aparece no slider ainda (está pendente).

Como dono (painel):

- [ ] Sem login, `painel.html` mostra só a tela de entrar.
- [ ] Login com o usuário criado funciona; e-mail errado/senha errada
      mostra erro e não entra.
- [ ] O agendamento de teste feito como cliente aparece na agenda e nos
      "Próximos agendamentos", com o selo "Página do cliente".
- [ ] Com o painel aberto, um novo agendamento de teste dispara a
      barrinha + toque + voz em até ~20 segundos (após ativar o som).
- [ ] Botões confirmar/concluir/cancelar/faltou mudam o status e os
      totais do dia/mês acompanham (só confirmado/concluído soma).
- [ ] Lançamento manual de agendamento grava com o preço calculado
      (testar um exclusivo às 21h) e aparece na agenda.
- [ ] Aba Clientes mostra os 148 importados; a busca acha por nome e
      por telefone; o botão abre o WhatsApp do cliente.
- [ ] Editar um preço de serviço, salvar, e conferir o novo preço na
      página do cliente (sem republicar nada).
- [ ] (Com o `storage-midias.sql` já rodado) Enviar uma foto para um
      serviço na aba Serviços: a prévia muda e a foto aparece no
      cartão da página do cliente. Trocar a foto substitui a anterior;
      **Remover foto** volta a mostrar a inicial do serviço.
- [ ] Colar a URL de uma foto no campo de URL de um serviço, salvar,
      e conferir que ela aparece na página do cliente.
- [ ] Nas Configurações, conferir a caixa informativa da política de
      cancelamento de 30 minutos.
- [ ] Adicionar um dia fechado de teste e conferir que a página do
      cliente risca esse dia; depois remover.
- [ ] Anunciante de teste: mudar para `ativo` no painel e conferir que
      aparece no slider da página; voltar para `pendente` some.
- [ ] Colar a chave Pix nas Configurações e salvar (ela **não** aparece
      para quem abre a página sem login).
- [ ] Botão Sair volta para a tela de login e esconde os dados.

## Pendências conhecidas (decisões do Everton)

- Durações de partida a confirmar: Barba 40 min, Sobrancelha 20 min,
  Alisamento 60 min (ele ajusta na aba Serviços).
- 4 telefones importados do Fill com 8 dígitos após o DDD (Davi, Fabio,
  Leo e Rosivaldo) — conferir se são fixos ou cadastro incompleto.
- Aprovar o link final do GitHub Pages antes de divulgar aos clientes.
