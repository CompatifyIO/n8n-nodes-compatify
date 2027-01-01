import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const MIN_CONFIDENCE = 0.7;

// Notes start with a label nobody needs here. The few that hold internal codes are left out.
function readNote(notes: unknown): string | null {
	const note = typeof notes === 'string' ? notes.replace(/^Compatify record:/, '').trim() : '';
	return note && !/\w_\w/.test(note) ? note : null;
}

function simplify(accessory: string, device: string, data: IDataObject): IDataObject {
	const confidence = typeof data.confidence === 'number' ? data.confidence : 0;
	const confirmed =
		typeof data.compatible === 'boolean' && confidence >= MIN_CONFIDENCE && !data.under_review;

	let answer = 'unknown';
	if (confirmed) answer = data.compatible ? 'yes' : 'no';

	return {
		answer,
		note: confirmed ? readNote(data.notes) : null,
		accessory,
		device,
		source: confirmed ? (data.source_name ?? null) : null,
		confidence,
		lastVerifiedAt: data.last_verified_at ?? null,
		checkedRecently: data.freshness_status === 'fresh',
		underReview: data.under_review === true,
	};
}

export class Compatify implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Compatify',
		name: 'compatify',
		icon: {
			light: 'file:../../icons/compatify.svg',
			dark: 'file:../../icons/compatify.dark.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["accessory"] + " + " + $parameter["device"]}}',
		description: 'Check whether an accessory works with a specific device',
		defaults: {
			name: 'Compatify',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'compatifyApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Check Compatibility',
						value: 'check',
						description: 'Check whether an accessory works with a specific device',
						action: 'Check compatibility',
					},
				],
				default: 'check',
			},
			{
				displayName: 'Accessory',
				name: 'accessory',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'e.g. HP 67XL ink',
				description: 'The exact name or model number of the accessory',
				displayOptions: { show: { operation: ['check'] } },
			},
			{
				displayName: 'Device',
				name: 'device',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'e.g. HP DeskJet 2755e',
				description: 'The exact name or model number of the device',
				displayOptions: { show: { operation: ['check'] } },
			},
			{
				displayName: 'Simplify',
				name: 'simplify',
				type: 'boolean',
				default: true,
				description:
					'Whether to return a simplified version of the response instead of the raw data',
				displayOptions: { show: { operation: ['check'] } },
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const accessory = (this.getNodeParameter('accessory', i) as string).trim();
				const device = (this.getNodeParameter('device', i) as string).trim();
				const returnSimplified = this.getNodeParameter('simplify', i) as boolean;

				if (!accessory || !device) {
					throw new NodeOperationError(
						this.getNode(),
						`'${accessory ? 'Device' : 'Accessory'}' is empty [Item ${i}]`,
						{ itemIndex: i, description: 'Enter an exact product name or model number.' },
					);
				}

				const response = (await this.helpers.httpRequestWithAuthentication.call(
					this,
					'compatifyApi',
					{
						method: 'POST',
						url: 'https://api.compatify.io/v1/query',
						body: { query: `Does ${accessory} work with ${device}?` },
						json: true,
						timeout: 30000,
						returnFullResponse: true,
						ignoreHttpStatusErrors: { ignore: true, except: [400, 401, 402, 403, 429, 500, 502, 503, 504] },
					},
				)) as { statusCode: number; body: IDataObject };

				// 404 means the product isn't covered, so the answer is unknown.
				if (response.statusCode !== 200 && response.statusCode !== 404) {
					throw new NodeApiError(this.getNode(), response.body as JsonObject, {
						itemIndex: i,
						httpCode: String(response.statusCode),
					});
				}

				returnData.push({
					json: returnSimplified ? simplify(accessory, device, response.body) : response.body,
					pairedItem: { item: i },
				});
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error, { itemIndex: i });
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
