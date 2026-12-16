# Skills por função (find-skills, 2026-12-16)

Critério (do próprio find-skills): preferir ≥1K instalações e fonte reputada; <100 instalações = descartar.
**Nada foi instalado ainda** — são recomendações para você aprovar (`npx skills add <pacote> -g -y`).

## Especialista de Infraestrutura (Opus)
| Skill | Instalações | Decisão |
|---|---|---|
| microsoft/azure-skills@azure-enterprise-infra-planner | 773K | Recomendada (planejamento de infra; viés Azure — usar só a metodologia) |
| microsoft/azure-skills@azure-prepare | 902K | Opcional, só se houver nuvem Azure |
| pluginagentmarketplace/custom-plugin-nodejs@docker-deployment | 532 | Descartada por ora (<1K); Docker coberto pelo conhecimento base |
| j4flmao/agent-skills@devops-network-infrastructure | 19 | Descartada (baixíssima adoção) |
| rickydwilson-dcs/claude-skills@senior-network-infrastructure | 6 | Descartada |
| hive-intel/hive-skills@hive-network-infrastructure | 7 | Descartada |
| (dimensionamento de servidor/energia/refrigeração) | — | Nenhuma skill confiável encontrada → lógica própria em `simulate.ts` |

## Pesquisador de Preços (Haiku)
Todas as candidatas têm <100 instalações (crawlora-org/…@product-price-research 61; checkout-page/…@price-research 19) → **descartadas**. Usa a busca web da API + regra "sem fonte, sem preço".

## Projetista (Haiku)
| Skill | Instalações | Decisão |
|---|---|---|
| cloudai-x/threejs-skills@threejs-geometry | 38.3K | Recomendada (modelagem 3D) |
| majidmanzarpour/threejs-game-skills@threejs-3d-generator | 6.2K | Opcional |
| omer-metin/skills-for-antigravity@threejs-3d-graphics | 505 | Descartada (<1K) |

## Próxima rodada
Repetir o find-skills para cada nova sala (Segurança, Suporte, Desenvolvimento…) antes de criá-la.
