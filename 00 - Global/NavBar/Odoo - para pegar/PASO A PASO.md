# Nav ICQ24 en Odoo — Paso a paso

Basado en la guía "Guia paso a paso - navbar ICQ24" (Ticket 5856), adaptado al nav nuevo.

**Qué NO se toca:** el logo, el buscador, el selector de idioma, "Identificarse" (login) y el botón Contáctanos.
Esos elementos siguen siendo los de Odoo y funcionan igual.
Solo cambia lo que se abre al pasar el mouse por cada menú.

## Archivos de esta carpeta

| Archivo | Dónde va |
|---|---|
| `1 - Codigo HEAD (CSS + JS).html` | Al final del `<head>` del sitio (una sola vez) |
| `2 - Mega menu SOLUCIONES.html` | Dentro del mega menú **Soluciones** |
| `3 - Mega menu PLATAFORMAS.html` | Dentro del mega menú **Plataformas** |
| `4 - Mega menu RECURSOS.html` | Dentro del mega menú **Recursos** |
| `5 - Mega menu COMPANIA.html` | Dentro del mega menú **Compañía** |

Para copiar un archivo: ábrelo con el Bloc de notas o VS Code, presiona Ctrl+A y luego Ctrl+C.

---

## Paso 0 — Respaldo (5 minutos)

1. Abre **Sitio → Editor HTML/CSS → "Inyectar código en el encabezado o cuerpo"**.
2. Copia todo lo que hay en el cuadro del encabezado (head) y en el del cuerpo (body).
3. Pégalo en un Bloc de notas y guárdalo como `respaldo-head-AAAA-MM-DD.txt`.
4. Abre **Sitio → Menús → Editar menú** y toma una captura de pantalla.

Esto reemplaza las consultas SQL de la guía, que necesitan acceso a la base de datos.

## Paso 1 — Pegar el código del head

1. Abre otra vez el cuadro del **encabezado (head)**.
2. Ve hasta el **final**, después de todo lo que ya existe.
3. Pega el contenido de `1 - Codigo HEAD (CSS + JS).html` y guarda.

> ⚠️ No borres ni reemplaces nada de lo que ya está (Google Tag Manager, Clarity, google-site-verification).

## Paso 2 — Ordenar los menús (Editor de menú)

Hoy el sitio tiene: Soluciones (lista normal), Productos (mega menú), Recursos (lista normal), Compañía (lista normal) y Soporte.

1. **Productos** → cámbiale el nombre a **Plataformas**.
2. **Soluciones**, **Recursos** y **Compañía** son listas normales y no se pueden convertir en mega menú.
   Haz esto con cada una:
   - Bórrala junto con sus sub-elementos.
   - Créala otra vez con el mismo nombre usando **"Agregar elemento de mega menú"**.
3. Arrastra los menús hasta que queden en este orden:
   **Soluciones · Plataformas · Recursos · Compañía · Soporte**
4. **Soporte** se queda como enlace normal a `/soporte`.
5. Guarda.

## Paso 3 — Pegar el contenido en cada mega menú

Entra a **Editar** en la página de inicio y repite esto con cada mega menú.

1. Pasa el mouse sobre el menú para que se abra.
2. **Solo en Plataformas:** primero borra sus columnas actuales, una por una.
   Así Odoo vuelve a poner el contenido de ejemplo, que incluye la fila de iconos sociales.
3. Arrastra el bloque **"Código incrustado" / "Embed Code"** sobre la fila de iconos sociales.
4. Con el bloque seleccionado, haz clic en **Editar** en el panel de la derecha.
5. Haz clic dentro del cuadro de código, presiona **Ctrl+A** y luego **Ctrl+V** con el archivo correspondiente.
6. Guarda el cuadro de código.
7. Borra las columnas de ejemplo una por una, y luego borra la fila de iconos sociales.
8. En el panel derecho, elige **Tamaño del mega menú**:

| Menú | Archivo | Tamaño |
|---|---|---|
| Soluciones | `2 - Mega menu SOLUCIONES.html` | Narrow (estrecho) |
| Plataformas | `3 - Mega menu PLATAFORMAS.html` | Full-Width (ancho completo) |
| Recursos | `4 - Mega menu RECURSOS.html` | Narrow (estrecho) |
| Compañía | `5 - Mega menu COMPANIA.html` | Narrow (estrecho) |

Cuando termines los 4 menús, presiona **Guardar**.

> En modo edición los paneles se ven sin estilo o "planos". Es normal: revisa siempre el resultado ya guardado.

