/* Login com JWT — lógica da tela de login (index.html). */
'use strict';

const $ = (seletor) => document.querySelector(seletor);

function mostrarErro(mensagem) {
  const erro = $('#erro');
  erro.textContent = mensagem;
  erro.hidden = false;
}

function esconderErro() {
  $('#erro').hidden = true;
}

async function enviarLogin(evento) {
  evento.preventDefault();
  esconderErro();

  const usuario = $('#campo-usuario').value.trim();
  const senha = $('#campo-senha').value;
  if (!usuario || !senha) {
    mostrarErro('Informe o usuário e a senha.');
    return;
  }

  const botao = $('#btn-entrar');
  botao.disabled = true;
  botao.textContent = 'Entrando...';

  try {
    await fazerLogin(usuario, senha);
    window.location.replace('dashboard.html');
  } catch (e) {
    mostrarErro(e.message || 'Não foi possível entrar. Tente novamente.');
    botao.disabled = false;
    botao.textContent = 'Entrar';
  }
}

function inicializar() {
  // Já autenticado? Vai direto para a área protegida.
  if (obterAccessToken()) {
    window.location.replace('dashboard.html');
    return;
  }

  $('#form-login').addEventListener('submit', enviarLogin);
  $('#btn-preencher').addEventListener('click', () => {
    $('#campo-usuario').value = 'emilys';
    $('#campo-senha').value = 'emilyspass';
    esconderErro();
    $('#campo-senha').focus();
  });
}

document.addEventListener('DOMContentLoaded', inicializar);
