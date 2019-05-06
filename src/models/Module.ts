import WorksheetOverview from '@/models/WorksheetOverview';

export default interface Module {
    id: number;
    name: string;
    worksheets: WorksheetOverview[];
}
