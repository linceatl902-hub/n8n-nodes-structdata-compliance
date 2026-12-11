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

**Payload** is text, including for GeoJSON. Use a FeatureCollection containing your plots. The default empty FeatureCollection is a starting template. **Input Format** defaults to automatic detection. Plot audits default to raster checks enabled and a maximum of 1,000 plots. Add optional country fields only when you have a country value accepted by your gateway.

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

1. Obtain an API key from the self-serve Dodo Payments or Paddle checkout linked in your StructData Compliance service documentation. The reference slot is `https://checkout.structdata.example/compliance-api`.
2. Enter the key in **API Key**. The credential sends it in the `X-API-Key` header.
3. Set **API Base URL** to your deployed StructData Compliance Cloud Run gateway, without a trailing slash, for example `https://clp-sds-auditor-xxxxx-ew.a.run.app`.
4. Optionally set **Self-Serve Billing Portal URL (Optional)** to the actual checkout or billing portal URL used by your team for API key purchases, rotation, or top-ups.
5. Test the credential. It sends `KMTT-DSP3-7FD7-6RWY` to `/v1/clp-sds/ufi/validate`, exercising the gateway's API key middleware through an in-memory UFI check without external quota use.

The `.example` addresses and the Cloud Run hostname above are placeholders. Replace the base URL and checkout reference with your deployment's documented addresses. The billing portal field is stored for team reference and is not sent to the gateway or used for checkout by this node.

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
