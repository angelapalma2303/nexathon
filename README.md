# Nexathon — Pasaporte técnico para el acceso a mercados

Proyecto del equipo para la **Hackathon NEXATON ADEX 2026 — Reto 3: Aduanas y Mercados** (*"Pasaporte técnico: dominando el acceso a mercados"*).

🔗 **Aplicación publicada:** https://angelapalma2303.github.io/nexathon/

## Propósito

Plataforma web que combina **inteligencia artificial**, **inteligencia comercial**, **cumplimiento aduanero** y **trazabilidad blockchain** para ayudar a las mipymes exportadoras peruanas a:

- elegir el mercado de destino más conveniente;
- clasificar correctamente sus productos (subpartida arancelaria);
- conocer los requisitos de acceso y las preferencias arancelarias de los TLC;
- detectar inconsistencias en sus documentos de embarque antes de exportar;
- demostrar ante compradores que sus documentos no fueron alterados después de registrarse.

## Contexto empresarial (caso ficticio)

**Selva Viva Agroexport S.R.L.** (Tarapoto, San Martín) exporta pulpa congelada de **camu camu** y **aguaje** y busca entrar a **Corea del Sur** y **Alemania**. Su primer envío de prueba fue retenido por una clasificación arancelaria errónea, documentos inconsistentes, desconocimiento de los LMR de la UE y falta del certificado de origen del TLC Perú–Corea. Detalle completo en [`PROJECT_BRIEF.md`](PROJECT_BRIEF.md).

> Todos los datos de la empresa y de sus operaciones son **ficticios** y se usan solo para la demostración.

## Estado del desarrollo

| Etapa | Estado |
|---|---|
| 0 — Protocolo de colaboración y diagnóstico | ✅ Completada (2026-12-15) |
| 1 — Definición de MVP, arquitectura y flujo | ⏳ Pendiente de aprobación del equipo |
| 2–8 | Por iniciar |

Por ahora la página publicada contiene solo un **login estático de prueba** (provisional, sin autenticación real; ver [`AGENTS.md`](AGENTS.md) §10).

## Uso actual

1. Abrir https://angelapalma2303.github.io/nexathon/
2. Ingresar con las credenciales ficticias que muestra la página (`demo@example.com` / `demo123`). Es solo una simulación: no ingresar datos reales.

No se requiere instalar nada. Para trabajar localmente basta con abrir `index.html` en el navegador.

## Arquitectura

**Pendiente de aprobación.** La propuesta (sitio estático en GitHub Pages + intermediario serverless opcional para IA + registro de huellas en una testnet pública, con respaldos sin conexión) y sus alternativas están en [`DECISIONS.md`](DECISIONS.md) y resumidas en [`ROADMAP.md`](ROADMAP.md) §4.

## Documentación del proyecto

| Archivo | Contenido |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Instrucciones compartidas para agentes de IA: protocolo, seguridad, validación |
| [`CLAUDE.md`](CLAUDE.md) | Importa `AGENTS.md` para Claude Code |
| [`PROGRESS.md`](PROGRESS.md) | Estado actual y próxima tarea |
| [`DECISIONS.md`](DECISIONS.md) | Decisiones técnicas y funcionales con su estado |
| [`ROADMAP.md`](ROADMAP.md) | Etapas, MVP propuesto, criterios de aceptación y riesgos |
| [`PROJECT_BRIEF.md`](PROJECT_BRIEF.md) | Reto, contexto empresarial, requisitos oficiales y rúbrica |

## Avisos

- La aplicación **no emite certificaciones oficiales** ni garantiza la autorización aduanera; las clasificaciones arancelarias sugeridas requieren validación de un especialista.
- El componente blockchain usa **solo redes de prueba**, sin dinero real ni tokens, y registra únicamente huellas criptográficas, nunca documentos ni datos personales.
