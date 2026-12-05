# DNAPass Password Generator v0.2.0

**Release Date:** December 5th, 2026

Released on 	2025/07/13 	

Last updated 	2026/12/05 

Web Generator 	[DNAPass · Generator](https://dnapass.gerivan.me/dnapass.html) · 🇧🇷 [Gerador](https://dnapass.gerivan.me/dnapass-pt.html)

Interactive Viewer 	[DNAPass · Overview](https://dnapass.gerivan.me/) · 🇧🇷 [Visão geral](https://dnapass.gerivan.me/index-pt.html)

Publisher 	[gerivanc](https://github.com/gerivanc/)

Contact 	[ask@gerivan.me](mailto:ask@gerivan.me)

Changelog [Changelog](https://github.com/gerivanc/dnapass-password-generator/blob/main/CHANGELOG.md)

Release Notes [RELEASE.md](https://github.com/gerivanc/dnapass-password-generator/blob/main/RELEASE.md)

Reporting Issues	[Report a](https://github.com/gerivanc/dnapass-password-generator/issues/new/choose)

---

## 📋 Overview
The **🧬 DNAPass Password Generator** v0.2.0 is now available! This release is a complete **redesign of the web version**, now sharing the visual identity of [gerivan.me](https://gerivan.me/), available in **English and Brazilian Portuguese**, and hardened with a strict Content-Security-Policy. The password generation algorithm — on the web and in the C++ CLI — is **unchanged** from v0.1.5, so every guarantee (CSPRNG, character minimums, bias-free sampling) carries over as is.

---

## ✨ What's New
- **gerivan.me design system ("Neon Chamfer")**: black canvas, cyan neon with magenta/violet accents, chamfered HUD frames, bracket tags, glitch title, ambient constellation background, fixed top bar with scroll progress, side rail and a new footer.
- **The original DNA TV helix stays**: the double-helix animation is the one visual kept from the previous design, moved verbatim to its own files. It still shows the *Project DNA* (SHA-256) on the overview and the *Password DNA* (HMAC-SHA-256 under an ephemeral key) on the generator.
- **🇧🇷 Portuguese version**: [index-pt.html](https://dnapass.gerivan.me/index-pt.html) and [dnapass-pt.html](https://dnapass.gerivan.me/dnapass-pt.html), with an **EN / PT** switch in the top bar (or the <kbd>L</kbd> key), `hreflang` links and translated generator messages.
- **New generator interface**: switches for each character type, a length slider with quick presets (12, 16, 20, 32, 64, 128), a colour-coded password (uppercase, lowercase, digits, special), a strength badge, an entropy meter, inline validation and keyboard shortcuts (<kbd>G</kbd> generate, <kbd>C</kbd> copy).
- **Display options** (as on gerivan.me): light / dark theme, text size A / A+ / A++, animations on / off and high contrast — saved only in your browser.
- **New install card (PWA)** with an EN / PT switch and a **⤓** button in the top bar; the offline cache (`dnapass-v0.2.0`) now covers both languages.
- **New icons and social images**: a chamfered octagon with a DNA double helix (favicon, Apple touch icon, PWA icons, maskable icon) and 1200×630 preview images in English and Portuguese.
- **Security hardening**: strict CSP on every page (no inline code, no third-party requests — Google Fonts replaced by self-hosted OFL fonts), plus `security.txt`, `robots.txt`, `sitemap.xml` and a custom 404 page.
- **Removed**: the "SECURITY BREACH DETECTED" overlay and the right-click / F12 / DevTools blocking (no real protection for open-source code, and it got in the way of users and accessibility tools), the old 1 MB icons and the unused Jekyll configuration.
- **Unified contact**: the maintainer can now be reached at [ask@gerivan.me](mailto:ask@gerivan.me).

### 🔁 Unchanged from v0.1.5
- Generation rules and options in the C++ CLI (`--length`, `--no-uppercase`, `--no-lowercase`, `--no-digits`, `--no-special`, `--quiet`, `--help`, `--version`) — only the version number changed.
- The operating system CSPRNG in the CLI and the Web Crypto API in the browser, with rejection sampling and a Fisher–Yates shuffle.
- The automated test suite (`ctest`), still validating 19,360 passwords per run.

---

# 📋 Requirements

Update and install the environments required for the installation. 

```bash
sudo apt update
sudo apt install git
sudo apt install cmake
sudo apt install g++
sudo apt install clang
```

After installing the environments, confirm and verify the installed versions. 

```bash
git --version
cmake --version
g++ --version
clang --version
```

---

# 💾 Installation

Cloning the repository to install packages.

```bash
git clone https://github.com/gerivanc/dnapass-password-generator.git
cd dnapass-password-generator
mkdir build
cd build
cmake ..
cmake --build .
```

---

# 🛠 Command Line Interface
## Usage

### Method 1. Call the function by question to generate the password by choosing between 8-128 characters. Entering password output length to 24 characters:

```bash
./dnapass_generator
```

Example of generated password with 24 characters: 
```bash
┌──(user㉿parrot)-[~/dnapass-password-generator/build]
└─$ ./dnapass_generator
Enter the password length (8 to 128): 
Copyright © 2025-2026 Gerivan Costa dos Santos
DNAPass Password Generator v0.2.0 - Generate secure passwords inspired by DNA sequences
Author: gerivanc
GitHub: https://github.com/gerivanc/dnapass-password-generator
MIT License: https://github.com/gerivanc/dnapass-password-generator/blob/main/LICENSE.md

Generated password: =attcgaAcg3c%gcggc?cgC&5
----------

Settings:
  Include uppercase: YES
  Include lowercase: YES
  Include digits: YES
  Include special characters: YES

Used words: GCAACTGCAA, GAGC, ggcc, CATCAT
Ambiguity resolution log:
  GCANNTGCAN -> GCAACTGCAA
  NNGC -> GAGC
  ggcc -> ggcc
  CATCAT -> CATCAT

Password analysis:
  Length: 24
  Uppercase: 2
  Lowercase: 16
  Digits: 2
  Special characters: 4
  Entropy (estimated): 155.80 bits

Note: the entropy shown is a charset-based upper bound. DNAPass builds
passwords from a fixed, public set of sequences, so the real guessing
entropy is lower. Use 16+ characters for high-security accounts.
```

### Method 2. - Automated Mode. Call to generate the password by choosing a 32-character password. In the function, enter the number of characters between 8 and 128.

```bash
echo "32" | ./dnapass_generator
```

### Method 3. - Command-line options. Generate a 16-character password without special characters:

```bash
./dnapass_generator --length 16 --no-special
```

Example output:
```
┌──(user㉿parrot)-[~/dnapass-password-generator/build]
└─$ ./dnapass_generator --length 16 --no-special

Copyright © 2025-2026 Gerivan Costa dos Santos
DNAPass Password Generator v0.2.0 - Generate secure passwords inspired by DNA sequences
Author: gerivanc
GitHub: https://github.com/gerivanc/dnapass-password-generator
MIT License: https://github.com/gerivanc/dnapass-password-generator/blob/main/LICENSE.md

Generated password: Ct3caCcaGtta9cgt
----------

Settings:
  Include uppercase: YES
  Include lowercase: YES
  Include digits: YES
  Include special characters: NO

Used words: TCTAGA, GGTACC, CCGTAG
Ambiguity resolution log:
  TCTAGA -> TCTAGA
  GGTACC -> GGTACC
  CCRTAG -> CCGTAG

Password analysis:
  Length: 16
  Uppercase: 3
  Lowercase: 11
  Digits: 2
  Special characters: 0
  Entropy (estimated): 95.27 bits

Note: the entropy shown is a charset-based upper bound. DNAPass builds
passwords from a fixed, public set of sequences, so the real guessing
entropy is lower. Use 16+ characters for high-security accounts.
```

Other examples:
```bash
./dnapass_generator -l 64 --quiet                  # print only the password
./dnapass_generator 20 --no-uppercase --no-digits  # positional length
./dnapass_generator --help                         # list all options
```

> 🔐 **Tip**: `--quiet` prints only the password, without the sequence log, which is useful for scripts and avoids leaving the password's building blocks in your terminal history.

---

## 📬 Feedback
Help us improve by reporting issues using our [issue template](https://github.com/gerivanc/dnapass-password-generator/blob/main/.github/ISSUE_TEMPLATE/issue_template.md), or write to [ask@gerivan.me](mailto:ask@gerivan.me).

Thank you for supporting **DNAPass Password Generator**! 🚀🔑

---

#### Copyright © 2025-2026 Gerivan Costa dos Santos
