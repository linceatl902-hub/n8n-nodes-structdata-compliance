# Changelog

## 0.1.1

- Add native RapidAPI Key authentication mode with direct RapidAPI Hub subscription URLs as the default self-serve billing flow.
- Route EUDR Plot operations and CLP-2027 SDS operations to their dedicated RapidAPI hosts and dedicated Cloud Run production services.
- Align single-request EUDR `max_plots` bounds (`1..2`) with the Cloud Run anti-arbitrage HTTP contract.

## 0.1.0

- Add declarative EUDR plot audit, point baseline comparison, DDS packaging, and geometry repair operations.
- Add declarative SDS PDF audit, ECHA UFI validation, and mixture BOM verification operations.
- Add API key credentials, light and dark SVG icons, strict n8n checks, and provenance publishing workflows.
