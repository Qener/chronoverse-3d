#!/usr/bin/env python3
"""Tworzy src/zrodla.js z bibliografii w docs/chronoverse/WIEDZA.md i dopisanych źródeł uzupełniających."""
import re, json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
s = (R/'docs/chronoverse/WIEDZA.md').read_text(encoding='utf-8').split('## Bibliografia')[1]
Z = {m[0]: [m[1].replace('# ', '', 1) if m[1].startswith('# ') else m[1], m[2]] for m in re.findall(r'- (S\d+) • \[(.+)\]\((https://\S+?)\) —', s)}
assert len(Z) == 28, len(Z)
# Uzupełnienia dla scen bez karty K (patrz docs/chronoverse/AUDYT.md)
Z.update({
 'S29': ['Cell – Genetics Glossary, National Human Genome Research Institute', 'https://www.genome.gov/genetics-glossary/Cell'],
 'S30': ['Diffusion Decision Model: Current Issues and History', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4928591/'],
 'S31': ['The End of Cosmology? – Scientific American', 'https://www.scientificamerican.com/article/the-end-of-cosmology/'],
 'S32': ['Industrial Revolution and Technology – National Geographic', 'https://www.nationalgeographic.org/article/industrial-revolution-and-technology/'],
})
(R/'src/zrodla.js').write_text('// Tworzy tools/zrodla_z_wiedzy.py. Nazwy działają offline, adres otwiera dopiero użytkownik.\nexport const ZRODLA = ' + json.dumps(Z, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
