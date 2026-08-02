# Portfolio — Paolo Vilcapoma Flores

Sitio estático de una página (HTML/CSS/JS vanilla, sin build step), recreado desde el
handoff de diseño `design_handoff_portfolio`.

## Estructura

```
site/
├── index.html        # todo el contenido (hero, proyectos, experiencia, stack, formación, CV)
├── css/styles.css    # tokens del tema multicloud + layout + responsive < 900px
├── js/main.js        # canvas de topología cloud + ciclo AWS↔Azure (colores y servicios del pipeline)
├── cv/CV.pdf         # CV enlazado desde el header y la tarjeta de descarga
├── logos/            # aws.svg / azure.svg (locales, sin CDN)
└── img/              # avatar.png (favicon) y social-preview.png (Open Graph 1280×640)
```

## Ver en local

```bash
cd site
python -m http.server 8000   # o: npx serve
# → http://localhost:8000
```

(Abrir `index.html` directo con doble clic también funciona.)

## Implementado del checklist del handoff

- Tokens como CSS custom properties en `:root`. Tema fijo: `multicloud` (decisión posterior
  al handoff — se quitó el selector de 6 paletas; las otras paletas siguen documentadas en
  `../design_handoff_portfolio/README.md` por si se quieren restaurar).
- Ciclo AWS↔Azure de 17 s: recolorea los tokens y alterna los servicios del pipeline
  (S3↔Data Lake Storage, Glue↔Data Factory, Redshift↔Synapse, Athena↔Power BI).
- `prefers-reduced-motion`: congela el ciclo en identidad AWS **y** el canvas (frame estático).
- Pausa de ambas animaciones cuando la pestaña está oculta (`document.hidden`).
- Responsive < 900 px: grids a 1 columna, `h1` con `clamp()`, pipeline con scroll horizontal,
  menor densidad de nodos en el canvas.
- SEO/meta: `lang="es"`, title, description, Open Graph + Twitter card, favicon desde el avatar.
- Accesibilidad: `aria-label`/`aria-pressed` y foco visible en los swatches; texto pequeño
  con acento usa `--acctxt` (≥ 4.5:1).
- Assets locales: logos AWS/Azure descargados al repo, CV servido desde `/cv/`.

## Deploy

Cualquier hosting estático sirve la carpeta `site/` tal cual:

- **GitHub Pages**: subir el contenido de `site/` a un repo (o a `/docs`) y activar Pages.
- **Vercel / Netlify**: arrastrar la carpeta o conectar el repo; sin comando de build,
  output directory = raíz.

Tras el deploy, cambiar `og:image` en `index.html` a la URL absoluta
(`https://<dominio>/img/social-preview.png`).

## Piezas gráficas (banners)

Los PNG exportados del diseño están en `../export/`:
LinkedIn cover 1584×396, README de GitHub 1280×320, social preview 1280×640,
avatar 400×400 y tira de marca 1280×120.
