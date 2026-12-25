import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class CompatifyApi implements ICredentialType {
	name = 'compatifyApi';

	displayName = 'Compatify API';

	icon: Icon = {
		light: 'file:../icons/compatify.svg',
		dark: 'file:../icons/compatify.dark.svg',
	};

	documentationUrl =
		'https://github.com/CompatifyIO/n8n-nodes-compatify?tab=readme-ov-file#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description: 'Get a key at https://compatify.io/signup',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.compatify.io',
			url: '/v1/devices',
			qs: { q: 'iPhone', limit: 1 },
		},
	};
}
