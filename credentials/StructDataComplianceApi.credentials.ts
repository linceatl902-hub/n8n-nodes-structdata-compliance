import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

export class StructDataComplianceApi implements ICredentialType {
	name = 'structDataComplianceApi';
	displayName = 'StructData Compliance API';
	icon: Icon = {
		light: 'file:structDataCompliance.svg',
		dark: 'file:structDataCompliance.dark.svg',
	};
	documentationUrl =
		'https://github.com/linceatl902-hub/n8n-nodes-structdata-compliance?tab=readme-ov-file#credentials';
	properties: INodeProperties[] = [
		{
			displayName:
				'Subscribe and obtain your RapidAPI Key at https://rapidapi.com/linceatl902hub/api/eu-clp-2027-sds-pdf-echa-ufi-compliance-auditor (CLP-2027 SDS & UFI) and https://rapidapi.com/linceatl902hub/api/eudr-deforestation-v3-v4-traces-geometry-auditor (EUDR Plot & Baseline).',
			name: 'apiKeyPortalNotice',
			type: 'notice',
			typeOptions: { password: true },
			default: '',
		},
		{
			displayName: 'Authentication Mode',
			name: 'authMode',
			type: 'options',
			options: [
				{
					name: 'Direct Cloud Run Key (X-API-Key)',
					value: 'direct',
				},
				{
					name: 'RapidAPI Key (Self-Serve Subscription)',
					value: 'rapidapi',
				},
			],
			default: 'rapidapi',
			description:
				'Use RapidAPI Key for self-serve RapidAPI Hub subscriptions, or Direct Cloud Run Key for private enterprise gateways',
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description:
				'RapidAPI Key (sent in X-RapidAPI-Key) or Direct Cloud Run key (sent in X-API-Key)',
		},
		{
			displayName: 'CLP-2027 SDS Service Base URL',
			name: 'clpBaseUrl',
			type: 'string',
			default: 'https://structdata-clp-sds-auditor-914519617117.europe-west1.run.app',
			placeholder: 'https://structdata-clp-sds-auditor-914519617117.europe-west1.run.app',
			displayOptions: {
				show: {
					authMode: ['direct'],
				},
			},
			description:
				'Base URL of the deployed CLP-2027 SDS & ECHA UFI Cloud Run service without a trailing slash',
		},
		{
			displayName: 'EUDR Plot Service Base URL',
			name: 'eudrBaseUrl',
			type: 'string',
			default: 'https://structdata-eudr-traces-auditor-914519617117.europe-west1.run.app',
			placeholder: 'https://structdata-eudr-traces-auditor-914519617117.europe-west1.run.app',
			displayOptions: {
				show: {
					authMode: ['direct'],
				},
			},
			description:
				'Base URL of the deployed EUDR Deforestation & TRACES Cloud Run service without a trailing slash',
		},
	];
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-RapidAPI-Key':
					'={{$credentials.authMode === "direct" ? undefined : $credentials.apiKey}}',
				'X-API-Key':
					'={{$credentials.authMode === "direct" ? $credentials.apiKey : undefined}}',
			},
		},
	};
	test: ICredentialTestRequest = {
		request: {
			baseURL:
				'={{$credentials.authMode === "direct" ? ($credentials.clpBaseUrl || "https://structdata-clp-sds-auditor-914519617117.europe-west1.run.app") : "https://eu-clp-2027-sds-pdf-echa-ufi-compliance-auditor.p.rapidapi.com"}}',
			url: '/v1/clp-sds/ufi/validate',
			method: 'POST',
			headers: {
				'X-RapidAPI-Host':
					'={{$credentials.authMode === "direct" ? undefined : "eu-clp-2027-sds-pdf-echa-ufi-compliance-auditor.p.rapidapi.com"}}',
			},
			body: { ufi: 'KMTT-DSP3-7FD7-6RWY' },
		},
	};
}
