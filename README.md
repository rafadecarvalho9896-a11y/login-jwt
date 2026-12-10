# Login com JWT

Tela de login com autenticação **JWT real** contra a API pública de demonstração **DummyJSON** (https://dummyjson.com), feita em **HTML, CSS e JavaScript puros** (sem frameworks de build). Projeto de portfólio de Rafael Carvalho.

> A API é pública e de demonstração: os dados são fictícios e servem só para aprender e mostrar o fluxo. Nada aqui é um backend próprio nem um token simulado — o JWT vem da DummyJSON de verdade.

## Credenciais de demonstração

| Campo | Valor |
| --- | --- |
| Usuário | `emilys` |
| Senha | `emilyspass` |

Elas já aparecem na tela de login e o botão **Preencher automaticamente** completa o formulário.

## Como funciona o fluxo JWT (passo a passo)

1. **Login** — o formulário envia `POST https://dummyjson.com/auth/login` com `{ username, password, expiresInMins: 30 }`. A API devolve um `accessToken` (JWT, válido por 30 minutos) e um `refreshToken`.
2. **Armazenamento** — os dois tokens são salvos no `localStorage` do navegador (só para demonstração; em produção use cookies `httpOnly`).
3. **Área protegida** — `dashboard.html` tem uma guarda imediata: sem token salvo, o usuário é enviado de volta para o login antes mesmo da página carregar.
4. **Validação do token** — ao abrir o dashboard, o app chama `GET https://dummyjson.com/auth/me` com o cabeçalho `Authorization: Bearer <accessToken>` e exibe o perfil do usuário (nome, e-mail, gênero e foto vindos da API).
5. **Token expirado** — se a API responder `401`, o app tenta renovar sozinho: `POST https://dummyjson.com/auth/refresh` com o `refreshToken`, recebe um novo `accessToken` e repete a chamada. O botão **Renovar token** faz isso manualmente para demonstrar.
6. **Logout** — o botão **Sair** apaga os tokens do `localStorage` e volta para o login. Sem token, o dashboard não abre.

## O que a tela mostra

- Perfil do usuário autenticado (dados reais da API).
- O `accessToken` encurtado, a hora de expiração lida do payload do JWT (campo `exp`) e uma contagem regressiva ao vivo.
- A resposta completa de `GET /auth/me` em JSON.
- Erros em pt-BR: credenciais inválidas, sessão expirada e falha de rede têm mensagens claras.

## Como rodar

Não precisa instalar nada. **É preciso estar online**, porque o login chama a API DummyJSON. Abra o `index.html` no navegador — ou sirva a pasta como site estático:

```bash
python3 -m http.server 8000
# depois abra http://localhost:8000
```

> Abrir o arquivo direto (`file://`) também funciona para as chamadas `fetch`, mas servir por HTTP é o jeito recomendado — é como o projeto rodaria em produção.

Para testar a proteção: entre, copie o endereço do dashboard, clique em **Sair** e tente abrir o endereço copiado — você será enviado de volta para o login.

## Tecnologias

- HTML5 semântico
- CSS3 responsivo (mobile-first)
- JavaScript (ES6+) — `fetch`, `async/await`, `localStorage` e decodificação do payload JWT com `TextDecoder`
- API DummyJSON (`/auth/login`, `/auth/me`, `/auth/refresh`)

## Arquivos

| Arquivo | Descrição |
| --- | --- |
| `index.html` | Tela de login + credenciais de demonstração |
| `dashboard.html` | Área protegida, perfil e painel da sessão |
| `style.css` | Estilos, paleta laranja/roxo e layout responsivo |
| `auth.js` | Funções de autenticação (login, refresh, `/auth/me`, logout, decodificar JWT) |
| `login.js` | Lógica do formulário de login |
| `app.js` | Lógica do dashboard (perfil, contagem de expiração, renovação) |
| `README.md` | Este arquivo |

## Possíveis evoluções

- Cadastro de usuário (`POST /auth/register` não existe na DummyJSON; seria preciso um backend próprio)
- Interceptor de `fetch` que renova o token automaticamente em qualquer `401`
- Trocar o `localStorage` por cookies `httpOnly` com um backend próprio
