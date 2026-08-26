export function hashSenha(senha) {
  let hash = 5381
  for (let i = 0; i < senha.length; i += 1) {
    hash = ((hash << 5) + hash + senha.charCodeAt(i)) >>> 0
  }
  return hash.toString(16)
}

export function normalizarUsuario(usuario) {
  return usuario.trim().toLowerCase()
}
