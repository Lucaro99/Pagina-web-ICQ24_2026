S=$(dirname "$0"); F9="03 - Plataformas/01 - Five9"; OV="03 - Plataformas/03 - ICQ24 Suite/03 - OmniVision/Assets"
while IFS='|' read k src out; do sc=$(grep "^$k " $S/scales.txt | cut -d' ' -f2); [ -z "$ONLY" ] || echo "$ONLY" | grep -qw "$k" || continue; node $S/patch.js "$k" "$src" "$sc" "$out" | grep -v "^   "; done <<LIST
nsol3|01 - Home/Asset/Nuestras Soluciones_3.webp|01 - Home/Asset/EN/Nuestras Soluciones_3_EN.webp
hero_f9|$F9/00 - Five9 principal/Assets/Hero_Five9.webp|$F9/00 - Five9 principal/Assets/EN/Hero_Five9_EN.webp
dash1_f9|$F9/00 - Five9 principal/Assets/Dash_1_Five9.webp|$F9/00 - Five9 principal/Assets/EN/Dash_1_Five9_EN.webp
dash2_f9|$F9/00 - Five9 principal/Assets/Dash_2_Five9.webp|$F9/00 - Five9 principal/Assets/EN/Dash_2_Five9_EN.webp
footer_avi|$F9/01 - Agentes Virtuales (IVA)/Footer AVI.webp|$F9/01 - Agentes Virtuales (IVA)/Assets/EN/Footer AVI_EN.webp
hero_avi|$F9/01 - Agentes Virtuales (IVA)/Hero AVI.webp|$F9/01 - Agentes Virtuales (IVA)/Assets/EN/Hero AVI_EN.webp
img2_avi|$F9/01 - Agentes Virtuales (IVA)/IMG 2 AVI.webp|$F9/01 - Agentes Virtuales (IVA)/Assets/EN/IMG 2 AVI_EN.webp
dash_aa|$F9/02 - AI Agent Assist/Dash Agent Assist.webp|$F9/02 - AI Agent Assist/Assets/EN/Dash Agent Assist_EN.webp
footer_aa|$F9/02 - AI Agent Assist/Footer Agent Assist.webp|$F9/02 - AI Agent Assist/Assets/EN/Footer Agent Assist_EN.webp
hero_aa|$F9/02 - AI Agent Assist/Hero Agente Assist.webp|$F9/02 - AI Agent Assist/Assets/EN/Hero Agente Assist_EN.webp
footer_aqm|$F9/04 - Agentic Quality Management/Footer_AQM.webp|$F9/04 - Agentic Quality Management/Assets/EN/Footer_AQM_EN.webp
hero_aqm|$F9/04 - Agentic Quality Management/hero_AQM.webp|$F9/04 - Agentic Quality Management/Assets/EN/hero_AQM_EN.webp
middle_aqm|$F9/04 - Agentic Quality Management/Middle_AQM.webp|$F9/04 - Agentic Quality Management/Assets/EN/Middle_AQM_EN.webp
footer_ov|$OV/Footer_Omnivision.webp|$OV/EN/Footer_Omnivision_EN.webp
dash_ov|$OV/Dash_Omnivision.png|$OV/EN/Dash_Omnivision_EN.webp
pc_sop|06 - Soporte/Assets/PC.webp|06 - Soporte/Assets/EN/PC_EN.webp
LIST
