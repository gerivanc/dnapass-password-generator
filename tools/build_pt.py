#!/usr/bin/env python3
# DNAPass · builds the Brazilian Portuguese pages from the English ones.
#
#   docs/index.html    ->  docs/index-pt.html
#   docs/dnapass.html  ->  docs/dnapass-pt.html
#
# Usage (from the repository root, Python 3.8+, no dependencies):
#   python3 tools/build_pt.py
#
# Edit the English pages first, then run this script. Every English snippet in the
# tables below must be found exactly once or more; if a snippet changed in the
# English page, the script stops and names it so the translation can be updated.
import os, re, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs') + os.sep
def apply(s, pairs, page):
    for en, pt in pairs:
        if en not in s:
            sys.exit(f'[{page}] NOT FOUND: {en[:90]!r}')
        s = s.replace(en, pt)
    return s

COMMON = [
 ('<html lang="en"', '<html lang="pt-BR"'),
 ('<meta property="og:locale" content="en_US">\n<meta property="og:locale:alternate" content="pt_BR">', '<meta property="og:locale" content="pt_BR">\n<meta property="og:locale:alternate" content="en_US">'),
 ('<link rel="manifest" href="/site.webmanifest">', '<link rel="manifest" href="/site-pt.webmanifest">'),
 ('>Skip to content<', '>Pular para o conteúdo<'),
 ('<a class="brand" href="/"', '<a class="brand" href="/index-pt.html"'),
 ('aria-label="DNAPass — home"', 'aria-label="DNAPass — início"'),
 ('title="Accessibility &amp; display options"><span aria-hidden="true">Aa</span><span class="sr">Accessibility &amp; display options</span>', 'title="Acessibilidade e opções de exibição"><span aria-hidden="true">Aa</span><span class="sr">Acessibilidade e opções de exibição</span>'),
 ('title="Toggle light / dark theme"><span aria-hidden="true" class="th-i"></span><span class="sr">Toggle light / dark theme</span>', 'title="Alternar tema claro / escuro"><span aria-hidden="true" class="th-i"></span><span class="sr">Alternar tema claro / escuro</span>'),
 ('title="Install app"><span aria-hidden="true">⤓</span><span class="sr">Install app</span>', 'title="Instalar aplicativo"><span aria-hidden="true">⤓</span><span class="sr">Instalar aplicativo</span>'),
 ('title="Menu"><span class="menu-i" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr">Menu</span>', 'title="Menu"><span class="menu-i" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr">Menu</span>'),
 ('<p class="a11y-t" id="a11yT">Display</p>', '<p class="a11y-t" id="a11yT">Exibição</p>'),
 ('<span>Text size</span>', '<span>Tamanho do texto</span>'),
 ('<span>Animations</span><div class="seg" data-pref="motion"><button type="button" data-v="on">On</button><button type="button" data-v="off">Off</button>', '<span>Animações</span><div class="seg" data-pref="motion"><button type="button" data-v="on">Ligadas</button><button type="button" data-v="off">Desligadas</button>'),
 ('<span>Theme</span><div class="seg" data-pref="theme"><button type="button" data-v="dark">Dark</button><button type="button" data-v="light">Light</button>', '<span>Tema</span><div class="seg" data-pref="theme"><button type="button" data-v="dark">Escuro</button><button type="button" data-v="light">Claro</button>'),
 ('<span>Contrast</span><div class="seg" data-pref="contrast"><button type="button" data-v="normal">Normal</button><button type="button" data-v="high">High</button>', '<span>Contraste</span><div class="seg" data-pref="contrast"><button type="button" data-v="normal">Normal</button><button type="button" data-v="high">Alto</button>'),
 ('id="a11yX">Close</button>', 'id="a11yX">Fechar</button>'),
 ('aria-label="Back to top"', 'aria-label="Voltar ao topo"'),
 ('aria-label="Page sections"', 'aria-label="Seções da página"'),
 ('<span class="rl">How it works</span>', '<span class="rl">Como funciona</span>'),
 ('<span class="rl">Security notes</span>', '<span class="rl">Notas de segurança</span>'),
 # how it works (shared by both pages)
 ('<h3 class="h3c">① Sequence selection</h3>', '<h3 class="h3c">① Seleção de sequências</h3>'),
 ('<li><b>Primary sequences</b> — 253 DNA sequences (244 unique) derived from biological motifs, including ambiguous characters such as N and R. Selected with a <b>90%</b> probability.</li>', '<li><b>Sequências primárias</b> — 253 sequências de DNA (244 únicas) derivadas de motivos biológicos, incluindo caracteres ambíguos como N e R. Selecionadas com <b>90%</b> de probabilidade.</li>'),
 ('<li><b>Secondary sequences</b> — a smaller set of 8 sequences restricted to A, T, C and G, selected with a <b>10%</b> probability.</li>', '<li><b>Sequências secundárias</b> — um conjunto menor de 8 sequências restritas a A, T, C e G, selecionadas com <b>10%</b> de probabilidade.</li>'),
 ('<h3 class="h3c">② Ambiguity resolution</h3>', '<h3 class="h3c">② Resolução de ambiguidades</h3>'),
 ('Primary sequences often contain ambiguous characters defined by the IUPAC nucleotide code. Each one is resolved at random:', 'As sequências primárias costumam conter caracteres ambíguos definidos pelo código de nucleotídeos IUPAC. Cada um é resolvido aleatoriamente:'),
 ('aria-label="IUPAC ambiguity codes"', 'aria-label="Códigos de ambiguidade IUPAC"'),
 ('<h3 class="h3c">③ Character diversity</h3>', '<h3 class="h3c">③ Diversidade de caracteres</h3>'),
 ('<li><b>Uppercase</b> — at least 10% of the length (minimum 1).</li>', '<li><b>Maiúsculas</b> — pelo menos 10% do comprimento (mínimo 1).</li>'),
 ('<li><b>Lowercase</b> — at least one lowercase letter.</li>', '<li><b>Minúsculas</b> — pelo menos uma letra minúscula.</li>'),
 ('<li><b>Digits</b> — at least 2 below 50 characters, 3 at 50 or more.</li>', '<li><b>Dígitos</b> — pelo menos 2 abaixo de 50 caracteres, 3 a partir de 50.</li>'),
 ('<li><b>Special characters</b> — at least 4 from a predefined set.</li>', '<li><b>Caracteres especiais</b> — pelo menos 4 de um conjunto predefinido.</li>'),
 ('<li><b>No spaces</b> — any spaces are removed.</li>', '<li><b>Sem espaços</b> — qualquer espaço é removido.</li>'),
 ('<h3 class="h3c">④ Entropy considerations</h3>', '<h3 class="h3c">④ Considerações sobre entropia</h3>'),
 ('<li><b>Sequence selection</b> — 253 primary (244 unique) and 8 secondary sequences.</li>', '<li><b>Seleção de sequências</b> — 253 sequências primárias (244 únicas) e 8 secundárias.</li>'),
 ('<li><b>Ambiguity resolution</b> — each ambiguous character has several possible outcomes.</li>', '<li><b>Resolução de ambiguidades</b> — cada caractere ambíguo tem vários resultados possíveis.</li>'),
 ('<li><b>Character modifications</b> — digits, special characters and case variations.</li>', '<li><b>Modificações de caracteres</b> — dígitos, caracteres especiais e variações de maiúsculas/minúsculas.</li>'),
 ('<li><b>Random shuffling</b> — a CSPRNG Fisher–Yates shuffle leaves no predictable structure.</li>', '<li><b>Embaralhamento aleatório</b> — um embaralhamento Fisher–Yates com CSPRNG não deixa estrutura previsível.</li>'),
 ('<p class="callout"><b>Estimate</b>', '<p class="callout"><b>Estimativa</b>'),
 # security (shared)
 ('<p class="tag"><span>Security notes</span></p><h2 class="sec-title" id="sc-title">Don\'t memorize. Vault it.</h2>', '<p class="tag"><span>Notas de segurança</span></p><h2 class="sec-title" id="sc-title">Não decore. Guarde no cofre.</h2>'),
 ('<h3>Use a password manager</h3><p>Do not try to memorize the passwords this tool generates. Store them in a reliable password manager such as <a href="https://bitwarden.com/" target="_blank" rel="noopener noreferrer">Bitwarden</a>, which I personally recommend.</p>', '<h3>Use um gerenciador de senhas</h3><p>Não tente memorizar as senhas geradas por esta ferramenta. Guarde-as em um gerenciador de senhas confiável, como o <a href="https://bitwarden.com/" target="_blank" rel="noopener noreferrer">Bitwarden</a>, que eu recomendo pessoalmente.</p>'),
 ('<h3>One password to remember</h3><p>The only password you should memorize is your vault\'s master password — long, unique and built from uppercase and lowercase letters, numbers and special characters.</p>', '<h3>Uma única senha para lembrar</h3><p>A única senha que você deve memorizar é a senha mestra do seu cofre — longa, única e formada por letras maiúsculas e minúsculas, números e caracteres especiais.</p>'),
 ('<h3>Turn on 2FA</h3><p>Enable two-factor authentication whenever possible — ideally a FIDO2 security key or passkey, which resists phishing by design.</p>', '<h3>Ative o 2FA</h3><p>Ative a autenticação de dois fatores sempre que possível — de preferência uma chave de segurança FIDO2 ou passkey, resistentes a phishing por design.</p>'),
 # footer
 ('<p class="foot-quote">“Your passwords should be unique — like every DNA sequence.”</p>', '<p class="foot-quote">“Suas senhas devem ser únicas — como cada sequência de DNA.”</p>'),
 ('<p>Generate secure passwords inspired by DNA sequences — written in modern C++.</p>', '<p>Gere senhas seguras inspiradas em sequências de DNA — escrito em C++ moderno.</p>'),
 ('<nav aria-label="Repository"><h2 class="foot-h">Repository</h2>', '<nav aria-label="Repositório"><h2 class="foot-h">Repositório</h2>'),
 ('>Source code ↗</a></li><li><a href="https://github.com/gerivanc/dnapass-password-generator/blob/main/LICENSE.md" target="_blank" rel="noopener noreferrer">MIT License ↗</a>', '>Código-fonte ↗</a></li><li><a href="https://github.com/gerivanc/dnapass-password-generator/blob/main/LICENSE.md" target="_blank" rel="noopener noreferrer">Licença MIT ↗</a>'),
 ('🧬 Password generator</a></li><li><a href="/">Project overview</a></li><li><a href="https://github.com/gerivanc/dnapass-password-generator/blob/main/DNAPASSCALCULATION.md" target="_blank" rel="noopener noreferrer">Methodology ↗</a>', '🧬 Gerador de senhas</a></li><li><a href="/index-pt.html">Visão geral do projeto</a></li><li><a href="https://github.com/gerivanc/dnapass-password-generator/blob/main/DNAPASSCALCULATION.md" target="_blank" rel="noopener noreferrer">Metodologia ↗</a>'),
 ('<li><a href="https://gerivan.me/">🏠 All projects</a></li><li><a href="https://gerivan.me/privacy.html?lang=en">🔒 Privacy Policy</a></li><li><a href="https://gerivan.me/terms.html?lang=en">📄 Terms of Use</a></li><li><a href="https://gerivan.me/code-of-conduct.html?lang=en">🤝 Code of Conduct</a></li>', '<li><a href="https://gerivan.me/index-pt.html">🏠 Todos os projetos</a></li><li><a href="https://gerivan.me/privacy.html?lang=pt">🔒 Política de Privacidade</a></li><li><a href="https://gerivan.me/terms.html?lang=pt">📄 Termos de Uso</a></li><li><a href="https://gerivan.me/code-of-conduct.html?lang=pt">🤝 Código de Conduta</a></li>'),
 ('<h2 class="foot-h foot-h2">Ecosystem</h2>', '<h2 class="foot-h foot-h2">Ecossistema</h2>'),
 ('🛰️ This project <a href="https://gerivan.me/">gerivan.me</a> · <a href="https://github.com/gerivanc">@gerivanc</a> is the Core of the Ecosystem · <a href="https://structura01.github.io/structura/index.html">STRUCTURA</a> · <a href="https://github.com/structura01">@structura01</a> is its Satellite in orbit · Site: <a href="https://structura01.github.io/structura/index.html">structura01.github.io/structura</a>', '🛰️ Este projeto <a href="https://gerivan.me/">gerivan.me</a> · <a href="https://github.com/gerivanc">@gerivanc</a> é o Núcleo do Ecossistema · <a href="https://structura01.github.io/structura/index.html">STRUCTURA</a> · <a href="https://github.com/structura01">@structura01</a> é o seu Satélite em órbita · Site: <a href="https://structura01.github.io/structura/index.html">structura01.github.io/structura</a>'),
 ('STRUCTURA · GERIVAN COSTA DOS SANTOS · All rights reserved</p>', 'STRUCTURA · GERIVAN COSTA DOS SANTOS · Todos os direitos reservados</p>'),
 ('<p class="foot-keys"><kbd>T</kbd> theme · <kbd>L</kbd> language · <kbd>A</kbd> display options · <kbd>Home</kbd> top</p>', '<p class="foot-keys"><kbd>T</kbd> tema · <kbd>L</kbd> idioma · <kbd>A</kbd> opções de exibição · <kbd>Home</kbd> topo</p>'),
 # pwa card defaults (JS re-renders in the page language anyway)
 ('<p class="pwa-t" id="pwaT">Install DNAPass 🧬</p>', '<p class="pwa-t" id="pwaT">Instalar o DNAPass 🧬</p>'),
 ('<p class="pwa-p" id="pwaP">Do you want to install DNAPass as an app on this device? It opens in its own window and works offline.</p>', '<p class="pwa-p" id="pwaP">Deseja instalar o DNAPass como aplicativo neste dispositivo? Ele abre em janela própria e funciona offline.</p>'),
 ('<button type="button" data-pl="en" aria-pressed="true">EN</button><button type="button" data-pl="pt" aria-pressed="false">PT</button>', '<button type="button" data-pl="en" aria-pressed="false">EN</button><button type="button" data-pl="pt" aria-pressed="true">PT</button>'),
 ('id="pwaX" aria-label="Close"', 'id="pwaX" aria-label="Fechar"'),
 ('id="pwaYes">⤓ Install the app</button><button type="button" class="btn btn-ghost" id="pwaNo">Not now</button>', 'id="pwaYes">⤓ Instalar o aplicativo</button><button type="button" class="btn btn-ghost" id="pwaNo">Agora não</button>'),
]

