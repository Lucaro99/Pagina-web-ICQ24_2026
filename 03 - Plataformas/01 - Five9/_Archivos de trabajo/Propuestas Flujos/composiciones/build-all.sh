#!/bin/sh
# Genera todos los GIF de flujo en la carpeta Assets de cada página (3 en paralelo).
cd "$(dirname "$0")"
dest() { case "$1" in AA_*) echo "../../../02 - AI Agent Assist/Assets";; AQM_*) echo "../../../04 - Agentic Quality Management/Assets";; CRM_*) echo "../../../08 - CRM Integraciones/Assets";; OMNI_*) echo "../../../07 - Omnicanalidad/Assets";; WFM_*) echo "../../../06 - Workforce Management (WFM)/Assets";; WFO_*) echo "../../../05 - Workforce Optimization (WFO)/Assets";; esac; }
mkdir -p "../../../02 - AI Agent Assist/Assets" "../../../04 - Agentic Quality Management/Assets"
ls frags | sed 's/.frag.html//' | xargs -P 3 -I{} sh -c 'D="$(case {} in AA_*) echo "../../../02 - AI Agent Assist/Assets";; AQM_*) echo "../../../04 - Agentic Quality Management/Assets";; CRM_*) echo "../../../08 - CRM Integraciones/Assets";; OMNI_*) echo "../../../07 - Omnicanalidad/Assets";; WFM_*) echo "../../../06 - Workforce Management (WFM)/Assets";; WFO_*) echo "../../../05 - Workforce Optimization (WFO)/Assets";; esac)"; sh build.sh {} "$D"'
