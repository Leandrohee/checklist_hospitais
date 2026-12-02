#!/usr/bin/env bash
# ==============================================================================
# Arquivo: .github/changes/detect-changes.sh
# Finalidade: Detectar arquivos alterados no evento GitHub (push, pull_request ou
#   workflow_dispatch) e definir flags booleanas para executar apenas as etapas
#   necessárias da pipeline, evitando desperdício em mudanças apenas de docs.
#
# Entradas (variáveis de ambiente):
#   - EVENT_NAME: Nome do evento GitHub (ex.: push, pull_request, workflow_dispatch)
#   - BASE_SHA: SHA base da comparação (opcional em push inicial)
#   - HEAD_SHA: SHA alvo da comparação (padrão: HEAD)
#   - REF_NAME: Nome da branch atual (ex.: main)
#   - GITHUB_OUTPUT: Caminho do arquivo de outputs do GitHub Actions
#   - CHANGED_FILES_OVERRIDE: Lista separada por quebra de linha (opcional, para testes)
#
# Saídas (escritas em GITHUB_OUTPUT):
#   - run_lint: 'true' | 'false'
#   - run_typecheck: 'true' | 'false'
#   - run_build: 'true' | 'false'
#   - run_deploy: 'true' | 'false'
# ==============================================================================

set -euo pipefail

EVENT_NAME="${EVENT_NAME:-push}"
BASE_SHA="${BASE_SHA:-}"
HEAD_SHA="${HEAD_SHA:-HEAD}"
REF_NAME="${REF_NAME:-}"

# Em execuções manuais (workflow_dispatch), habilita todas as etapas de verificação
# e permite deploy caso executado na branch main.
if [[ "${EVENT_NAME}" == "workflow_dispatch" ]]; then
  echo "Execução manual (workflow_dispatch): habilitando lint, typecheck e build."
  deploy_flag="false"
  if [[ "${REF_NAME}" == "main" ]]; then
    deploy_flag="true"
  fi
  {
    echo "run_lint=true"
    echo "run_typecheck=true"
    echo "run_build=true"
    echo "run_deploy=${deploy_flag}"
  } >> "${GITHUB_OUTPUT}"
  exit 0
fi

# Obtém a lista de arquivos alterados entre BASE_SHA e HEAD_SHA (ou no commit atual).
get_changed_files() {
  if [[ -n "${CHANGED_FILES_OVERRIDE:-}" ]]; then
    printf '%s\n' "${CHANGED_FILES_OVERRIDE}"
    return 0
  fi

  local zero_sha="0000000000000000000000000000000000000000"
  if [[ -n "${BASE_SHA}" && "${BASE_SHA}" != "${zero_sha}" ]] && git cat-file -e "${BASE_SHA}^{commit}" 2>/dev/null; then
    git diff --name-only "${BASE_SHA}" "${HEAD_SHA}"
  elif git rev-parse "${HEAD_SHA}~1" >/dev/null 2>&1; then
    git diff --name-only "${HEAD_SHA}~1" "${HEAD_SHA}"
  else
    git ls-tree -r --name-only "${HEAD_SHA}"
  fi
}

# Verifica se algum arquivo da lista corresponde a qualquer expressão regular informada.
matches_any_regex() {
  local files="$1"
  shift
  local pattern
  for pattern in "$@"; do
    if printf '%s\n' "${files}" | grep -Eq "${pattern}"; then
      return 0
    fi
  done
  return 1
}

CHANGED_FILES="$(get_changed_files | sed '/^$/d' | sort -u)"

echo "Arquivos alterados detectados:"
if [[ -z "${CHANGED_FILES}" ]]; then
  echo "  (nenhum arquivo alterado)"
else
  while IFS= read -r file_path; do
    echo "  - ${file_path}"
  done <<< "${CHANGED_FILES}"
fi

# Arquivos puramente documentais ou informativos nunca devem disparar etapas de código/build.
NON_DOC_FILES="$(printf '%s\n' "${CHANGED_FILES}" | grep -Ev '^((README|AGENTS|agents|CHANGELOG|LICENSE)(\.md)?|docs/.*|.*\.md|\.gitignore)$' || true)"

run_lint="false"
run_typecheck="false"
run_build="false"
run_deploy="false"

if [[ -n "${NON_DOC_FILES}" ]]; then
  # Padrões de código e configuração compartilhada
  if matches_any_regex "${NON_DOC_FILES}" \
    '^src/' \
    '^eslint\.config\.(mjs|js|cjs)$' \
    '^tsconfig\.json$' \
    '^package(-lock)?\.json$' \
    '^\.github/(setup|lint|changes|workflows/main\.yml)'; then
    run_lint="true"
  fi

  if matches_any_regex "${NON_DOC_FILES}" \
    '^src/' \
    '^tsconfig\.json$' \
    '^next\.config\.(ts|mjs|js)$' \
    '^package(-lock)?\.json$' \
    '^\.github/(setup|typecheck|changes|workflows/main\.yml)'; then
    run_typecheck="true"
  fi

  # Apenas alterações que afetam o artefato estático final (out/) disparam build
  if matches_any_regex "${NON_DOC_FILES}" \
    '^src/' \
    '^public/' \
    '^next\.config\.(ts|mjs|js)$' \
    '^postcss\.config\.(mjs|js|cjs)$' \
    '^tsconfig\.json$' \
    '^package(-lock)?\.json$' \
    '^\.github/(setup|build|changes|workflows/main\.yml)'; then
    run_build="true"
  fi

  # Deploy só ocorre em push na branch main quando o artefato final ou a etapa de deploy muda
  if [[ "${EVENT_NAME}" == "push" && "${REF_NAME}" == "main" ]]; then
    if [[ "${run_build}" == "true" ]] || matches_any_regex "${NON_DOC_FILES}" '^\.github/deploy/'; then
      run_build="true"
      run_deploy="true"
    fi
  fi
fi

echo "Resultados da matriz condicional:"
echo "  run_lint=${run_lint}"
echo "  run_typecheck=${run_typecheck}"
echo "  run_build=${run_build}"
echo "  run_deploy=${run_deploy}"

{
  echo "run_lint=${run_lint}"
  echo "run_typecheck=${run_typecheck}"
  echo "run_build=${run_build}"
  echo "run_deploy=${run_deploy}"
} >> "${GITHUB_OUTPUT}"
