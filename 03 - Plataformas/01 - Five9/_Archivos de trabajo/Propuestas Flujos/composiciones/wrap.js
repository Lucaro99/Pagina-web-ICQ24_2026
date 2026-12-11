// Envuelve frags/<Nombre>.frag.html (solo el <body>) con la cabecera común y escribe <Nombre>.html
const fs = require('fs');
const path = require('path');
const name = process.argv[2];
const body = fs.readFileSync(path.join(__dirname, 'frags', name + '.frag.html'), 'utf8');
const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<title>${name}</title>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
<link rel="stylesheet" href="base.css" />
<link rel="stylesheet" href="slides.css" />
<link rel="stylesheet" href="flujo.css" />
<link rel="stylesheet" href="flujos.css" />
<script>if (location.search.includes("white")) document.documentElement.classList.add("white");</script>
</head>
${body.trim()}
<script src="anim.js"></script>
</html>
`;
fs.writeFileSync(path.join(__dirname, name + '.html'), html);
