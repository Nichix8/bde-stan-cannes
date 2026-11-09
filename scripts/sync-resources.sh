#!/usr/bin/env bash
# Sync script for BDE Stanislas Cannes resources folder with Google Drive
set -euo pipefail

# Ensure gdrive CLI is available in PATH
if ! command -v gdrive &> /dev/null; then
  if [ -x "$HOME/.gemini/antigravity/bin/gdrive" ]; then
    export PATH="$HOME/.gemini/antigravity/bin:$PATH"
  else
    echo "Error: gdrive CLI not found. Please ensure the gdrive plugin is configured." >&2
    exit 1
  fi
fi

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RESOURCES_DIR="$ROOT_DIR/resources"

echo "=== Synchronizing BDE Stanislas Cannes Resources ==="
mkdir -p "$RESOURCES_DIR/bde-mandate-26-27"
mkdir -p "$RESOURCES_DIR/past-projects/seven"
mkdir -p "$RESOURCES_DIR/past-projects/la-nuit"
mkdir -p "$RESOURCES_DIR/past-projects/gradu-elias"
mkdir -p "$RESOURCES_DIR/past-projects/proyecto-lea"
mkdir -p "$RESOURCES_DIR/past-projects/templates-finances"

echo "Pulling current BDE Mandate files..."
gdrive readonly export 18WhBn5rUYZ45KEEalVy1U1a6xUmpzJGuXxjXujXwQHM "$RESOURCES_DIR/bde-mandate-26-27/bde-26-27.xlsx" --format xlsx
gdrive readonly export 1JrtFiCp-r0qayE9zlrn4fTTBTIEHzHKGRBXzMcxq1Pk "$RESOURCES_DIR/bde-mandate-26-27/cosas-pa-hacer-bde.md" --format md
gdrive readonly download 15YcYM-MsHTliZ8Dn3U2mOTVTrcBx_ngR --out "$RESOURCES_DIR/bde-mandate-26-27/listes-classes-26-27.xlsx"
gdrive readonly export 1HYV9ubpMz4cHdsSeR8q-8-CjFwFujEIlCtdpcUB0ae8 "$RESOURCES_DIR/bde-mandate-26-27/lista-de-pagos-adhesion.xlsx" --format xlsx
gdrive readonly export 18ERWwtHP-mN7rWY2HMWd-F1wvLL3xODKbvRumEOkgZE "$RESOURCES_DIR/bde-mandate-26-27/registro-de-adhesiones.xlsx" --format xlsx
gdrive readonly export 1Uq5QeQNiD837jd6p149lP1JsbW6K2gHm2vBbJWlwj6s "$RESOURCES_DIR/bde-mandate-26-27/compte-rendu-reunion-delegues.md" --format md

echo "Pulling Seven project files..."
gdrive readonly export 1wX7FKersUgRRfMf2ANQM0F8BBSXWzxi3WudgM_24Kco "$RESOURCES_DIR/past-projects/seven/organisation-seven-2024.md" --format md
gdrive readonly export 1PqAYe4kG1HRkPqAXuoszc7Kagm9XOC-941N0LkWCfTQ "$RESOURCES_DIR/past-projects/seven/seven-17-mai-suivi-et-budget.xlsx" --format xlsx

echo "Pulling La Nuit files..."
gdrive readonly export 18buj-zWx65h55ItG4ePYpASXVcZ6zxcpU4L6_hbMBOc "$RESOURCES_DIR/past-projects/la-nuit/la-nuit-bar-economie-et-logistique.md" --format md
gdrive readonly export 1YG40EkPSwE7i5r9verUNkREeUmVVW-nZ-9Ex05M_aLo "$RESOURCES_DIR/past-projects/la-nuit/la-nuit-permis-inau-agadu.md" --format md
gdrive readonly export 1o9GRvaOlMe4Awke7bepl8vOu8SEdbI92zU-3e09eSQM "$RESOURCES_DIR/past-projects/la-nuit/nuit-wmp-notes.md" --format md
gdrive readonly export 1_mMHA_lI_Q4BJsAc7ZNxysczo4Lhc_hWRpXf7LfZagE "$RESOURCES_DIR/past-projects/la-nuit/lista-la-nuit-2.xlsx" --format xlsx
gdrive readonly export 1V6qtAIPnGIISSLRsAYyV-aqdqn96omVlNLT2LwFjZ_w "$RESOURCES_DIR/past-projects/la-nuit/lista-la-nuit-28-02.xlsx" --format xlsx

echo "Pulling Gradu Elias files..."
gdrive readonly export 1_wagHYIzPwqajkIP_DGwHOpS6mPLt69l2kyiPON-xTc "$RESOURCES_DIR/past-projects/gradu-elias/gradu-elias-suivi.xlsx" --format xlsx

echo "Pulling Proyecto Lea files..."
gdrive readonly export 1AfqhnRLk_GiE895932y95e6ayWwD2JZ6lsLoMoNq_4g "$RESOURCES_DIR/past-projects/proyecto-lea/proyecto-lea-liste-finale.xlsx" --format xlsx
gdrive readonly download 1qZWGAWzmXkXQ4wGSp6oqzzVm411SiXGU --out "$RESOURCES_DIR/past-projects/proyecto-lea/proyecto-lea-liste-v4.xlsx"

echo "Pulling templates & finance files..."
gdrive readonly export 1ZbAQHnU1qGSg1gQQnZavuMCEEpQjeYJZNaXflIS_sII "$RESOURCES_DIR/past-projects/templates-finances/inauguration-gen25-controle-acces.xlsx" --format xlsx
gdrive readonly export 1ojv6Qb3jR09_51ZZvaPT8nG6YOBR_3KajLW2gSuXQt4 "$RESOURCES_DIR/past-projects/templates-finances/budget-annuel-structure.xlsx" --format xlsx

echo "=== Sync complete! ==="
