#!/bin/sh
# Genera todos los GIF de flujo en la carpeta Assets de cada página (3 en paralelo).
cd "$(dirname "$0")"
dest() { case "$1" in AA_*) echo "../../Agent Assist/Assets";; AQM_*) echo "../../AQM/Assets";; CRM_*) echo "../../CRM Integrations/Assets";; OMNI_*) echo "../../Omnichannel/Assets";; WFM_*) echo "../../WFM/Assets";; WFO_*) echo "../../WFO/Assets";; esac; }
mkdir -p "../../Agent Assist/Assets" "../../AQM/Assets"
ls frags | sed 's/.frag.html//' | xargs -P 3 -I{} sh -c 'D="$(case {} in AA_*) echo "../../Agent Assist/Assets";; AQM_*) echo "../../AQM/Assets";; CRM_*) echo "../../CRM Integrations/Assets";; OMNI_*) echo "../../Omnichannel/Assets";; WFM_*) echo "../../WFM/Assets";; WFO_*) echo "../../WFO/Assets";; esac)"; sh build.sh {} "$D"'
