#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Regenere sitemap.xml a partir des dates git de modification du contenu.

A lancer depuis la racine du depot, apres avoir commite les modifications de
contenu : python3 tools/sitemap.py

changefreq et priority ne sont pas emis. Google a confirme les ignorer, Bing
aussi. Un lastmod inexact est pire que pas de lastmod du tout : les moteurs
cessent de lui faire confiance, d'ou la lecture des dates dans git plutot
qu'une valeur ecrite a la main.
"""
import io, os, datetime, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dates import dates

BASE = "https://arnaudherr.be/"

PAGES = [
    ("",                 "index.html"),
    ("consultance/",     "consultance/index.html"),
    ("medecins-esthetiques/", "medecins-esthetiques/index.html"),
    ("en/aesthetic-clinics/", "en/aesthetic-clinics/index.html"),
    ("consultant-ia-bruxelles/", "consultant-ia-bruxelles/index.html"),
    ("consultant-ia-brabant-wallon/", "consultant-ia-brabant-wallon/index.html"),
    ("consultant-ia-liege/", "consultant-ia-liege/index.html"),
    ("consultant-ia-namur/", "consultant-ia-namur/index.html"),
    ("questions-a-poser/", "questions-a-poser/index.html"),
    ("articles/",        "articles/index.html"),
    ("articles/quelle-tache-automatiser-en-premier/", "articles/quelle-tache-automatiser-en-premier/index.html"),
    ("articles/classer-renommer-documents-ocr-ia/", "articles/classer-renommer-documents-ocr-ia/index.html"),
    ("articles/agent-ia-chatbot-ou-automatisation/", "articles/agent-ia-chatbot-ou-automatisation/index.html"),
    ("articles/agence-ia-ou-consultant-independant/", "articles/agence-ia-ou-consultant-independant/index.html"),
    ("articles/extraire-donnees-document-erp/", "articles/extraire-donnees-document-erp/index.html"),
    ("articles/agent-ia-odoo/", "articles/agent-ia-odoo/index.html"),
    ("articles/automatiser-reponses-clients-ia/", "articles/automatiser-reponses-clients-ia/index.html"),
    ("articles/logiciel-metier-sur-mesure-ou-logiciel-du-marche/", "articles/logiciel-metier-sur-mesure-ou-logiciel-du-marche/index.html"),
    ("articles/ia-rgpd-ai-act-donnees-entreprise/", "articles/ia-rgpd-ai-act-donnees-entreprise/index.html"),
    ("articles/brancher-un-mcp-sur-wordpress/", "articles/brancher-un-mcp-sur-wordpress/index.html"),
    ("articles/combien-coute-une-automatisation-ia/", "articles/combien-coute-une-automatisation-ia/index.html"),
    ("articles/pourquoi-une-automatisation-plante-en-production/", "articles/pourquoi-une-automatisation-plante-en-production/index.html"),
    ("articles/securiser-site-avant-les-fetes/", "articles/securiser-site-avant-les-fetes/index.html"),
    ("agents-metier/",   "agents-metier/index.html"),
    ("pilotage-donnees/","pilotage-donnees/index.html"),
    ("sites-web-ia/",    "sites-web-ia/index.html"),
    ("saas-sur-mesure/", "saas-sur-mesure/index.html"),
    ("developpeur-wordpress/", "developpeur-wordpress/index.html"),
    ("consultant-geo/",  "consultant-geo/index.html"),
    ("sous-traitance/",  "sous-traitance/index.html"),
    ("ia-maitrisee/",    "ia-maitrisee/index.html"),
    ("a-propos/",        "a-propos/index.html"),
    ("contact/",         "contact/index.html"),
    ("mentions-legales/","mentions-legales/index.html"),
]


def now():
    return datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat()


def lastmod(path):
    """Date de la derniere modification du CONTENU de la page.

    Pas celle du dernier commit : un changement d'animation, de version du CSS
    ou de pied de page touche toutes les pages a la fois, et les 33 URL
    affichaient alors la meme date. Un lastmod qui bouge partout en meme temps
    ne dit plus rien aux moteurs. tools/dates.py compare donc le <main>, le
    titre et la description d'une revision a l'autre et ne retient que les
    commits qui les ont change. Un fichier modifie sur le disque sans etre
    commite est date de maintenant.
    """
    try:
        return dates(path, tete=True, travail=True)[1] or now()
    except Exception:
        return now()


def main():
    rows = []
    for slug, path in PAGES:
        rows.append("  <url>\n    <loc>%s%s</loc>\n    <lastmod>%s</lastmod>\n  </url>"
                    % (BASE, slug, lastmod(path)))
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<!-- Genere par tools/sitemap.py. Ne pas editer a la main.\n'
           "     changefreq et priority sont volontairement absents : les moteurs\n"
           "     les ignorent. Seul lastmod compte, a condition d'etre exact. -->\n"
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
           + "\n".join(rows) + "\n</urlset>\n")
    io.open("sitemap.xml", "w", encoding="utf-8").write(xml)
    sys.stdout.write("sitemap.xml regenere : %d URL\n" % len(PAGES))


if __name__ == "__main__":
    main()
