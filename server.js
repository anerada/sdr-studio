const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/api/generar', async (req, res) => {
  const { entidad, provincia, contacto, extra, presupuesto } = req.body;

  if (!entidad || !provincia) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    // PASO 1: Generar datos del territorio
    res.write(`data: ${JSON.stringify({ tipo: 'log', msg: 'Analizando el territorio...' })}\n\n`);

    const datosStream = await client.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system: `Eres experto en demografía española y políticas territoriales rurales.
Genera datos reales y precisos sobre el territorio indicado basándote en el INE y fuentes oficiales.
Devuelve SOLO JSON válido sin markdown con esta estructura exacta:
{
  "municipios": "número real de municipios en la provincia",
  "habitantes": "población total con formato 36.146",
  "mayores65": "porcentaje con formato 24,43%",
  "densidad": "hab/km² con formato 21,79 hab/km²",
  "reto_titulo": "frase impactante sobre la oportunidad de ${provincia}",
  "reto_texto": "2 frases sobre por qué esta entidad puede liderar la solución al reto demográfico rural en materia dental",
  "contexto_demografico": "párrafo de 3 frases sobre la realidad demográfica y el problema de acceso dental en este territorio",
  "respaldo": [
    {"titulo": "Ley o normativa clave", "texto": "cómo aplica a este territorio"},
    {"titulo": "Programa de financiación estatal 2024-2025", "texto": "cómo puede aprovecharlo esta entidad"},
    {"titulo": "Programa local existente en ${provincia}", "texto": "cómo SDR complementa este programa"},
    {"titulo": "Otro programa o fondo europeo disponible", "texto": "cómo pueden financiar el programa"}
  ],
  "integracion": [
    {"titulo": "Iniciativa local 1 de ${entidad}", "texto": "cómo SDR se integra y potencia esta iniciativa"},
    {"titulo": "Iniciativa local 2 o programa autonómico", "texto": "cómo SDR se integra"},
    {"titulo": "Fondos LEADER u otros europeos disponibles en ${provincia}", "texto": "cómo pueden financiar el programa SDR"}
  ],
  "por_que_colaborar": [
    "ventaja concreta 1 para la entidad",
    "ventaja concreta 2",
    "ventaja concreta 3",
    "ventaja concreta 4",
    "ventaja concreta 5"
  ],
  "proximos_pasos": [
    "Paso 1 concreto",
    "Paso 2 concreto",
    "Paso 3 concreto"
  ]
}`,
      messages: [{ role: 'user', content: `Entidad: ${entidad}. Provincia: ${provincia}. Contexto adicional: ${extra || 'ninguno'}. Presupuesto orientativo: ${presupuesto || 'a definir'}.` }]
    });

    let datosRaw = '';
    for await (const chunk of datosStream) {
      if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
        datosRaw += chunk.delta.text;
      }
    }

    const clean = datosRaw.replace(/```json|```/g, '').trim();
    const s = clean.indexOf('{'), e = clean.lastIndexOf('}');
    const datos = JSON.parse(clean.substring(s, e + 1));

    res.write(`data: ${JSON.stringify({ tipo: 'log', msg: 'Datos del territorio generados ✓' })}\n\n`);
    res.write(`data: ${JSON.stringify({ tipo: 'log', msg: 'Redactando el dossier con IA...' })}\n\n`);

    // PASO 2: Generar HTML del dossier
    const htmlSystem = `Eres el diseñador web y redactor de Salud Dental Rural (SDR), empresa de clínicas dentales móviles rurales del Grupo RDL.

MARCA SDR:
- Colores: #1A3D1F verde oscuro (fondos), #2D6E35 verde medio, #4CCB5A lima/acento, #D4F5D8 lima pálido, #F7F5F0 crema
- Tipografía: Playfair Display 900 para títulos grandes, DM Sans para cuerpo
- Estética: editorial premium, oscuro y elegante, números grandes en lima
- Logo: cuadrado lima con "R" en verde oscuro

ESTRUCTURA OBLIGATORIA (10 secciones):
1. NAV fijo: logo SDR + "SALUD DENTAL RURAL" + indicador "PROPUESTA PARA [entidad]"
2. HERO/PORTADA: fondo verde oscuro, "Salud Dental Rural" Playfair grande, subtítulo, "PROPUESTA PARA [entidad]" prominente
3. EL RETO DEL TERRITORIO: título impactante, 4 estadísticas reales en grid (números grandes lima)
4. RESPALDO INSTITUCIONAL: 4 cards con borde lima izquierdo, título normativa + texto
5. EL PROGRAMA SDR: 4 servicios numerados 01-04 con título y descripción detallada
6. POR QUÉ COLABORAR: 5 ventajas con checks lima para la entidad
7. RESPALDADOS POR GRUPO RDL: 4 KPIs (+30 años experiencia, +10 años SDR, +30.000 pacientes, Pioneros en España) + empresas del grupo: SERMADE, SMD Clinic, Clínica Eugenia, Salud Dental Rural
8. CÓMO FUNCIONA: 3 pasos numerados con iconos
9. INTEGRACIÓN CON INICIATIVAS DE [ENTIDAD]: 3 programas/fondos específicos del territorio
10. CONTACTO/FOOTER: "HABLEMOS." grande, datos de contacto

DATOS DE CONTACTO SIEMPRE: c.cabello@sermade.es · 650 84 04 76 · sermade.es
FOOTER: SALUD DENTAL RURAL · GRUPO RDL · sermade.es · 650 84 04 76

REGLAS TÉCNICAS:
- HTML completo con DOCTYPE, head, body
- Google Fonts importadas en head (Playfair Display + DM Sans)
- Sin imágenes externas, sin SVGs externos
- Animaciones fadeUp con CSS keyframes al hacer scroll
- Completamente responsivo (móvil + escritorio)
- CSS inline en <style> en el head
- JS inline en <script> al final del body
- Devuelve SOLO el HTML completo, sin markdown, sin explicaciones`;

    const htmlUser = `Genera el dossier web completo para:
ENTIDAD: ${entidad}
PROVINCIA: ${provincia}
CONTACTO: ${contacto || 'no especificado'}
PRESUPUESTO: ${presupuesto || 'A consultar con la entidad'}

DATOS DEL TERRITORIO (usa estos datos reales):
- Municipios: ${datos.municipios}
- Habitantes: ${datos.habitantes}
- Mayores de 65: ${datos.mayores65}
- Densidad: ${datos.densidad}
- Contexto demográfico: ${datos.contexto_demografico}

SECCIÓN "EL RETO":
Título: ${datos.reto_titulo}
Texto: ${datos.reto_texto}

SECCIÓN "RESPALDO INSTITUCIONAL":
${datos.respaldo.map((r, i) => `${i+1}. ${r.titulo}: ${r.texto}`).join('\n')}

SECCIÓN "POR QUÉ COLABORAR":
${datos.por_que_colaborar.map((v, i) => `${i+1}. ${v}`).join('\n')}

SECCIÓN "INTEGRACIÓN CON INICIATIVAS DE ${entidad.toUpperCase()}":
${datos.integracion.map((r, i) => `${i+1}. ${r.titulo}: ${r.texto}`).join('\n')}

PRÓXIMOS PASOS:
${datos.proximos_pasos.map((p, i) => `${i+1}. ${p}`).join('\n')}`;

    res.write(`data: ${JSON.stringify({ tipo: 'log', msg: 'Generando HTML del dossier...' })}\n\n`);

    const htmlStream = await client.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8000,
      system: htmlSystem,
      messages: [{ role: 'user', content: htmlUser }]
    });

    let htmlContent = '';
    for await (const chunk of htmlStream) {
      if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
        htmlContent += chunk.delta.text;
      }
    }

    // Limpiar markdown si viene
    htmlContent = htmlContent.replace(/^```html\n?/, '').replace(/\n?```$/, '').trim();

    res.write(`data: ${JSON.stringify({ tipo: 'log', msg: 'Dossier generado ✓' })}\n\n`);
    res.write(`data: ${JSON.stringify({ tipo: 'resultado', html: htmlContent, datos, entidad, provincia, presupuesto }) }\n\n`);
    res.write(`data: ${JSON.stringify({ tipo: 'fin' })}\n\n`);
    res.end();

  } catch (err) {
    console.error(err);
    res.write(`data: ${JSON.stringify({ tipo: 'error', msg: err.message })}\n\n`);
    res.end();
  }
});

app.listen(PORT, () => {
  console.log(`SDR Studio corriendo en http://localhost:${PORT}`);
});
