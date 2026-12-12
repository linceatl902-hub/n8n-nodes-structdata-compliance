import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';

import { clpSdsFields, clpSdsOperations } from './resources/clpSds';
import { eudrPlotFields, eudrPlotOperations } from './resources/eudrPlot';

export class StructDataCompliance implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'StructData Compliance',
		name: 'structDataCompliance',
		icon: {
			light: 'file:structDataCompliance.svg',
			dark: 'file:structDataCompliance.dark.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Audit EU EUDR deforestation baselines, TRACES NT plot geometry, and CLP-2027 chemical SDS / ECHA UFI compliance',
		defaults: { name: 'StructData Compliance' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'structDataComplianceApi', required: true }],
		requestDefaults: {
			baseURL:
				'={{$parameter["resource"] === "clpSds" ? ($credentials.authMode === "direct" ? ($credentials.clpBaseUrl || "https://structdata-clp-sds-auditor-914519617117.europe-west1.run.app") : "https://eu-clp-2027-sds-pdf-echa-ufi-compliance-auditor.p.rapidapi.com") : ($credentials.authMode === "direct" ? ($credentials.eudrBaseUrl || "https://structdata-eudr-traces-auditor-914519617117.europe-west1.run.app") : "https://eudr-deforestation-v3-v4-traces-geometry-auditor.p.rapidapi.com")}}',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'CLP-2027 SDS & UFI', value: 'clpSds' },
					{ name: 'EUDR Plot & Baseline', value: 'eudrPlot' },
				],
				default: 'eudrPlot',
			},
			eudrPlotOperations,
			...eudrPlotFields,
			clpSdsOperations,
			...clpSdsFields,
		],
	};
}
