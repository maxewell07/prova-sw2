const searchInput = document.querySelector('#searchInput');
const searchBtn = document.querySelector('#searchBtn');
const resultados = document.querySelector('#resultados');
const mensagemErro = document.querySelector('#mensagemErro');


const limparHTML = (html) => {
  if (!html) return 'Sinopse não disponível.';
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
};


const mostrarErro = (mensagem) => {
  mensagemErro.innerHTML = mensagem;
};


const limparErro = () => {
  mensagemErro.innerHTML = '';
};


const buscarFilmes = async (query) => {
  const response = await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`);
  if (!response.ok) {
    throw new Error('Erro ao conectar com a API.');
  }
  const data = await response.json();
  return data;
};

const renderizarResultados = (resultadosAPI) => {
  if (resultadosAPI.length === 0) {
    resultados.innerHTML = `<p class="loading">Nenhum resultado encontrado para essa busca.</p>`;
    return;
  }

  resultados.innerHTML = resultadosAPI.map(({ show }) => {
    const titulo = show.name || 'Sem título';
    const ano = show.premiered ? show.premiered.substring(0, 4) : 'Ano desconhecido';
    const generos = show.genres && show.genres.length > 0 ? show.genres.join(', ') : 'Sem gênero';
    const sinopse = limparHTML(show.summary);
    const sinopseResumida = sinopse.length > 150 ? sinopse.substring(0, 150) + '...' : sinopse;

    const imagemHTML = show.image && show.image.medium
      ? `<img src="${show.image.medium}" alt="Poster de ${titulo}">`
      : `<div class="card-sem-imagem">🎬</div>`;

    return `
      <div class="card">
        ${imagemHTML}
        <div class="card-info">
          <p class="card-titulo">${titulo}</p>
          <p class="card-ano">📅 ${ano}</p>
          <p class="card-genero">🎭 ${generos}</p>
          <p class="card-sinopse">${sinopseResumida}</p>
        </div>
      </div>
    `;
  }).join('');
};


const pesquisar = async () => {
  const query = searchInput.value.trim();

  
  if (!query) {
    limparErro();
    mostrarErro('⚠️ Por favor, digite o nome de um filme ou série.');
    return;
  }

  limparErro();
  resultados.innerHTML = `<p class="loading">🔍 Buscando...</p>`;

  try {
    const dados = await buscarFilmes(query);
    renderizarResultados(dados);
  } catch (error) {
    resultados.innerHTML = '';
    mostrarErro('❌ Erro de conexão. Verifique sua internet e tente novamente.');
    console.error(error);
  }
};


searchBtn.addEventListener('click', pesquisar);

searchInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    pesquisar();
  }
});
