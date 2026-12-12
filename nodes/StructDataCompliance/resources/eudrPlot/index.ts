import type { INodeProperties } from 'n8n-workflow';

const EUDR_BASE_URL =
	'={{$credentials.authMode === "direct" ? ($credentials.eudrBaseUrl || "https://structdata-eudr-traces-auditor-914519617117.europe-west1.run.app") : "https://eudr-deforestation-v3-v4-traces-geometry-auditor.p.rapidapi.com"}}';
const EUDR_RAPIDAPI_HOST =
	'={{$credentials.authMode === "direct" ? undefined : "eudr-deforestation-v3-v4-traces-geometry-auditor.p.rapidapi.com"}}';

export const eudrPlotOperations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: {
		show: {
			resource: ['eudrPlot'],
		},
	},
	options: [
		{
			name: 'Audit Plots',
			value: 'auditPlots',
			description: 'Audit plots against JRC V3/V4 and Hansen canopy loss',
			action: 'Audit plots against forest baselines and canopy loss',
			routing: {
				request: {
					baseURL: EUDR_BASE_URL,
					headers: { 'X-RapidAPI-Host': EUDR_RAPIDAPI_HOST },
					method: 'POST',
					url: '/v1/eudr/audit',
				},
			},
		},
		{
			name: 'Compare Point Baselines',
			value: 'comparePointBaselines',
			description: 'Compare a WGS84 coordinate against JRC V3/V4 and Hansen loss',
			action: 'Compare a coordinate against forest baselines and canopy loss',
			routing: {
				request: {
					baseURL: EUDR_BASE_URL,
					headers: { 'X-RapidAPI-Host': EUDR_RAPIDAPI_HOST },
					method: 'POST',
					url: '/v1/eudr/raster/compare',
				},
			},
		},
		{
			name: 'Package DDS Submission',
			value: 'packageDds',
			description: 'Generate TRACES NT GeoJSON and SHA-256 Annex II DDS draft',
			action: 'Generate a TRACES NT submission and DDS draft',
			routing: {
				request: {
					baseURL: EUDR_BASE_URL,
					headers: { 'X-RapidAPI-Host': EUDR_RAPIDAPI_HOST },
					method: 'POST',
					url: '/v1/eudr/dds/package',
				},
			},
		},
		{
			name: 'Repair Geometry Offline',
			value: 'repairGeometry',
			description: 'Repair WGS84 plot geometry and verify the 4-hectare polygon rule',
			action: 'Repair WGS84 plot geometry and verify the four hectare polygon rule',
			routing: {
				request: {
					baseURL: EUDR_BASE_URL,
					headers: { 'X-RapidAPI-Host': EUDR_RAPIDAPI_HOST },
					method: 'POST',
					url: '/v1/eudr/geometry/repair',
				},
			},
		},
	],
	default: 'auditPlots',
};

export const eudrPlotFields: INodeProperties[] = [
	{
		displayName: 'Payload',
		name: 'payload',
		type: 'string',
		required: true,
		default: '{"type":"FeatureCollection","features":[]}',
		typeOptions: {
			rows: 4,
		},
		description: 'GeoJSON, KML, or CSV text containing the plots to audit',
		displayOptions: {
			show: {
				resource: ['eudrPlot'],
				operation: ['auditPlots', 'packageDds', 'repairGeometry'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'payload',
			},
		},
	},
	{
		displayName: 'Input Format',
		name: 'inputFormat',
		type: 'options',
		options: [
			{ name: 'Auto', value: 'auto' },
			{ name: 'CSV', value: 'csv' },
			{ name: 'GeoJSON', value: 'geojson' },
			{ name: 'KML', value: 'kml' },
		],
		default: 'auto',
		description: 'Format of the supplied plot text',
		displayOptions: {
			show: {
				resource: ['eudrPlot'],
				operation: ['auditPlots', 'packageDds', 'repairGeometry'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'input_format',
			},
		},
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['eudrPlot'],
				operation: ['auditPlots'],
			},
		},
		options: [
			{
				displayName: 'Include Rasters',
				name: 'includeRasters',
				type: 'boolean',
				default: true,
				description: 'Whether to include JRC baseline and Hansen canopy loss checks',
				routing: {
					send: {
						type: 'body',
						property: 'include_rasters',
					},
				},
			},
			{
				displayName: 'Max Plots',
				name: 'maxPlots',
				type: 'number',
				default: 1,
				typeOptions: {
					minValue: 1,
					maxValue: 2,
					numberPrecision: 0,
				},
				description: 'Maximum number of plots accepted in a single HTTP request (1 to 2)',
				routing: {
					send: {
						type: 'body',
						property: 'max_plots',
					},
				},
			},
			{
				displayName: 'Strict 422 on Any Violation',
				name: 'strict422OnAnyViolation',
				type: 'boolean',
				default: false,
				description: 'Whether to return HTTP status 422 if any compliance violation is found',
				routing: {
					send: {
						type: 'body',
						property: 'strict_422_on_any_violation',
					},
				},
			},
		],
	},
	{
		displayName: 'Latitude',
		name: 'lat',
		type: 'number',
		required: true,
		default: 5.7832,
		typeOptions: {
			minValue: -90,
			maxValue: 90,
			numberPrecision: 6,
		},
		description: 'WGS84 latitude in decimal degrees',
		displayOptions: {
			show: {
				resource: ['eudrPlot'],
				operation: ['comparePointBaselines'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'lat',
			},
		},
	},
	{
		displayName: 'Longitude',
		name: 'lon',
		type: 'number',
		required: true,
		default: -6.5945,
		typeOptions: {
			minValue: -180,
			maxValue: 180,
			numberPrecision: 6,
		},
		description: 'WGS84 longitude in decimal degrees',
		displayOptions: {
			show: {
				resource: ['eudrPlot'],
				operation: ['comparePointBaselines'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'lon',
			},
		},
	},
	{
		displayName: 'Plot ID',
		name: 'plotId',
		type: 'string',
		default: 'n8n-point-check',
		description: 'Identifier used to label the point comparison result',
		displayOptions: {
			show: {
				resource: ['eudrPlot'],
				operation: ['comparePointBaselines'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'plot_id',
			},
		},
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['eudrPlot'],
				operation: ['comparePointBaselines'],
			},
		},
		options: [
			{
				displayName: 'Country',
				name: 'country',
				type: 'string',
				default: '',
				description:
					'Country code used to check whether the coordinate lies within the declared country',
				routing: {
					send: {
						type: 'body',
						property: 'country',
						value: '={{$value || undefined}}',
					},
				},
			},
			{
				displayName: 'Declared Area (Ha)',
				name: 'declaredAreaHa',
				type: 'number',
				default: 1,
				typeOptions: {
					minValue: 0,
					numberPrecision: 6,
				},
				description: 'Declared plot area in hectares used to check the 4-hectare polygon rule',
				routing: {
					send: {
						type: 'body',
						property: 'declared_area_ha',
					},
				},
			},
		],
	},
];
