export default interface WorksheetOverview {
	id: number;
	name: string;
	namespace: string;
	accessed?: boolean;
	tags: string[];
	unlocked: boolean;
}
