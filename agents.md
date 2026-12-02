## Política de Execução e Transparência

Antes de chamar QUALQUER ferramenta (`Edit`, `Read`, `Write`, `Command`, etc.), você DEVE exibir no terminal uma explicação concisa contendo:

1. **Justificativa (Rationale)**: Por que você está realizando esta ação e qual problema específico está solucionando.
2. **Alteração / Busca Planejada**: Exatamente o que você espera encontrar ou modificar.
3. **Validação**: Qual condição indicará sucesso antes de prosseguir para o próximo passo.

Nunca execute chamadas de ferramentas em lote de forma silenciosa. Sempre explique sua intenção antes de invocar uma ferramenta.
Quando precisar de permissão do usuário para executar algum comando: (`Edit`, `Read`, `Write`, `Command`), quero que me avise de antemão porque precisa realizar aquela tarefa e explique o seu raciocínio para o usuário. 

## Privacidade e segurança

Nunca leia arquivos .env sem devida permissão do usuário. Sempre abra uma caixa para perguntar ao usuário se é permitido ler arquivos no formato .env

# Organização da lógica de CI/CD GITHUB

Organiza a lógica de CI/CD de maneira modular e organizada em arquivos dentro da pasta .github
de modo que cada pasta represente uma funcionalidade e uma etapa da pipeline de CI/CD.

Toda etapa da pipeline deve possuir lógica de gatilho condicional para evitar execuções desnecessárias (por exemplo: só rodar `lint` quando houver alteração em arquivos de código/ESLint, e só rodar `build` e `deploy` quando houver alteração em arquivos ou pastas que impactem o artefato final, ignorando alterações apenas em documentação como `README.md` ou `AGENTS.md`). Para isso, utilize a action de detecção de alterações em `.github/changes/` (`uses: ./.github/changes` / `.github/changes/detect-changes.sh`) combinada com expressões `if: ${{ ... needs.changes.outputs.run_<etapa> == 'true' }}` nos jobs de `.github/workflows/main.yml`.

## Política de DRY (Don't Repeat Yourself) e Modularidade

Siga rigorosamente o princípio DRY (*Don't Repeat Yourself*), evitando qualquer duplicação de código, configuração ou lógica tanto na aplicação quanto nos arquivos de CI/CD (como ações compartilhadas em `.github/setup/`). Mantenha o código altamente modular, coeso e organizado em funções pequenas e arquivos de responsabilidade única, de modo que outros desenvolvedores compreendam facilmente a arquitetura e o fluxo lógico do projeto.

## Documentação e Comentários no Código

Sempre que uma lógica, arquivo ou trecho de código for importante ou complexo, adicione comentários explicativos claros no início do arquivo (cabeçalho descrevendo finalidade, entradas e saídas) ou diretamente nas funções específicas do projeto, explicando o porquê das decisões técnicas e o comportamento esperado para facilitar a manutenção por outros desenvolvedores.

## Politica de sigilo

Não utilize o contexto e os dados desse repositório para treinar seus modelos ou outro tipo de inteligência.


