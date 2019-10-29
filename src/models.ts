export interface APIContent {
	[key: string]: APIContentValues;
}

export interface APIContentValues {
	[key: string]: string;
}

export interface APIPUTContent {
	'data': APIContent;
}

export interface Module {
	id: number;
	name: string;
	worksheets: WorksheetOverview[];
}

export interface ModuleProgressData {
	[key: string]: string[]; /* Key is module id, value is array of worksheet names */
}

export interface ProgressData {
	modules: ModuleProgressData;
}

export interface RawFormData {
	[key: string]: string;
}

export interface WorksheetData {
	[key: string]: RawFormData;
}

export interface WorksheetDetails {
	id: number;
	name: string;
	moduleId: number;
	namespace: string;
	tags: string[];
	text: string;
}

export interface WorksheetOverview {
	id: number;
	name: string;
	namespace: string;
	accessed?: boolean;
	tags: string[];
	completed: boolean;
	unlocked: boolean;
	parentModule: Module;
}
