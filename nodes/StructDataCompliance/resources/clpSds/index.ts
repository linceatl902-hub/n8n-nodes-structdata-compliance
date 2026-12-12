import type { INodeProperties } from 'n8n-workflow';

const CLP_BASE_URL =
	'={{$credentials.authMode === "direct" ? ($credentials.clpBaseUrl || "https://structdata-clp-sds-auditor-914519617117.europe-west1.run.app") : "https://eu-clp-2027-sds-pdf-echa-ufi-compliance-auditor.p.rapidapi.com"}}';
const CLP_RAPIDAPI_HOST =
	'={{$credentials.authMode === "direct" ? undefined : "eu-clp-2027-sds-pdf-echa-ufi-compliance-auditor.p.rapidapi.com"}}';

export const clpSdsOperations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: {
		show: {
			resource: ['clpSds'],
		},
	},
	options: [
		{
			name: 'Audit SDS PDF',
			value: 'auditSdsPdf',
			description: 'Parse a 16-section SDS PDF and run UFI, BOM, and CLP-2027 gates',
			action: 'Audit a safety data sheet and check chemical compliance',
			routing: {
				request: {
					baseURL: CLP_BASE_URL,
					headers: { 'X-RapidAPI-Host': CLP_RAPIDAPI_HOST },
					method: 'POST',
					url: '/v1/clp-sds/audit',
				},
			},
		},
		{
			name: 'Validate ECHA UFI',
			value: 'validateUfi',
			description: 'Decode a 74-bit ECHA UFI checksum and verify VAT country consistency',
			action: 'Validate an ECHA UFI checksum and verify VAT country consistency',
			routing: {
				request: {
					baseURL: CLP_BASE_URL,
					headers: { 'X-RapidAPI-Host': CLP_RAPIDAPI_HOST },
					method: 'POST',
					url: '/v1/clp-sds/ufi/validate',
				},
			},
		},
		{
			name: 'Verify Mixture BOM',
			value: 'verifyBom',
			description: 'Verify Section 3 100% concentration closure and CLP 2023/707 EUH thresholds',
			action: 'Verify mixture concentration closure and EUH thresholds',
			routing: {
				request: {
					baseURL: CLP_BASE_URL,
					headers: { 'X-RapidAPI-Host': CLP_RAPIDAPI_HOST },
					method: 'POST',
					url: '/v1/clp-sds/bom/verify',
				},
			},
		},
	],
	default: 'auditSdsPdf',
};

