const API_URL = "http://localhost:3000/personagens"
const lista = document.getElementById("lista")
const toggleFormBtn = document.getElementById("toggleFormBtn")
const casaveisFiltro = document.getElementById("casaveisFiltro")
const modal = document.getElementById("modal")
const closeModal = document.getElementById("closeModal")
const form = document.querySelector("#modal form") // pega o único formulário dentro do modal
const casavelInput = document.getElementById("casavel")

// abrir modal
function abrirModal() {
  modal.style.display = "flex"
}

// fechar modal
function fecharModal() {
  modal.style.display = "none"
  form.reset()
  document.getElementById("id").value = ""
}

toggleFormBtn.addEventListener("click", abrirModal)
closeModal.addEventListener("click", fecharModal)
window.addEventListener("click", (e) => {
  if (e.target === modal) fecharModal()
})

// carregar personagens
async function carregarPersonagens() {
  lista.innerHTML = ""
  const res = await fetch(API_URL)
  let personagens = await res.json()

  if (casaveisFiltro.checked) {
    personagens = personagens.filter(p => p.casavel)
  }

  personagens.forEach(p => {
    const card = document.createElement("div")
    card.classList.add("card-personagem")
    card.style.border = "1px solid #000"
    card.style.padding = "10px"
    card.style.margin = "10px 0"
    card.style.borderRadius = "5px"

    card.innerHTML = `
      <img src="${p.imagem}" alt="${p.nome}" width="100">
      <h3>${p.nome} (${p.idade} anos)</h3>
      <p><b>Profissão:</b> ${p.profissao}</p>
      <p>${p.descricao}</p>
      <button onclick="editarPersonagem(${p.id})">Editar</button>
      <button onclick="deletarPersonagem(${p.id})">Excluir</button>
    `
    lista.appendChild(card)
  })
}

casaveisFiltro.addEventListener("change", carregarPersonagens)

// salvar personagem
form.addEventListener("submit", async (e) => {
  e.preventDefault()
  const id = document.getElementById("id").value
  const nome = document.getElementById("nome").value
  const idade = document.getElementById("idade").value
  const profissao = document.getElementById("profissao").value
  const imagem = document.getElementById("imagem").value
  const descricao = document.getElementById("descricao").value
  const casavel = casavelInput.checked

  const personagem = { nome, idade, profissao, imagem, descricao, casavel }

  if (id) {
    await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(personagem)
    })
  } else {
    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(personagem)
    })
  }

  fecharModal()
  carregarPersonagens()
})

// editar personagem
async function editarPersonagem(id) {
  const res = await fetch(`${API_URL}?id=${id}`)
  const data = await res.json()
  const p = data[0]

  if (!p) {
    alert("Personagem não encontrado")
    return
  }

  abrirModal()
  document.getElementById("id").value = p.id
  document.getElementById("nome").value = p.nome
  document.getElementById("idade").value = p.idade
  document.getElementById("profissao").value = p.profissao
  document.getElementById("imagem").value = p.imagem
  document.getElementById("descricao").value = p.descricao
  casavelInput.checked = p.casavel
}

// deletar personagem
async function deletarPersonagem(id) {
  if (!confirm("Tem certeza que deseja excluir?")) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" })
    if (!res.ok) {
      alert("Não foi possível excluir o personagem")
      return
    }
    carregarPersonagens()
  } catch (err) {
    alert(err.message)
  }
}

carregarPersonagens()
