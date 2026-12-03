#!/usr/bin/env python3
"""Atualiza o número de versão (?v=) dos arquivos CSS/JS em todas as páginas.
Rode antes de cada publicação: python3 tools/versao.py
Assim o navegador sempre baixa os arquivos novos junto com a página nova."""
import pathlib, re, time
raiz = pathlib.Path(__file__).resolve().parent.parent
v = time.strftime("%Y%m%d%H%M")
for f in sorted(raiz.glob("*.html")):
    s = f.read_text(encoding="utf-8")
    n = re.sub(r'((?:href|src)="(?:css|js|img)/[^"?]+)(?:\?v=\d+)?"', rf'\1?v={v}"', s)
    if n != s:
        f.write_text(n, encoding="utf-8"); print("versão", v, "→", f.name)