export const clpSdsFields: INodeProperties[] = [
	{
		displayName: 'Input Source',
		name: 'inputSource',
		type: 'options',
		noDataExpression: true,
		options: [
			{ name: 'PDF Base64', value: 'pdfBase64' },
			{ name: 'PDF URL', value: 'pdfUrl' },
		],
		default: 'pdfUrl',
		displayOptions: {
			show: {
				resource: ['clpSds'],
				operation: ['auditSdsPdf'],
			},
		},
		description: 'Source of the supplier safety data sheet PDF',
	},
	{
		displayName: 'PDF URL',
		name: 'pdfUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://example.com/supplier-sds.pdf',
		displayOptions: {
			show: {
				resource: ['clpSds'],
				operation: ['auditSdsPdf'],
				inputSource: ['pdfUrl'],
			},
		},
		description: 'Public URL of the supplier safety data sheet PDF',
		routing: {
			send: { type: 'body', property: 'pdf_url' },
		},
	},
	{
		displayName: 'PDF Base64',
		name: 'pdfBase64',
		type: 'string',
		typeOptions: { rows: 4 },
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['clpSds'],
				operation: ['auditSdsPdf'],
				inputSource: ['pdfBase64'],
			},
		},
		description: 'Base64-encoded supplier safety data sheet PDF',
		routing: {
			send: { type: 'body', property: 'pdf_base64' },
		},
	},
	{
		displayName: 'Document ID',
		name: 'documentId',
		type: 'string',
		default: 'sds-001',
		displayOptions: {
			show: {
				resource: ['clpSds'],
				operation: ['auditSdsPdf'],
			},
		},
		description: 'Reference used to identify the audited document',
		routing: {
			send: { type: 'body', property: 'document_id' },
		},
	},
	{
		displayName: 'Additional Options',
		name: 'sdsAuditOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['clpSds'],
				operation: ['auditSdsPdf'],
			},
		},
		options: [
			{
				displayName: 'Expected Supplier Country',
				name: 'expectedSupplierCountry',
				type: 'string',
				default: '',
				description: 'Expected supplier VAT country code, such as FR',
				routing: {
					send: { type: 'body', property: 'expected_supplier_country' },
				},
			},
			{
				displayName: 'Expected VAT',
				name: 'expectedVat',
				type: 'string',
				default: '',
				description: 'VAT number expected to match the decoded UFI',
				routing: {
					send: { type: 'body', property: 'expected_vat' },
				},
			},
			{
				displayName: 'Include Full Sections',
				name: 'includeFullSections',
				type: 'boolean',
				default: false,
				description: 'Whether to return the full text of the extracted SDS sections',
				routing: {
					send: { type: 'body', property: 'include_full_sections' },
				},
			},
			{
				displayName: 'Strict 422 on Any Violation',
				name: 'strict422OnAnyViolation',
				type: 'boolean',
				default: false,
				description: 'Whether to return HTTP 422 when any compliance violation is found',
				routing: {
					send: { type: 'body', property: 'strict_422_on_any_violation' },
				},
			},
		],
	},
	{
		displayName: 'UFI',
		name: 'ufi',
		type: 'string',
		required: true,
		default: 'KMTT-DSP3-7FD7-6RWY',
		displayOptions: {
			show: {
				resource: ['clpSds'],
				operation: ['validateUfi'],
			},
		},
		description: 'ECHA unique formula identifier to validate',
		routing: {
			send: { type: 'body', property: 'ufi' },
		},
	},
	{
		displayName: 'Additional UFI Options',
		name: 'ufiOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['clpSds'],
				operation: ['validateUfi'],
			},
		},
		options: [
			{
				displayName: 'Expected Country',
				name: 'expectedCountry',
				type: 'string',
				default: '',
				description: 'VAT country code expected to match the decoded UFI',
				routing: {
					send: { type: 'body', property: 'expected_country' },
				},
			},
			{
				displayName: 'Expected VAT',
				name: 'expectedVat',
				type: 'string',
				default: '',
				description: 'VAT number expected to match the decoded UFI',
				routing: {
					send: { type: 'body', property: 'expected_vat' },
				},
			},
			{
				displayName: 'Strict Uppercase',
				name: 'strictUppercase',
				type: 'boolean',
				default: false,
				description: 'Whether to reject lowercase characters instead of normalizing them',
				routing: {
					send: { type: 'body', property: 'strict_uppercase' },
				},
			},
		],
	},
	{
		displayName: 'Components JSON',
		name: 'componentsJson',
		type: 'json',
		required: true,
		default:
			'[{"cas_no":"64-17-5","raw_concentration_text":"60 - < 75 %","h_codes":["H225"]},{"cas_no":"67-63-0","raw_concentration_text":"15 - < 25 %","h_codes":["H225","H319","H336"]}]',
		displayOptions: {
			show: {
				resource: ['clpSds'],
				operation: ['verifyBom'],
			},
		},
		description: 'JSON array of Section 3 mixture components and concentration ranges',
		routing: {
			send: { type: 'body', property: 'components', value: '={{JSON.parse($value)}}' },
		},
	},
	{
		displayName: 'Section 2 H Codes JSON',
		name: 'section2HCodesJson',
		type: 'json',
		default: '["H225","H319","H336"]',
		displayOptions: {
			show: {
				resource: ['clpSds'],
				operation: ['verifyBom'],
			},
		},
		description: 'JSON array of hazard statement codes declared in SDS Section 2',
		routing: {
			send: { type: 'body', property: 'section2_h_codes', value: '={{JSON.parse($value)}}' },
		},
	},
	{
		displayName: 'Section 2 EUH Codes JSON',
		name: 'section2EuhCodesJson',
		type: 'json',
		default: '[]',
		displayOptions: {
			show: {
				resource: ['clpSds'],
				operation: ['verifyBom'],
			},
		},
		description: 'JSON array of supplemental hazard statement codes declared in SDS Section 2',
		routing: {
			send: { type: 'body', property: 'section2_euh_codes', value: '={{JSON.parse($value)}}' },
		},
	},
];
