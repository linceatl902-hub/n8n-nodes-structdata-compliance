# n8n-nodes-structdata-compliance

This is an n8n community node for StructData Compliance. It connects workflows to the StructData Compliance Cloud Run REST gateway for EUDR plot checks and CLP-2027 SDS, UFI, and mixture BOM checks.

[n8n](https://n8n.io/) is a workflow automation platform. This package uses declarative HTTP routing and has no external runtime dependencies. The gateway performs the compliance checks and document parsing.

## Installation

For self-hosted n8n, open **Settings > Community Nodes**, select **Install**, and enter `n8n-nodes-structdata-compliance` once the package is published. Follow the [n8n community node installation guide](https://docs.n8n.io/integrations/community-nodes/installation/).

For local development, use Node.js 22 LTS and run these commands in this package directory:

```sh
npm install --ignore-scripts
npm run lint
npm run build
npx n8n-node cloud-support
```

## Operations

Every operation sends a POST request to the configured StructData Compliance gateway using the selected API credential. The node returns the gateway's JSON response as n8n output items.

### EUDR Plot & Baseline

| Operation               | Gateway endpoint           | Inputs and behavior                                                                                                                                             |
| ----------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Audit Plots             | `/v1/eudr/audit`           | GeoJSON, KML, or CSV text in **Payload**; input format detection or an explicit format; optional raster checks, maximum plot count, and strict violation status |
| Compare Point Baselines | `/v1/eudr/raster/compare`  | WGS84 latitude and longitude, plot ID, and optional country and declared area in hectares; compare JRC V3/V4 baselines and Hansen canopy loss                   |
| Package DDS Submission  | `/v1/eudr/dds/package`     | GeoJSON, KML, or CSV text and input format; request TRACES NT GeoJSON and a SHA-256 Annex II DDS draft                                                          |
| Repair Geometry Offline | `/v1/eudr/geometry/repair` | GeoJSON, KML, or CSV text and input format; repair WGS84 geometry and check the 4-hectare polygon rule                                                          |

**Payload** is text, including for GeoJSON. Use a FeatureCollection containing up to 2 plots per HTTP request (iterate over larger batches with n8n's Split In Batches / Loop Over Items node). **Input Format** defaults to automatic detection. Plot audits default to raster checks enabled and 1 plot per request (maximum 2). Add optional country fields only when you have a country value accepted by your gateway.

"Offline" geometry repair describes the gateway operation. The node still sends an HTTP request to the configured gateway.

### CLP-2027 SDS & UFI

| Operation          | Gateway endpoint           | Inputs and behavior                                                                                                                                          |
| ------------------ | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Audit SDS PDF      | `/v1/clp-sds/audit`        | Select PDF URL or PDF Base64 and supply the selected field; document ID; optional expected supplier country, VAT, full sections, and strict violation status |
| Validate ECHA UFI  | `/v1/clp-sds/ufi/validate` | UFI; optional expected country, expected VAT, and strict uppercase check                                                                                     |
| Verify Mixture BOM | `/v1/clp-sds/bom/verify`   | Components JSON array, Section 2 H codes JSON array, and Section 2 EUH codes JSON array                                                                      |

Only the selected PDF source is sent. Base64 input contains the PDF content encoded as text. BOM components use the gateway fields `cas_no`, `raw_concentration_text`, and `h_codes`, for example:

```json
[
	{
		"cas_no": "64-17-5",
		"raw_concentration_text": "60 - < 75 %",
		"h_codes": ["H225"]
	},
	{
		"cas_no": "67-63-0",
		"raw_concentration_text": "15 - < 25 %",
		"h_codes": ["H225", "H319", "H336"]
	}
]
```

Enter Section 2 codes as arrays such as `["H225","H319","H336"]` and `[]`. These JSON inputs are parsed into arrays before being sent. Invalid JSON must be corrected before the request can run.

## Credentials

Create a **StructData Compliance API** credential:

1. Subscribe to one or both live StructData Lab APIs on RapidAPI Hub to obtain your single RapidAPI Key:
   - CLP-2027 SDS & ECHA UFI API: https://rapidapi.com/linceatl902hub/api/eu-clp-2027-sds-pdf-echa-ufi-compliance-auditor
   - EUDR Deforestation V3-V4 & TRACES Auditor API: https://rapidapi.com/linceatl902hub/api/eudr-deforestation-v3-v4-traces-geometry-auditor
2. Keep **Authentication Mode** set to **RapidAPI Key (Self-Serve Subscription)** and paste your RapidAPI key into **API Key**. The node automatically attaches `X-RapidAPI-Key` and routes each resource to its matching RapidAPI gateway (`eu-clp-2027-sds-pdf-echa-ufi-compliance-auditor.p.rapidapi.com` for CLP-2027 SDS & UFI, and `eudr-deforestation-v3-v4-traces-geometry-auditor.p.rapidapi.com` for EUDR Plot & Baseline).
3. For private enterprise gateways, switch **Authentication Mode** to **Direct Cloud Run Key (X-API-Key)** and confirm **CLP-2027 SDS Service Base URL** (`https://structdata-clp-sds-auditor-914519617117.europe-west1.run.app`) and **EUDR Plot Service Base URL** (`https://structdata-eudr-traces-auditor-914519617117.europe-west1.run.app`).
4. Test the credential. It validates `KMTT-DSP3-7FD7-6RWY` against `/v1/clp-sds/ufi/validate`.

## Compatibility

The node targets current self-hosted n8n releases with declarative community node support. The package enables strict n8n Cloud eligibility checks. Installation on n8n Cloud requires publication and approval as a verified community node by n8n; passing local checks does not itself grant that approval.

The gateway must expose all seven documented `/v1/eudr/*` and `/v1/clp-sds/*` endpoints and accept `X-API-Key` authentication. API access, billing, raster availability, and document handling are managed by that service. These checks provide evidence for review; DDS drafts require review before submission.

## Errors

Authentication, invalid inputs, gateway failures, and enabled strict HTTP 422 checks surface as n8n request errors. Inspect the returned gateway error details and correct the credential or input. Use n8n's node error settings if your workflow needs an error branch.

## Development and publishing

The included GitHub Actions workflows expect this standalone package, including `.github`, to be at the repository root. CI runs dependency installation, strict linting, and the build. Dependency installation uses `--ignore-scripts` because the official toolchain's ESLint plugin includes a pnpm-only installation hook. Linting and building run explicitly after installation. The publish workflow runs those checks for tags such as `0.1.0` and `v0.1.0`, verifies that the tag matches `package.json`, then publishes with provenance and `RELEASE_MODE=true`.

Configure the package's [npm trusted publisher](https://docs.npmjs.com/trusted-publishers/) for `linceatl902-hub/n8n-nodes-structdata-compliance` and workflow `publish.yml`, allowing direct publishing with `npm publish`. The workflow upgrades to npm 11 for OIDC support. If trusted publishing is unavailable, set the repository's `NPM_TOKEN` secret to a granular npm token with package publishing permissions and the required automated publishing access. npm can use that token as a fallback. Keep the package repository URL aligned with the public source repository for provenance.

## Resources

- [StructData Compliance source and documentation](https://github.com/linceatl902-hub/n8n-nodes-structdata-compliance)
- [n8n community nodes](https://docs.n8n.io/integrations/community-nodes/)
- [n8n community node verification guidelines](https://docs.n8n.io/integrations/creating-nodes/build/reference/verification-guidelines/)
- [npm provenance](https://docs.npmjs.com/generating-provenance-statements/)

## License

[MIT](LICENSE.md), copyright StructData Lab.

<!-- STUDIO-CATALOG:START -->
## More Deterministic Data & Compliance Tools by StructData Lab

| Tool | Coverage & Key Output | Access Channels | Pricing |
| --- | --- | --- | --- |
| EUDR Deforestation V3/V4 & TRACES Geometry Auditor | JRC V3/V4 baseline comparison, Hansen canopy loss, TRACES geometry repair, and DDS technical drafts. | [Apify Store](https://apify.com/structdata_lab/eudr-traces-deforestation-auditor) / [RapidAPI](https://rapidapi.com/linceatl902hub/api/eudr-deforestation-v3-v4-traces-geometry-auditor) / [REST API](https://structdata-eudr-traces-auditor-914519617117.europe-west1.run.app) / [n8n Node](https://www.npmjs.com/package/n8n-nodes-structdata-compliance) / [GitHub](https://github.com/linceatl902-hub/n8n-nodes-structdata-compliance) | PPE $0.030 / plot-audited ($30.00 / 1k) + Cloud Run / RapidAPI |
| EU CLP-2027 & GHS SDS 16-Section PDF & ECHA UFI Auditor | Verbatim SDS extraction, offline ECHA UFI decoding, Decimal BOM checks, CLP new hazards and UN transport consistency. | [Apify Store](https://apify.com/structdata_lab/eu-clp-sds-ufi-auditor) / [RapidAPI](https://rapidapi.com/linceatl902hub/api/eu-clp-2027-sds-pdf-echa-ufi-compliance-auditor) / [REST API](https://structdata-clp-sds-auditor-914519617117.europe-west1.run.app) / [n8n Node](https://www.npmjs.com/package/n8n-nodes-structdata-compliance) / [GitHub](https://github.com/linceatl902-hub/n8n-nodes-structdata-compliance) | PPE $0.050 / sds-audited ($50.00 / 1k) + Cloud Run / RapidAPI |
| EPD Green Building Products & Leads Scraper | Extract 25,000+ building material EPDs, manufacturer emails, 5-yr expiry dates, PDF links, and 2,100+ global LCA consultants from Environdec (EN 15804). | [Apify Store](https://apify.com/structdata_lab/environdec-epd-scraper) / [RapidAPI](https://rapidapi.com/linceatl902hub/api/epd-green-building-products-lca-consultants-api) / [REST API](https://structdata-aec-b2b-suite-914519617117.europe-west1.run.app) | PPE .0025 / dataset-item (.50 / 1k) + RapidAPI (-/mo) |
| GreenBook Live & BREEAM Directory Scraper | Extract 55,000+ BREEAM certified buildings, BES 6001 responsible sourcing products, and EN 15804 EPDs from BRE GreenBookLive with ISO expiry dates, renewal windows, and direct certificate PDF links. | [Apify Store](https://apify.com/structdata_lab/breeam-greenbook-live-scraper) / [RapidAPI](https://rapidapi.com/linceatl902hub/api/greenbook-live-breeam-certified-directory-api) / [REST API](https://structdata-aec-b2b-suite-914519617117.europe-west1.run.app) | PPE .0025 / record-extracted (.50 / 1k) + RapidAPI (-/mo) |
| Autodesk App Store & Marketplace Leads Scraper | Extract Revit & AutoCAD plugin vendors' verified emails, websites, pricing, ratings, and version compatibility from Autodesk App Store (Civil 3D, Inventor, Fusion, Navisworks, Maya). | [Apify Store](https://apify.com/structdata_lab/autodesk-app-store-scraper) / [RapidAPI](https://rapidapi.com/linceatl902hub/api/autodesk-app-store-bim-plugin-vendor-leads-api) / [REST API](https://structdata-aec-b2b-suite-914519617117.europe-west1.run.app) | PPE .003 / dataset-item (.00 / 1k) + RapidAPI (-/mo) |
| SketchUp Extension Warehouse Leads Scraper | Extract SketchUp plugin studios' verified emails, websites, installs, pricing, and version compatibility from Extension Warehouse. Clean B2B software vendor leads aligned for Clay, n8n, and AEC CRMs. | [Apify Store](https://apify.com/structdata_lab/sketchup-extension-warehouse-scraper) / [RapidAPI](https://rapidapi.com/linceatl902hub/api/sketchup-extension-warehouse-developer-leads-api) / [REST API](https://structdata-aec-b2b-suite-914519617117.europe-west1.run.app) | PPE .002 / dataset-item (.00 / 1k) + RapidAPI (-/mo) |
| StructData AEC & Green Building Cloud Run Sync Engine | Unified Cloud Run stateless REST synchronization service mirroring all four StructData Lab AEC and green-building extractors for RapidAPI Hub. | [REST API](https://structdata-aec-b2b-suite-914519617117.europe-west1.run.app) / [GitHub](https://github.com/linceatl902-hub/linceatl902-hub) | Powers 4 RapidAPI Subscriptions ( / - / - / -) |
<!-- STUDIO-CATALOG:END -->
