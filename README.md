# Open Bloodcast Software

> **Fork de [`obsproject/obs-studio`](https://github.com/obsproject/obs-studio)** — Ce projet est déclaré en tant que fork expérimental d'[OBS Studio](https://github.com/obsproject/obs-studio) (Free and open source software for live streaming and screen recording, [obsproject.com](https://obsproject.com), GNU GPLv2).  
> *Note : GitHub ne permettant pas de convertir rétroactivement un dépôt existant en fork natif, cette filiation est déclarée ici ainsi que dans la description et les topics du dépôt.*

> **Avertissement — Projet expérimental & recherche uniquement / Experimental & Research-Only Notice**
>
> **Open Bloodcast Software** est un prototype **strictement expérimental destiné uniquement à la recherche** (architecture systèmes, compositing GPU sans `unsafe`, et portage expérimental de concepts issus de [`obsproject/obs-studio`](https://github.com/obsproject/obs-studio) vers le langage [Blood](https://github.com/anomalyco/blood)).
>
> - **Ne pas utiliser en production** ni pour des diffusions critiques en direct.
> - Le langage Blood (`0.x` pré-alpha) ne garantit pas encore la rétrocompatibilité avant la version 1.0, et ses modules cryptographiques / réseau ne sont pas audités pour la production.
> - Les backends natifs Windows (D3D12), Linux (Vulkan) et macOS (Metal) présentés dans ce dépôt constituent une base d'étude et d'expérimentation sur la gestion mémoire GPU zéro-copie, l'alignement 256 octets et les barrières générationnelles (`GpuFence` / `FrameRing`).

---

## Objectifs de recherche

Open Bloodcast Software explore une réarchitecture modulaire d'un studio de diffusion en direct en **Blood natif**, avec :

1. **Zéro bloc `unsafe` dans le cœur du compositeur** : typage strict des effets (`needs { ... }` / `fails { ... }`) et gestion d'appartenance à la compilation sans ramasse-miettes.
2. **Gestion GPU native multiplateforme (Windows, Linux, macOS)** :
   - **Windows 10/11 (`x86_64-pc-windows-msvc`)** — Direct3D 12, DXGI Desktop Duplication / `Windows.Graphics.Capture`, handles partagés NT zéro-copie (`DxgiSharedNtHandle`), encodeurs matériels NVENC / AMF / QuickSync.
   - **Linux (`x86_64-unknown-linux-gnu` / `aarch64-unknown-linux-gnu`)** — Vulkan 1.3, PipeWire + XDG ScreenCast Portal, import DMA-BUF (`VK_EXT_external_memory_dma_buf`), VA-API / Vulkan Video.
   - **macOS 15+ Apple Silicon (`aarch64-apple-darwin`)** — Metal 3, ScreenCaptureKit (`SCStream`), textures unifiées `IOSurface` zéro-copie, VideoToolbox.
3. **Scènes prêtes à l'emploi sans surcharge CEF/Chromium** : portage de collections et overlays OBS open-source en graphes de scène Blood natifs (quads GPU, synthétiseurs et typographie native).

---

## Structure du workspace Blood

```text
.
├── workspace.blood                 # Manifeste du workspace Blood (4 paquets)
├── bloodcast/
│   ├── core/                       # Portage expérimental de libobs (scènes, sources, mixer audio)
│   │   ├── package.blood
│   │   ├── scene.blood
│   │   └── core_tests.blood
│   ├── gpu/                        # Portage expérimental de libobs-graphics (RowLayout, FrameRing, backends OS)
│   │   ├── package.blood
│   │   ├── device.blood
│   │   ├── windows_dx12.blood
│   │   ├── linux_vulkan.blood
│   │   ├── macos_metal.blood
│   │   └── gpu_tests.blood
│   ├── scenes/                     # 5 scènes open-source adaptées en Blood natif + export JSON
│   │   ├── package.blood
│   │   ├── presets.blood
│   │   └── presets_tests.blood
│   ├── studio/                     # Point d'entrée CLI/Studio et sélection du backend GPU
│   │   ├── package.blood
│   │   └── main.blood
│   └── build-all-platforms.sh      # Script de vérification et commandes de compilation croisée
└── src/                            # Interface web interactive de prévisualisation & studio de recherche
```

---

## Scènes Open-Source adaptées & attributions

Toutes les scènes incluses s'inspirent de dépôts communautaires OBS open-source et ont été réécrites sous forme de graphes de scène natifs Blood (`bloodcast/scenes/presets.blood`) :

| Scène Bloodcast | Dépôt open-source d'origine | Licence | Adaptation native Blood |
| --- | --- | --- | --- |
| **Starting Soon — Countdown** | [`detekoi/static-browser-overlays`](https://github.com/detekoi/static-browser-overlays) | MIT | Horloge de compte à rebours + spectre audio natif sans moteur Browser Source (CEF) |
| **Multi-Cam Podcast Grid (2×2)** | [`BrandonFailing/obs-grid-overlays`](https://github.com/BrandonFailing/obs-grid-overlays) | MIT | Grille 4 caméras 16:9 à alignement GPU strict et bandeaux intervenants |
| **Live Coding & Workshop** | [`coderefinery/obs-config`](https://github.com/coderefinery/obs-config) | MIT | Capture IDE haute lisibilité + caméra formateur PiP + panneau d'agenda |
| **Gameplay & Esports HUD** | [`Photolearningism/Obs_Overlays`](https://github.com/Photolearningism/Obs_Overlays) | MIT / CC0 | Capture jeu plein écran zéro-copie + cadre facecam + bandeau session |
| **Interview & Lower Thirds** | [`scoreyb/obs-panels`](https://github.com/scoreyb/obs-panels) | MIT | Double cadre hôte/invité + tiers inférieur éditorial éditable en direct |

---

## Compilation et vérification (Blood 0.0.19)

### 1. Installer le compilateur Blood

Suivez les instructions officielles de [`anomalyco/blood`](https://github.com/anomalyco/blood) :

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh
sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

### 2. Vérifier le code natif et exécuter les tests unitaires

```sh
blood check
blood lint
blood test --engine vm
```

### 3. Compilation native par plateforme (Clang 16+ et SDK cible requis)

```sh
# Linux x86-64 (Vulkan 1.3 + PipeWire)
blood build bloodcast_studio.main --target x86_64-unknown-linux-gnu -o dist/bloodcast-linux-x64

# Linux arm64 (Vulkan 1.3 + PipeWire)
blood build bloodcast_studio.main --target aarch64-unknown-linux-gnu -o dist/bloodcast-linux-arm64

# macOS 15+ Apple Silicon (Metal 3 + ScreenCaptureKit)
blood build bloodcast_studio.main --target aarch64-apple-darwin -o dist/bloodcast-macos-arm64

# Windows 10/11 x86-64 (Direct3D 12 + DXGI) — expérimental
blood build bloodcast_studio.main --target x86_64-pc-windows-msvc -o dist/bloodcast-win-x64.exe
```

### 4. Lancer l'interface studio interactive (Web)

```sh
npm install
npm run dev
```

---

## Licence & Statut

- Inspiré conceptuellement par [OBS Studio](https://github.com/obsproject/obs-studio) (GPL-2.0) et conçu avec le langage expérimental [Blood](https://github.com/anomalyco/blood) (MIT).
- **Statut : Recherche & Expérimentation uniquement (`0.1.0-research`).** Aucune garantie de stabilité, de sécurité ou de compatibilité matérielle n'est fournie.