def lang_switch(s, en_page, pt_page, canon_en, canon_pt):
    return apply(s, [
      (f'<link rel="canonical" href="{canon_en}">', f'<link rel="canonical" href="{canon_pt}">'),
      (f'<a class="lang" href="{pt_page}" hreflang="pt-BR" lang="pt-BR" title="Português"><b>EN</b><span aria-hidden="true">/</span>PT<span class="sr"> — Português</span></a>',
       f'<a class="lang" href="{en_page}" hreflang="en" lang="en" title="English">EN<span aria-hidden="true">/</span><b>PT</b><span class="sr"> — English</span></a>'),
      (f'<p class="foot-lang"><span aria-current="page">🇺🇸 English — you are here</span> · <a href="{pt_page}" hreflang="pt-BR" lang="pt-BR">🇧🇷 Versão em Português</a></p>',
       f'<p class="foot-lang"><a href="{en_page}" hreflang="en" lang="en">🇺🇸 English version</a> · <span aria-current="page">🇧🇷 Português — você está aqui</span></p>'),
      (f'<meta property="og:url" content="{canon_en}">', f'<meta property="og:url" content="{canon_pt}">'),
    ], en_page)

# ======================= index =======================
s = open(D+'index.html', encoding='utf-8').read()
s = lang_switch(s, 'index.html', 'index-pt.html', 'https://dnapass.gerivan.me/', 'https://dnapass.gerivan.me/index-pt.html')
s = apply(s, COMMON, 'index')
s = apply(s, [
 ('<title>DNAPass Password Generator — written in modern C++, inspired by DNA</title>', '<title>DNAPass Password Generator — escrito em C++ moderno, inspirado no DNA</title>'),
 ('<meta name="description" content="DNAPass is a modern C++ password generator that creates high-entropy passwords inspired by DNA nucleotide sequences — CLI for Linux, Windows and macOS, plus an offline web app.">', '<meta name="description" content="DNAPass é um gerador de senhas em C++ moderno que cria senhas de alta entropia inspiradas em sequências de nucleotídeos do DNA — CLI para Linux, Windows e macOS, além de um app web offline.">'),
 ('<meta property="og:title" content="DNAPass Password Generator — written in modern C++, inspired by DNA">', '<meta property="og:title" content="DNAPass Password Generator — escrito em C++ moderno, inspirado no DNA">'),
 ('<meta property="og:description" content="Just as every DNA sequence is unique to each living being, every DNAPass password is one of a kind. Modern C++ CLI + offline web app.">', '<meta property="og:description" content="Assim como cada sequência de DNA é única para cada ser vivo, cada senha do DNAPass é exclusiva. CLI em C++ moderno + app web offline.">'),
 ('<meta property="og:image" content="https://dnapass.gerivan.me/og-image.jpg">', '<meta property="og:image" content="https://dnapass.gerivan.me/og-image-pt.jpg">'),
 ('<meta property="og:image:alt" content="DNAPass Password Generator — DNA-inspired passwords written in modern C++">', '<meta property="og:image:alt" content="DNAPass Password Generator — senhas inspiradas no DNA, escrito em C++ moderno">'),
 ('<meta name="twitter:title" content="DNAPass Password Generator — written in modern C++, inspired by DNA">', '<meta name="twitter:title" content="DNAPass Password Generator — escrito em C++ moderno, inspirado no DNA">'),
 ('<meta name="twitter:description" content="Just as every DNA sequence is unique to each living being, every DNAPass password is one of a kind.">', '<meta name="twitter:description" content="Assim como cada sequência de DNA é única para cada ser vivo, cada senha do DNAPass é exclusiva.">'),
 ('<meta name="twitter:image" content="https://dnapass.gerivan.me/og-image.jpg">', '<meta name="twitter:image" content="https://dnapass.gerivan.me/og-image-pt.jpg">'),
 ('"description":"A modern C++ password generator that creates high-entropy passwords inspired by DNA nucleotide sequences.","url":"https://dnapass.gerivan.me/"', '"description":"Um gerador de senhas em C++ moderno que cria senhas de alta entropia inspiradas em sequências de nucleotídeos do DNA.","inLanguage":"pt-BR","url":"https://dnapass.gerivan.me/index-pt.html"'),
 ('<a class="btn btn-sm tb-gen" href="/dnapass.html"><span>Generator</span>', '<a class="btn btn-sm tb-gen" href="/dnapass-pt.html"><span>Gerador</span>'),
 ('<li><a href="#features">Features</a></li><li><a href="#install">Install</a></li><li><a href="#usage">Usage</a></li><li><a href="#how">How it works</a></li><li><a href="#security">Security</a></li><li><a href="#project">Project</a></li></ul></nav>', '<li><a href="#features">Recursos</a></li><li><a href="#install">Instalação</a></li><li><a href="#usage">Uso</a></li><li><a href="#how">Como funciona</a></li><li><a href="#security">Segurança</a></li><li><a href="#project">Projeto</a></li></ul></nav>'),
 ('<ul><li><a href="/dnapass.html">🧬 Password generator</a></li><li><a href="#dna">Project DNA</a></li><li><a href="#features">Features</a></li><li><a href="#install">Install</a></li><li><a href="#usage">Usage</a></li><li><a href="#how">How it works</a></li><li><a href="#security">Security notes</a></li><li><a href="#project">Project</a></li></ul>', '<ul><li><a href="/dnapass-pt.html">🧬 Gerador de senhas</a></li><li><a href="#dna">DNA do projeto</a></li><li><a href="#features">Recursos</a></li><li><a href="#install">Instalação</a></li><li><a href="#usage">Uso</a></li><li><a href="#how">Como funciona</a></li><li><a href="#security">Notas de segurança</a></li><li><a href="#project">Projeto</a></li></ul>'),
 ('<span class="rl">Project DNA</span></a></li><li><a href="#overview"><span class="rl">Overview</span></a></li><li><a href="#features"><span class="rl">Features</span></a></li><li><a href="#install"><span class="rl">Install</span></a></li><li><a href="#usage"><span class="rl">Usage</span>', '<span class="rl">DNA do projeto</span></a></li><li><a href="#overview"><span class="rl">Visão geral</span></a></li><li><a href="#features"><span class="rl">Recursos</span></a></li><li><a href="#install"><span class="rl">Instalação</span></a></li><li><a href="#usage"><span class="rl">Uso</span>'),
 ('<span class="rl">Project</span>', '<span class="rl">Projeto</span>'),
 ('<p class="eyebrow">// dnapass.gerivan.me · v0.2.0 · open source · MIT</p>', '<p class="eyebrow">// dnapass.gerivan.me · v0.2.0 · código aberto · MIT</p>'),
 ('<p class="hero-sub">Password Generator</p>', '<p class="hero-sub">Gerador de Senhas</p>'),
 ('<p class="hero-role">Written in <b>modern C++</b>, inspired by <b>DNA nucleotide sequences</b>. Just as every DNA sequence is unique to each living being, every DNAPass password is one of a kind.</p>', '<p class="hero-role">Escrito em <b>C++ moderno</b>, inspirado em <b>sequências de nucleotídeos do DNA</b>. Assim como cada sequência de DNA é única para cada ser vivo, cada senha do DNAPass é exclusiva.</p>'),
 ('''data-phrases='["253 DNA sequences · 90% / 10% selection.","IUPAC codes N, R, Y… resolved at random.","OS CSPRNG in the CLI · Web Crypto in the browser.","8 to 128 characters · ~6.5 bits per character.","generated locally — never sent anywhere."]'><span class="tp-p">&gt;</span> <span class="tp-t">253 DNA sequences · 90% / 10% selection.</span>''', '''data-phrases='["253 sequências de DNA · seleção 90% / 10%.","códigos IUPAC N, R, Y… resolvidos ao acaso.","CSPRNG do sistema na CLI · Web Crypto no navegador.","de 8 a 128 caracteres · ~6,5 bits por caractere.","geradas localmente — nunca enviadas a lugar algum."]'><span class="tp-p">&gt;</span> <span class="tp-t">253 sequências de DNA · seleção 90% / 10%.</span>'''),
 ('<a class="btn btn-lg" href="/dnapass.html">Generate a password <span aria-hidden="true">→</span></a>', '<a class="btn btn-lg" href="/dnapass-pt.html">Gerar uma senha <span aria-hidden="true">→</span></a>'),
 ('rel="noopener noreferrer">View on GitHub</a></div>', 'rel="noopener noreferrer">Ver no GitHub</a></div>'),
 ('aria-label="Nucleotides A, T, C, G"', 'aria-label="Nucleotídeos A, T, C, G"'),
 ('<span>DNA-inspired primary sequences</span></li><li><b>8–128</b><span>characters per password</span></li><li><b class="count" data-to="104" data-suffix="+">104+</b><span>bits estimated at 16 characters</span></li><li><b class="count" data-to="0">0</b><span>bytes sent over the network</span>', '<span>sequências primárias inspiradas no DNA</span></li><li><b>8–128</b><span>caracteres por senha</span></li><li><b class="count" data-to="104" data-suffix="+">104+</b><span>bits estimados com 16 caracteres</span></li><li><b class="count" data-to="0">0</b><span>bytes enviados pela rede</span>'),
 ('<p class="tag"><span>Project DNA</span></p><h2 class="sec-title" id="dna-title">Every text has a genome. <span>Type something and watch it being sequenced.</span></h2><p class="sec-intro">The helix below transcribes the SHA-256 of the repository URL into 128 base pairs — 2 bits per nucleotide. Type any word, name or domain and it is hashed locally with the Web Crypto API.</p>', '<p class="tag"><span>DNA do projeto</span></p><h2 class="sec-title" id="dna-title">Todo texto tem um genoma. <span>Digite algo e veja-o ser sequenciado.</span></h2><p class="sec-intro">A hélice abaixo transcreve o SHA-256 da URL do repositório em 128 pares de bases — 2 bits por nucleotídeo. Digite qualquer palavra, nome ou domínio e ele é processado localmente com a Web Crypto API.</p>'),
 # DNA TV card texts (labels only — animation untouched)
 ('<span data-dnatv-title>Project DNA</span><small><span>SHA-256 of the repository URL &middot; 128 bp</span>', '<span data-dnatv-title>DNA do projeto</span><small><span>SHA-256 da URL do repositório &middot; 128 pb</span>'),
 ('aria-label="Animated DNA double helix"', 'aria-label="Dupla hélice de DNA animada"'),
 ('sha256: sequencing&hellip;', 'sha256: sequenciando&hellip;'),
 ('<label for="dnatv-text">Transcribe any text</label>', '<label for="dnatv-text">Transcreva qualquer texto</label>'),
 ('placeholder="type a word, a name or a domain&hellip;"', 'placeholder="digite uma palavra, um nome ou um domínio&hellip;"'),
 ('<b>&#129516; Hashed locally</b> with the Web Crypto API (SHA-256) &mdash; nothing leaves your browser. Please don\'t type real passwords here.', '<b>&#129516; Processado localmente</b> com a Web Crypto API (SHA-256) &mdash; nada sai do seu navegador. Por favor, não digite senhas reais aqui.'),
 # overview
 ('<p class="tag"><span>Overview</span></p><h2 class="sec-title" id="ov-title">Biology as a source of entropy.</h2>', '<p class="tag"><span>Visão geral</span></p><h2 class="sec-title" id="ov-title">A biologia como fonte de entropia.</h2>'),
 ('<p class="lede">DNAPass is a password generator written in modern C++ that creates secure passwords inspired by DNA nucleotide sequences.</p>', '<p class="lede">O DNAPass é um gerador de senhas escrito em C++ moderno que cria senhas seguras inspiradas em sequências de nucleotídeos do DNA.</p>'),
 ('<p>The generator draws <strong>DNA-inspired sequences</strong> and applies a series of transformations — ambiguity resolution, case variation, digits, special characters and a cryptographically secure shuffle — to deliver strong, one-of-a-kind passwords for <strong>developers and cybersecurity enthusiasts</strong>.</p>', '<p>O gerador sorteia <strong>sequências inspiradas no DNA</strong> e aplica uma série de transformações — resolução de ambiguidades, variação de maiúsculas e minúsculas, dígitos, caracteres especiais e um embaralhamento criptograficamente seguro — para entregar senhas fortes e exclusivas para <strong>desenvolvedores e entusiastas de cibersegurança</strong>.</p>'),
 ('<p>Use it from the terminal (CLI with interactive, piped and option-based modes) or right here in the browser as an installable, offline web app.</p>', '<p>Use pelo terminal (CLI com modos interativo, via pipe e por opções) ou aqui mesmo no navegador, como um app web instalável e offline.</p>'),
 ('<h3 class="h4c">Stack</h3>', '<h3 class="h4c">Tecnologias</h3>'),
 ('<li class="ok">Maintained</li><li class="ok">MIT License</li>', '<li class="ok">Mantido</li><li class="ok">Licença MIT</li>'),
 ('<a class="btn btn-sm" href="/dnapass.html">Open the web app</a>', '<a class="btn btn-sm" href="/dnapass-pt.html">Abrir o app web</a>'),
 ('rel="noopener noreferrer">Source code</a></div>', 'rel="noopener noreferrer">Código-fonte</a></div>'),
 # features
 ('<p class="tag"><span>Features</span></p><h2 class="sec-title" id="ft-title">Six genes of a strong password.</h2>', '<p class="tag"><span>Recursos</span></p><h2 class="sec-title" id="ft-title">Seis genes de uma senha forte.</h2>'),
 ('<h3>DNA-inspired sequences</h3><p>Generates passwords from DNA nucleotide sequences (A, T, C, G) with ambiguous-character resolution.</p>', '<h3>Sequências inspiradas no DNA</h3><p>Gera senhas a partir de sequências de nucleotídeos do DNA (A, T, C, G) com resolução de caracteres ambíguos.</p>'),
 ('<h3>High entropy</h3><p>A cryptographically secure random source — the OS CSPRNG in the CLI, the Web Crypto API in the browser. 16+ characters give an estimated 100+ bits.</p>', '<h3>Alta entropia</h3><p>Fonte aleatória criptograficamente segura — o CSPRNG do sistema operacional na CLI e a Web Crypto API no navegador. Com 16+ caracteres, estimam-se 100+ bits.</p>'),
 ('<h3>Random selection</h3><p>Two sets of sequences with a 90% / 10% probability distribution for increased randomness.</p>', '<h3>Seleção aleatória</h3><p>Dois conjuntos de sequências com distribuição de probabilidade de 90% / 10% para aumentar a aleatoriedade.</p>'),
 ('<h3>Character diversity</h3><p>Enforces uppercase, lowercase, digits and special characters for maximum password strength.</p>', '<h3>Diversidade de caracteres</h3><p>Garante maiúsculas, minúsculas, dígitos e caracteres especiais para a máxima força da senha.</p>'),
 ('<h3>Modern C++</h3><p>Written in modern C++ with clean, maintainable code that follows best practices — and covered by unit tests.</p>', '<h3>C++ moderno</h3><p>Escrito em C++ moderno, com código limpo e de fácil manutenção que segue boas práticas — e coberto por testes unitários.</p>'),
 ('<h3>Cross-platform</h3><p>Compatible with Windows, Linux and macOS, with CMake support for easy building.</p>', '<h3>Multiplataforma</h3><p>Compatível com Windows, Linux e macOS, com suporte a CMake para compilar com facilidade.</p>'),
 # install
 ('<p class="tag"><span>Installation · Linux</span></p><h2 class="sec-title" id="in-title">From source to binary in two steps.</h2><p class="sec-intro">Debian, Ubuntu, Kali, Parrot and other APT-based systems. On Windows and macOS, install a C++17 compiler and CMake, then follow step 2.</p>', '<p class="tag"><span>Instalação · Linux</span></p><h2 class="sec-title" id="in-title">Do código-fonte ao binário em dois passos.</h2><p class="sec-intro">Debian, Ubuntu, Kali, Parrot e outros sistemas baseados em APT. No Windows e no macOS, instale um compilador C++17 e o CMake e siga o passo 2.</p>'),
 ('<h3>Prerequisites</h3><p>Install the build tools (mandatory), then confirm the installed versions (optional).</p>', '<h3>Pré-requisitos</h3><p>Instale as ferramentas de compilação (obrigatório) e depois confirme as versões instaladas (opcional).</p>'),
 ('<span>bash — prerequisites</span><button type="button" class="term-copy">Copy</button>', '<span>bash — pré-requisitos</span><button type="button" class="term-copy">Copiar</button>'),
 ('# Update and install the environments required for the installation (mandatory)', '# Atualize e instale os ambientes necessários para a instalação (obrigatório)'),
 ('# Confirm and verify the installed versions (optional)', '# Confirme e verifique as versões instaladas (opcional)'),
 ('<h3>Build from source</h3><p>Clone the repository and build with CMake — the executable <code>dnapass_generator</code> is created in the <code>build</code> folder.</p>', '<h3>Compilar a partir do código-fonte</h3><p>Clone o repositório e compile com o CMake — o executável <code>dnapass_generator</code> é criado na pasta <code>build</code>.</p>'),
 ('<span>bash — build</span><button type="button" class="term-copy">Copy</button>', '<span>bash — compilação</span><button type="button" class="term-copy">Copiar</button>'),
 ('# Clone the repository', '# Clone o repositório'),
 # usage
 ('<p class="tag"><span>Usage</span></p><h2 class="sec-title" id="us-title">Three ways to call it.</h2>', '<p class="tag"><span>Uso</span></p><h2 class="sec-title" id="us-title">Três formas de chamar.</h2>'),
 ('<span>Method 1 · interactive (8–128 characters)</span><button type="button" class="term-copy">Copy</button>', '<span>Método 1 · interativo (8–128 caracteres)</span><button type="button" class="term-copy">Copiar</button>'),
 ('# Asks for the length, then prints the password', '# Pergunta o comprimento e depois exibe a senha'),
 ('<span>Method 2 · automated mode</span><button type="button" class="term-copy">Copy</button>', '<span>Método 2 · modo automatizado</span><button type="button" class="term-copy">Copiar</button>'),
 ('# Pipe the length (between 8 and 128) — here a 45-character password', '# Envie o comprimento via pipe (entre 8 e 128) — aqui, uma senha de 45 caracteres'),
 ('<span>Method 3 · command-line options</span><button type="button" class="term-copy">Copy</button>', '<span>Método 3 · opções de linha de comando</span><button type="button" class="term-copy">Copiar</button>'),
 ('# Same toggles as the web app — 32 characters, no special characters', '# Mesmas opções do app web — 32 caracteres, sem caracteres especiais'),
 ('aria-label="Command-line options"', 'aria-label="Opções de linha de comando"'),
 ('<span>Password length (8–128)</span>', '<span>Comprimento da senha (8–128)</span>'),
 ('<span>Exclude uppercase letters</span>', '<span>Excluir letras maiúsculas</span>'),
 ('<span>Exclude lowercase letters</span>', '<span>Excluir letras minúsculas</span>'),
 ('<span>Exclude digits</span>', '<span>Excluir dígitos</span>'),
 ('<span>Exclude special characters</span>', '<span>Excluir caracteres especiais</span>'),
 ('<span>Print the password only</span>', '<span>Exibir apenas a senha</span>'),
 ('<span>Show help</span>', '<span>Mostrar a ajuda</span>'),
 ('<span>Show the version</span>', '<span>Mostrar a versão</span>'),
 ('<h3 class="h4c">Troubleshooting</h3>', '<h3 class="h4c">Solução de problemas</h3>'),
 ('<dt>cmake: command not found</dt><dd>Install CMake with', '<dt>cmake: command not found</dt><dd>Instale o CMake com'),
 ('<dt>g++: command not found</dt><dd>Install g++ with', '<dt>g++: command not found</dt><dd>Instale o g++ com'),
 ('<dt>No such file or directory</dt><dd>Make sure the build finished: run <code>ls</code> inside <code>build</code> and look for <code>dnapass_generator</code>. If it is missing, repeat <code>cmake ..</code> and <code>cmake --build .</code>.</dd>', '<dt>No such file or directory</dt><dd>Verifique se a compilação terminou: execute <code>ls</code> dentro de <code>build</code> e procure <code>dnapass_generator</code>. Se não estiver lá, repita <code>cmake ..</code> e <code>cmake --build .</code>.</dd>'),
 ('<dt>Permission denied</dt><dd>Run <code>chmod +x dnapass_generator</code>, then try <code>./dnapass_generator</code> again.</dd>', '<dt>Permission denied</dt><dd>Execute <code>chmod +x dnapass_generator</code> e tente <code>./dnapass_generator</code> novamente.</dd>'),
 ('<h3 class="h4c">Web interface</h3>', '<h3 class="h4c">Interface web</h3>'),
 ('<span>Use the <a href="/dnapass.html">web-based password generator</a> for quick generation. It installs as an app (PWA) from your browser and works offline; passwords are generated locally and never leave your device.</span>', '<span>Use o <a href="/dnapass-pt.html">gerador de senhas web</a> para gerar senhas rapidamente. Ele pode ser instalado como aplicativo (PWA) pelo navegador e funciona offline; as senhas são geradas localmente e nunca saem do seu dispositivo.</span>'),
 ('<a class="btn" href="/dnapass.html">Try the web generator <span aria-hidden="true">→</span></a>', '<a class="btn" href="/dnapass-pt.html">Experimentar o gerador web <span aria-hidden="true">→</span></a>'),
 # how (index-specific)
 ('<p class="tag"><span>How it works</span></p><h2 class="sec-title" id="hw-title">From nucleotide to password.</h2>', '<p class="tag"><span>Como funciona</span></p><h2 class="sec-title" id="hw-title">Do nucleotídeo à senha.</h2>'),
 ('With every character type enabled the estimated entropy grows by about 6.5 bits per character (90-symbol set): about 78 bits at 12 characters and about 104 at 16. It is an upper bound — use 16 characters or more for high-security accounts; 20+ is recommended.', 'Com todos os tipos de caracteres ativados, a entropia estimada cresce cerca de 6,5 bits por caractere (conjunto de 90 símbolos): cerca de 78 bits com 12 caracteres e cerca de 104 com 16. É um limite superior — use 16 caracteres ou mais em contas de alta segurança; 20+ é o recomendado.'),
 ('rel="noopener noreferrer">Detailed methodology ↗</a>', 'rel="noopener noreferrer">Metodologia detalhada ↗</a>'),
 # project
 ('<p class="tag"><span>Project</span></p><h2 class="sec-title" id="pj-title">Open source, open door.</h2><p class="sec-intro">Contributions are welcome — issues, feature requests and pull requests. Use the templates to report bugs or suggest improvements.</p>', '<p class="tag"><span>Projeto</span></p><h2 class="sec-title" id="pj-title">Código aberto, porta aberta.</h2><p class="sec-intro">Contribuições são bem-vindas — issues, pedidos de recursos e pull requests. Use os modelos para relatar bugs ou sugerir melhorias.</p>'),
 ('<b>Contributing</b><span>How to propose changes and submit pull requests.</span>', '<b>Contribuindo</b><span>Como propor mudanças e enviar pull requests.</span>'),
 ('<b>Issues</b><span>Found a bug or have a suggestion? Open an issue.</span><i>bug report · feature request ↗</i>', '<b>Issues</b><span>Encontrou um bug ou tem uma sugestão? Abra uma issue.</span><i>relatar bug · pedir recurso ↗</i>'),
 ('<b>Changelog</b><span>See what\'s new in each version of DNAPass.</span>', '<b>Changelog</b><span>Veja as novidades de cada versão do DNAPass.</span>'),
 ('<b>MIT License</b><span>Free to use, modify and distribute.</span>', '<b>Licença MIT</b><span>Livre para usar, modificar e distribuir.</span>'),
 ('<p class="callout m"><b>Templates</b>', '<p class="callout m"><b>Modelos</b>'),
 ('rel="noopener noreferrer">Bug report template</a> · ', 'rel="noopener noreferrer">Modelo de relato de bug</a> · '),
 ('rel="noopener noreferrer">Feature request template</a> · ', 'rel="noopener noreferrer">Modelo de pedido de recurso</a> · '),
 ('rel="noopener noreferrer">Security policy</a></p>', 'rel="noopener noreferrer">Política de segurança</a></p>'),
 ('<li><a href="/dnapass.html">🧬 Gerador de senhas</a>', '<li><a href="/dnapass-pt.html">🧬 Gerador de senhas</a>'),
], 'index')
open(D+'index-pt.html','w',encoding='utf-8').write(s)

