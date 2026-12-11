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
				'Obtain an API key via the self-serve billing portal (Dodo Payments / Paddle checkout URL configured in your StructData Compliance documentation, e.g. https://checkout.structdata.example/compliance-api).',
			name: 'apiKeyPortalNotice',
			type: 'notice',
			typeOptions: { password: true },
			default: '',
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description:
				'API key sent in the X-API-Key header to the StructData Compliance Cloud Run gateway',
		},
		{
			displayName: 'API Base URL',
			name: 'baseUrl',
			type: 'string',
			required: true,
			default: 'https://structdata-clp-sds-auditor-914519617117.europe-west1.run.app',
			placeholder: 'https://structdata-clp-sds-auditor-914519617117.europe-west1.run.app',
			description:
				'Base URL of the deployed StructData Compliance Cloud Run REST service without a trailing slash',
		},
		{
			displayName: 'Self-Serve Billing Portal URL (Optional)',
			name: 'selfServePortalUrl',
			type: 'string',
			default: 'https://checkout.structdata.example/compliance-api',
			description:
				'Optional Dodo Payments or Paddle Merchant-of-Record portal URL stored for workspace team reference when rotating or topping up API keys',
		},
	];
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-API-Key': '={{$credentials.apiKey}}',
			},
		},
	};
	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/v1/clp-sds/ufi/validate',
			method: 'POST',
			body: { ufi: 'KMTT-DSP3-7FD7-6RWY' },
		},
	};
}
