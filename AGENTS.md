# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

---

# SaldoZen (`minhas-financas`)

Contexto do projeto para pessoas e ferramentas de IA.

## 1. O que é

App mobile de finanças pessoais **local-first**: 100% offline, dados só no SQLite do aparelho, sem servidor nem conta. Moeda R$, foco em Android (celular e tablet).

- **Stack:** React Native + Expo SDK 57, TypeScript, `expo-router` (abas), `expo-sqlite`, `react-native-chart-kit`, `expo-file-system` + `expo-sharing`.
- **Comandos:** `npm start`, `npm run android`, `npm run ios`, `npm run web`, `npm run lint`.
- **APK:** `eas build -p android --profile preview` (perfil `preview` em `eas.json` gera `.apk` instalável fora da Play Store; `--local` para buildar na máquina).

## 2. Estrutura e funcionalidades

```text
src/app/(tabs)/
├── index.tsx          # Home: saldo, total investido, entradas/saídas, pizza de despesas por categoria
├── transactions.tsx   # receitas/despesas; despesa tem método: Cartão de Crédito ou À Vista/Pix
├── investments.tsx    # aportes por categoria (Tesouro, Cripto, Renda Fixa, Ações...)
└── budgets.tsx        # metas mensais por categoria com barra de progresso + exportar CSV
src/database/database.ts   # conexão e CRUD do SQLite (tabelas transactions, investments, budgets)
src/constants/theme.ts     # tokens de tema (ainda não usados pelas telas das abas)
src/utils/                 # money.ts (formatar/ler R$), csv.ts (backup), confirm.ts (confirmação de exclusão)
```

- Layout usa `useSafeAreaInsets` (barra inferior não fica sob a navegação do Android) e `useWindowDimensions` (gráficos acompanham rotação/tablet).
- Backup: gera `financas_backup.csv` e abre o compartilhamento nativo.
- Autenticação biométrica foi testada e **removida** de propósito.

## 3. Pendências e roadmap de UI/UX

Débitos conhecidos:

- Espaçamentos e raios fora de um grid de 8px; cores fixas repetidas em cada tela; sombras duras; emoji em títulos.
- Valores são lidos por `parseCurrency` (`src/utils/money.ts`, aceita `1.299,90`), mas ainda falta máscara monetária em tempo real; a validação ainda usa `Alert.alert`.
- Botão de CSV deveria ir para o header/configurações.
- Itens de `FlatList` sem memoização, números sem `fontVariant: ['tabular-nums']`.
- Não há testes automatizados. O lint (`npm run lint`, ESLint do Expo) passa sem avisos.

Roadmap em 7 passos:

1. Centralizar tokens no `theme.ts` (grid 8px, paleta sóbria, sombras suaves).
2. Isolar o SQLite em hooks (`useFinancialSummary`, `useTransactions`, `useBudgets`, `useInvestments`).
3. Componentes base: `MoneyText`, `CategoryChip`, `SegmentedControl`, `ActionModal`.
4. Home: modo privacidade no saldo (ícone de olho) e gráfico donut.
5. Transações: `SectionList` agrupada por data e chips de categoria.
6. Metas: barra em 3 estados (verde < 70%, âmbar 70–99%, vermelho ≥ 100%) e CSV no header.
7. Investimentos: barra segmentada de alocação.

Ideias para depois: dark mode, filtro por mês, gráfico de evolução do patrimônio.

## 4. Diretrizes

1. Nada de rede: todo dado fica no SQLite local.
2. Valores sempre formatados com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
3. Não cite conversas, prompts nem caminhos absolutos (`C:\...`, `file:///...`) na documentação.
