/* Login com JWT — lógica da área protegida (dashboard.html). */
'use strict';

const $ = (seletor) => document.querySelector(seletor);
let intervaloContagem = null;

function mostrarErro(mensagem) {
  const erro = $('#erro');
  erro.textContent = mensagem;
  erro.hidden = false;
}

function esconderErro() {
  $('#erro').hidden = true;
}

function tokenEncurtado(token) {
  if (!token) return '—';
  return token.length > 40 ? `${token.slice(0, 20)}…${token.slice(-16)}` : token;
}

function formatarTempoRestante(milissegundos) {
  if (milissegundos <= 0) return 'expirado';
  const minutos = Math.floor(milissegundos / 60000);
  const segundos = Math.floor((milissegundos % 60000) / 1000);
  if (minutos <= 0) return `${segundos}s`;
  return `${minutos}min ${String(segundos).padStart(2, '0')}s`;
}

function atualizarPainelToken() {
  const token = obterAccessToken();
  $('#token-exibido').textContent = tokenEncurtado(token);

  const expiracao = expiracaoDoToken();
  if (!expiracao) {
    $('#expiracao-token').textContent = 'não informada no token';
    $('#status-token').textContent = 'Token presente, expiração desconhecida.';
    return;
  }

  const atualizar = () => {
    const restante = expiracao - Date.now();
    $('#expiracao-token').textContent =
      `${new Date(expiracao).toLocaleTimeString('pt-BR')} (faltam ${formatarTempoRestante(restante)})`;
    $('#status-token').textContent = restante > 0 ? 'Token válido.' : 'Token expirado — renove ou saia e entre de novo.';
  };
  atualizar();
  if (intervaloContagem) clearInterval(intervaloContagem);
  intervaloContagem = setInterval(atualizar, 1000);
}

function renderPerfil(usuario) {
  $('#perfil').hidden = false;
  $('#nome-usuario').textContent = `${usuario.firstName} ${usuario.lastName}`;
  $('#usuario-login').textContent = `@${usuario.username}`;
  $('#email-usuario').textContent = usuario.email || '—';
  $('#genero-usuario').textContent = usuario.gender === 'female' ? 'Feminino' : usuario.gender === 'male' ? 'Masculino' : (usuario.gender || '—');

  const iniciais = `${(usuario.firstName || '?')[0]}${(usuario.lastName || '')[0]}`.toUpperCase();
  const avatar = $('#avatar-iniciais');
  const foto = $('#foto-usuario');
  avatar.textContent = iniciais;

  if (usuario.image) {
    foto.src = usuario.image;
    foto.alt = `Foto de ${usuario.firstName} ${usuario.lastName}`;
    foto.hidden = false;
    avatar.hidden = true;
    foto.addEventListener('error', () => {
      foto.hidden = true;
      avatar.hidden = false;
    }, { once: true });
  }
}

async function carregarDashboard() {
  esconderErro();
  try {
    const usuario = await buscarUsuarioAtual();
    renderPerfil(usuario);
    $('#resposta-api').textContent = JSON.stringify(usuario, null, 2);
    atualizarPainelToken();
  } catch (e) {
    mostrarErro(e.message || 'Não foi possível carregar a área protegida.');
    if (!obterAccessToken()) {
      setTimeout(() => window.location.replace('index.html'), 1500);
    }
  }
}

async function renovar() {
  esconderErro();
  const botao = $('#btn-renovar');
  botao.disabled = true;
  botao.textContent = 'Renovando...';
  try {
    await renovarToken();
    $('#status-token').textContent = 'Token renovado com sucesso.';
    atualizarPainelToken();
    await carregarDashboard();
  } catch (e) {
    mostrarErro(e.message || 'Não foi possível renovar o token.');
    if (!obterAccessToken()) {
      setTimeout(() => window.location.replace('index.html'), 1500);
    }
  } finally {
    botao.disabled = false;
    botao.textContent = 'Renovar token';
  }
}

function inicializar() {
  $('#btn-sair').addEventListener('click', sair);
  $('#btn-renovar').addEventListener('click', renovar);
  $('#btn-testar').addEventListener('click', carregarDashboard);
  carregarDashboard();
}

document.addEventListener('DOMContentLoaded', inicializar);
