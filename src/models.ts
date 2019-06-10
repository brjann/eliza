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
	moduleName: string;
	worksheets: string[];
}

export interface ProgressData {
	modules: ModuleProgressData[];
}

export interface RawFormData {
	[key: string]: string;
}

export interface WorksheetData {
	[key: string]: RawFormData;
}

export interface WorksheetDetails {
	id: number;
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
	unlocked: boolean;
}