# ======================= generator =======================
s = open(D+'dnapass.html', encoding='utf-8').read()
s = lang_switch(s, 'dnapass.html', 'dnapass-pt.html', 'https://dnapass.gerivan.me/dnapass.html', 'https://dnapass.gerivan.me/dnapass-pt.html')
s = apply(s, COMMON, 'dnapass')
s = apply(s, [
 ('<title>DNAPass · Web Password Generator — DNA-inspired, local and offline</title>', '<title>DNAPass · Gerador de Senhas Web — inspirado no DNA, local e offline</title>'),
 ('<meta name="description" content="DNAPass web generator: create high-entropy passwords inspired by DNA nucleotide sequences, generated locally in your browser with cryptographically secure randomness. Installable and offline.">', '<meta name="description" content="Gerador web DNAPass: crie senhas de alta entropia inspiradas em sequências de nucleotídeos do DNA, geradas localmente no seu navegador com aleatoriedade criptograficamente segura. Instalável e offline.">'),
 ('<meta property="og:title" content="DNAPass · Web Password Generator">', '<meta property="og:title" content="DNAPass · Gerador de Senhas Web">'),
 ('<meta name="twitter:title" content="DNAPass · Web Password Generator">', '<meta name="twitter:title" content="DNAPass · Gerador de Senhas Web">'),
 ('<meta property="og:description" content="Just as every DNA sequence is unique to each living being, every DNAPass password is one of a kind. Modern C++ CLI + offline web app.">', '<meta property="og:description" content="Assim como cada sequência de DNA é única para cada ser vivo, cada senha do DNAPass é exclusiva. Gerada localmente, no seu navegador.">'),
 ('<meta property="og:image" content="https://dnapass.gerivan.me/og-image.jpg">', '<meta property="og:image" content="https://dnapass.gerivan.me/og-image-pt.jpg">'),
 ('<meta property="og:image:alt" content="DNAPass Password Generator — DNA-inspired passwords written in modern C++">', '<meta property="og:image:alt" content="DNAPass Password Generator — senhas inspiradas no DNA, escrito em C++ moderno">'),
 ('<meta name="twitter:description" content="Just as every DNA sequence is unique to each living being, every DNAPass password is one of a kind.">', '<meta name="twitter:description" content="Assim como cada sequência de DNA é única para cada ser vivo, cada senha do DNAPass é exclusiva.">'),
 ('<meta name="twitter:image" content="https://dnapass.gerivan.me/og-image.jpg">', '<meta name="twitter:image" content="https://dnapass.gerivan.me/og-image-pt.jpg">'),
 ('"description":"A modern C++ password generator that creates high-entropy passwords inspired by DNA nucleotide sequences.","url":"https://dnapass.gerivan.me/dnapass.html"', '"description":"Gerador de senhas que cria senhas de alta entropia inspiradas em sequências de nucleotídeos do DNA, localmente no navegador.","inLanguage":"pt-BR","url":"https://dnapass.gerivan.me/dnapass-pt.html"'),
 ('<a class="btn btn-sm btn-ghost tb-gen" href="/"><span>Overview</span>', '<a class="btn btn-sm btn-ghost tb-gen" href="/index-pt.html"><span>Visão geral</span>'),
 ('<nav class="tb-nav" aria-label="Site"><ul><li><a href="#generator">Generator</a></li><li><a href="#password-dna">Password DNA</a></li><li><a href="#how">How it works</a></li><li><a href="#security">Security</a></li><li><a href="https://github.com/gerivanc/dnapass-password-generator/blob/main/DNAPASSCALCULATION.md" target="_blank" rel="noopener noreferrer">Methodology ↗</a></li>', '<nav class="tb-nav" aria-label="Site"><ul><li><a href="#generator">Gerador</a></li><li><a href="#password-dna">DNA da senha</a></li><li><a href="#how">Como funciona</a></li><li><a href="#security">Segurança</a></li><li><a href="https://github.com/gerivanc/dnapass-password-generator/blob/main/DNAPASSCALCULATION.md" target="_blank" rel="noopener noreferrer">Metodologia ↗</a></li>'),
 ('<ul><li><a href="/">🏠 Project overview</a></li><li><a href="#generator">Generator</a></li><li><a href="#password-dna">Password DNA</a></li><li><a href="#how">How it works</a></li><li><a href="#security">Security notes</a></li><li><a href="https://github.com/gerivanc/dnapass-password-generator/blob/main/DNAPASSCALCULATION.md" target="_blank" rel="noopener noreferrer">Methodology ↗</a></li>', '<ul><li><a href="/index-pt.html">🏠 Visão geral do projeto</a></li><li><a href="#generator">Gerador</a></li><li><a href="#password-dna">DNA da senha</a></li><li><a href="#how">Como funciona</a></li><li><a href="#security">Notas de segurança</a></li><li><a href="https://github.com/gerivanc/dnapass-password-generator/blob/main/DNAPASSCALCULATION.md" target="_blank" rel="noopener noreferrer">Metodologia ↗</a></li>'),
 ('<span class="rl">Generator</span>', '<span class="rl">Gerador</span>'),
 ('<p class="crumbs"><a href="/">dnapass.gerivan.me</a><span aria-hidden="true">/</span><span>generator</span></p>', '<p class="crumbs"><a href="/index-pt.html">dnapass.gerivan.me</a><span aria-hidden="true">/</span><span>gerador</span></p>'),
 ('<p class="hero-sub">Password Generator</p>', '<p class="hero-sub">Gerador de Senhas</p>'),
 ('<p class="hero-role">Generate secure passwords inspired by DNA sequences — created <b>locally in your browser</b> with cryptographically secure randomness. Nothing is sent anywhere.</p>', '<p class="hero-role">Gere senhas seguras inspiradas em sequências de DNA — criadas <b>localmente no seu navegador</b> com aleatoriedade criptograficamente segura. Nada é enviado a lugar algum.</p>'),
 ('<h2 class="sr" id="gen-title">Password generator</h2>', '<h2 class="sr" id="gen-title">Gerador de senhas</h2>'),
 ('aria-label="Generator settings"', 'aria-label="Configurações do gerador"'),
 ('<label class="lbl" for="length">Password length <span class="sr">(8 to 128)</span></label>', '<label class="lbl" for="length">Comprimento da senha <span class="sr">(8 a 128)</span></label>'),
 ('aria-label="Password length slider"', 'aria-label="Controle deslizante do comprimento da senha"'),
 ('hidden>Password length must be between 8 and 128 characters.</p>', 'hidden>O comprimento da senha deve estar entre 8 e 128 caracteres.</p>'),
 ('aria-label="Quick lengths"', 'aria-label="Comprimentos rápidos"'),
 ('<legend class="lbl sr">Character types</legend>', '<legend class="lbl sr">Tipos de caracteres</legend>'),
 ('<b>Uppercase</b><small>A–Z</small>', '<b>Maiúsculas</b><small>A–Z</small>'),
 ('<b>Lowercase</b><small>a–z</small>', '<b>Minúsculas</b><small>a–z</small>'),
 ('<b>Digits</b><small>0–9</small>', '<b>Dígitos</b><small>0–9</small>'),
 ('<b>Special</b><small>', '<b>Especiais</b><small>'),
 ('id="generate-btn">Generate <span', 'id="generate-btn">Gerar <span'),
 ('<span id="copy-label">Copy password</span>', '<span id="copy-label">Copiar senha</span>'),
 ('<p class="dim">Shortcuts: <kbd>G</kbd> generate · <kbd>C</kbd> copy · <kbd>Enter</kbd> in the length field</p>', '<p class="dim">Atalhos: <kbd>G</kbd> gerar · <kbd>C</kbd> copiar · <kbd>Enter</kbd> no campo de comprimento</p>'),
 ('<span class="lbl">Your DNA password</span>', '<span class="lbl">Sua senha de DNA</span>'),
 ('aria-atomic="true">Your generated password will appear here</output>', 'aria-atomic="true">Sua senha gerada aparecerá aqui</output>'),
 ('title="Copy password"><span aria-hidden="true">⧉</span><span class="sr">Copy password</span>', 'title="Copiar senha"><span aria-hidden="true">⧉</span><span class="sr">Copiar senha</span>'),
 ('<span id="meter-bits">0 bits (estimated)</span>', '<span id="meter-bits">0 bits (estimados)</span>'),
 ('<h3 class="lbl">Password analysis</h3>', '<h3 class="lbl">Análise da senha</h3>'),
 ('<div><dt>Length</dt>', '<div><dt>Comprimento</dt>'),
 ('<dt>Uppercase</dt>', '<dt>Maiúsculas</dt>'), ('<dt>Lowercase</dt>', '<dt>Minúsculas</dt>'), ('<dt>Digits</dt>', '<dt>Dígitos</dt>'), ('<dt>Special</dt>', '<dt>Especiais</dt>'),
 ('<dt>Entropy (bits)</dt>', '<dt>Entropia (bits)</dt>'),
 ('<p class="ana-note">Charset-based estimate (length × log₂ of the character-set size) — an upper bound, see below.</p>', '<p class="ana-note">Estimativa baseada no conjunto de caracteres (comprimento × log₂ do tamanho do conjunto) — um limite superior, veja abaixo.</p>'),
 ('<p class="tag sm"><span>Password DNA</span></p><p>Every password gets its own genome — re-sequenced on each generation.</p>', '<p class="tag sm"><span>DNA da senha</span></p><p>Cada senha ganha o próprio genoma — ressequenciado a cada geração.</p>'),
 ('<span data-dnatv-title>Password DNA</span><small><span>HMAC-SHA-256 &middot; ephemeral key &middot; 128 bp</span>', '<span data-dnatv-title>DNA da senha</span><small><span>HMAC-SHA-256 &middot; chave efêmera &middot; 128 pb</span>'),
 ('aria-label="Animated DNA double helix"', 'aria-label="Dupla hélice de DNA animada"'),
 ('hmac256: sequencing&hellip;', 'hmac256: sequenciando&hellip;'),
 ('<b>&#129516; Every password gets its own DNA.</b> The fingerprint is an HMAC-SHA-256 under a one-time, non-extractable key created in memory when this page loads and discarded on reload &mdash; it reveals nothing about the password and is never sent anywhere.', '<b>&#129516; Cada senha ganha o próprio DNA.</b> A impressão digital é um HMAC-SHA-256 com uma chave de uso único e não exportável, criada na memória quando a página carrega e descartada ao recarregar &mdash; não revela nada sobre a senha e nunca é enviada a lugar algum.'),
 ('<p class="tag"><span>How DNAPass works</span></p><h2 class="sec-title" id="hw-title">DNAPass generates passwords from DNA-inspired sequences.</h2>', '<p class="tag"><span>Como o DNAPass funciona</span></p><h2 class="sec-title" id="hw-title">O DNAPass gera senhas a partir de sequências inspiradas no DNA.</h2>'),
 ('With every character type enabled the estimate grows by about 6.5 bits per character (90-symbol set): about 78 bits at 12 characters and about 104 at 16. For high-security accounts use 16 characters or more — 20+ is recommended.', 'Com todos os tipos de caracteres ativados, a estimativa cresce cerca de 6,5 bits por caractere (conjunto de 90 símbolos): cerca de 78 bits com 12 caracteres e cerca de 104 com 16. Em contas de alta segurança, use 16 caracteres ou mais — 20+ é o recomendado.'),
 ('<p class="callout w"><b>About the entropy shown above</b>It is a charset-based Shannon estimate (log₂ of the character-set size, raised to the password length) — the method most strength meters use. It reflects brute-force resistance for the final character composition, but does not account for DNAPass building passwords from a fixed, published set of sequences rather than choosing every character independently and uniformly at random. Treat it as an upper bound, not the true guessing entropy.</p>', '<p class="callout w"><b>Sobre a entropia exibida acima</b>É uma estimativa de Shannon baseada no conjunto de caracteres (log₂ do tamanho do conjunto, elevado ao comprimento da senha) — o método usado pela maioria dos medidores de força. Ela reflete a resistência à força bruta para a composição final de caracteres, mas não considera que o DNAPass monta as senhas a partir de um conjunto fixo e publicado de sequências, em vez de escolher cada caractere de forma independente e uniformemente aleatória. Trate-a como um limite superior, não como a entropia real de adivinhação.</p>'),
 ('<li><a href="/dnapass.html" aria-current="page">🧬 Gerador de senhas</a>', '<li><a href="/dnapass-pt.html" aria-current="page">🧬 Gerador de senhas</a>'),
 ('<div class="dock frame" id="dock" role="region" aria-label="Quick actions">', '<div class="dock frame" id="dock" role="region" aria-label="Ações rápidas">'),
 ('id="dock-copy">⧉ Copy</button>', 'id="dock-copy">⧉ Copiar</button>'),
 ('id="dock-gen">Generate 🧬</button>', 'id="dock-gen">Gerar 🧬</button>'),
], 'dnapass')
open(D+'dnapass-pt.html','w',encoding='utf-8').write(s)
print('ok')
