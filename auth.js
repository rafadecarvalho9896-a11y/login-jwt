/* Login com JWT — funções de autenticação compartilhadas.
   API pública de demonstração: https://dummyjson.com (ver docs em /docs/auth).
   O fluxo é REAL: o login devolve um JWT (accessToken) e um refreshToken. */
'use strict';

const API_BASE = 'https://dummyjson.com';
const TOKEN_KEY = 'login-jwt-access-token';
const REFRESH_KEY = 'login-jwt-refresh-token';
// O login pede um token de 30 minutos; guardamos a expiração para exibir a contagem.
const EXPIRACAO_MINUTOS = 30;

function obterAccessToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function obterRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

function salvarSessao(dados) {
  localStorage.setItem(TOKEN_KEY, dados.accessToken);
  localStorage.setItem(REFRESH_KEY, dados.refreshToken);
}

function limparSessao() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

function decodificarJwt(token) {
  const partes = token.split('.');
  if (partes.length !== 3) throw new Error('Token JWT inválido.');
  const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
  const binario = atob(base64);
  const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function expiracaoDoToken() {
  const token = obterAccessToken();
  if (!token) return null;
  try {
    const payload = decodificarJwt(token);
    return payload.exp ? payload.exp * 1000 : null;
  } catch (e) {
    return null;
  }
}

/* POST /auth/login — devolve accessToken (JWT) e refreshToken. */
async function fazerLogin(usuario, senha) {
  let resposta;
  try {
    resposta = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: usuario, password: senha, expiresInMins: EXPIRACAO_MINUTOS }),
    });
  } catch (e) {
    throw new Error('Não foi possível falar com a API. Verifique sua conexão e tente novamente.');
  }

  if (!resposta.ok) {
    if (resposta.status === 400 || resposta.status === 401) {
      throw new Error('Usuário ou senha inválidos. Confira as credenciais de demonstração na tela de login.');
    }
    throw new Error(`A API respondeu com erro ${resposta.status}. Tente novamente em instantes.`);
  }

  const dados = await resposta.json();
  salvarSessao(dados);
  return dados;
}

/* POST /auth/refresh — novo accessToken sem pedir a senha de novo. */
async function renovarToken() {
  const refreshToken = obterRefreshToken();
  if (!refreshToken) throw new Error('Não há refreshToken salvo. Faça login novamente.');

  let resposta;
  try {
    resposta = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken, expiresInMins: EXPIRACAO_MINUTOS }),
    });
  } catch (e) {
    throw new Error('Não foi possível falar com a API. Verifique sua conexão e tente novamente.');
  }

  if (!resposta.ok) {
    limparSessao();
    throw new Error('A sessão expirou. Faça login novamente.');
  }

  const dados = await resposta.json();
  salvarSessao(dados);
  return dados;
}

/* GET /auth/me — dados do usuário dono do token.
   Se o token expirou (401), tenta renovar uma vez e repete a chamada. */
async function buscarUsuarioAtual() {
  let token = obterAccessToken();
  if (!token) throw new Error('Você não está autenticado. Faça login para continuar.');

  let resposta = await fetch(`${API_BASE}/auth/me`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (resposta.status === 401) {
    await renovarToken();
    token = obterAccessToken();
    resposta = await fetch(`${API_BASE}/auth/me`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  if (!resposta.ok) {
    if (resposta.status === 401 || resposta.status === 403) {
      limparSessao();
      throw new Error('Sessão inválida ou expirada. Faça login novamente.');
    }
    throw new Error(`A API respondeu com erro ${resposta.status}. Tente novamente em instantes.`);
  }

  return resposta.json();
}

function sair() {
  limparSessao();
  window.location.replace('index.html');
}