## Paso 4 — Revisar (ventana de incógnito)

- [ ] Los 4 menús se abren al pasar el mouse.
- [ ] Solo se abre un menú a la vez.
- [ ] En Plataformas, al pasar por Five9, Atlassian, ICQ24 Suite, Verint, Khomp y Odoo cambia el panel de la derecha.
- [ ] El título de cada plataforma y "Ver todo →" llevan a la página principal de esa plataforma.
- [ ] Todos los enlaces abren la página correcta (la lista está abajo).
- [ ] **Identificarse** funciona.
- [ ] El **cambio de idioma** (Español / English) funciona.
- [ ] En el celular (menú hamburguesa) se ven las listas completas, una debajo de otra.
- [ ] Si aparece el teléfono en el header y no debe estar, ocúltalo (como dice la guía).

## Paso 5 — Inglés

1. Entra a **/en**, activa el modo traducción y traduce los nombres de los menús:
   Solutions · Platforms · Resources · Company · Support.
2. Por ahora, el contenido de los paneles seguirá en español en /en.
   Puedo preparar las versiones en inglés de los 4 archivos cuando Marketing apruebe los textos.

> ⚠️ En /en Odoo solo deja **traducir** textos, no editar el código. Si después cambias los iconos
> de un mega menú en español, la copia en inglés puede quedarse con los iconos viejos (se ven dos).
> Solución: borrar ese mega menú y crearlo de nuevo (Pasos 2 y 3), y luego volver a traducir sus textos en /en.

## Si algo sale mal (volver atrás)

1. En el cuadro del head, borra todo lo que está entre `ICQ24 · MEGA MENÚS DEL HEADER` y el último `</script>` que pegaste.
2. Vuelve a dejar los menús como en la captura del Paso 0.

---

## Enlaces usados (tomados del sitio actual)

- **Soluciones:**
  - `/soluciones-contact-center-cx`
  - `/soluciones-automatizacion-ia-avanzada`
  - `/soluciones-analitica-optimizacion-operativa`
  - `/soluciones-itsm-mesa-de-ayuda-gestion-proyectos`
- **Five9:** `/five9-software-inteligente-contact-center`
  - IVA: `/five9-agentes-virtuales-inteligentes-ivas`
  - AI Agent Assist: `/five9-ai-agent-assist`
  - Analytics AI: `/five9-analitica-ia-avanzada`
  - Agentic QM: `/five9-agentic-quality-management`
  - WFO: `/five9-workforce-optimization`
  - WFM: `/five9-workforce-management`
  - Omnicanalidad: `/five9-omnichannel`
  - CRM Integraciones: `/five9-integraciones-crm`
- **Atlassian:** `/atlassian`
  - Jira Service Management: `/jiraservicemanagement`
  - Jira: `/jira`
  - Confluence: `/confluence`
  - System of Work: `/atlassian-system-of-work`
- **ICQ24 Suite:** `/icq24-suite-soluciones-contact-center`
  - OmniQ: `/omniq`
  - OmniConnect: `/omniconnect-1`
  - OmniVision: `/omnivision-inteligencia-conversacional-ia`
- **Verint:** `/verint`
  - WFM: `/verint-wfm`
  - QM: `/verint-quality-management`
  - Speech Analytics: `/verint-speech-analytics`
  - QM Automático: `/qm-automatico`
- **Khomp:** `/khomp`
  - Manager One: `/manager-one`
  - Insights: `/insight-khomp-analisis`
  - Click2Call: `/click2call`
- **Odoo:** `/odoo-1`
  - ERP: `/odoo`
  - CRM: `/crm`
- **Recursos:**
  - Casos de Uso: `/casos-de-uso`
  - Blog: `/blog`
  - Cursos: `/slides`
- **Compañía:**
  - Acerca de: `/about-us`
  - Equipo: `/nuestro-equipo`
  - Soluciones y Partners: `/soluciones-y-partners`
- **Botón inferior de Plataformas:** `/contactus`

## Límites conocidos (igual que en la guía)

- Los menús se abren al pasar el mouse, no con clic.
- El ancho solo puede ser Full-Width o Narrow.
- Los iconos son los de Odoo (Font Awesome 4), por eso algunos se ven un poco distintos al diseño.
- En pantallas de laptop pequeñas (~1024 px), Odoo mete algunos menús dentro de un botón "+" cuando no caben.
  Esto ya pasa hoy en el sitio. Ahí los paneles se ven como lista.
