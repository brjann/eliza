import eventBus from '../other/eventBus';

const template = `
    <span class="dataview">{{ assessmentValue }}</span>
`;

type Data = {
    refreshKey: number,
};

export default {
    props: {
        value: {
            type: [String, Array],
            default: '',
        },
        dataFromAssessment: String,
        dataKey: String,
        dataIndex: String,
    },
    template,
    data: (): Data => {
        return {
            refreshKey: 0,
        }
    },
    created() {
        const thatAny = this as any;

        eventBus.$on('assessmentFeedbackUpdated', thatAny.onAssessmentFeedbackUpdated);
    },
    mounted() {
    },
    destroyed() {
        const thatAny = this as any;

        eventBus.$off('assessmentFeedbackUpdated', thatAny.onAssessmentFeedbackUpdated);
    },
    methods: {
        onAssessmentFeedbackUpdated(): void {
            const that = this as unknown as Data;
            that.refreshKey += 1; // Trigger re-render
        },
    },
    computed: {
        assessmentValue(): string {
            const that = this as unknown as Data;
            const thatAny = this as any;

            that.refreshKey; // Access to trigger re-render

            return thatAny.$store.getters.getAssessmentValue(thatAny.dataFromAssessment, thatAny.dataKey, thatAny.dataIndex);
        },
    },
    components: {
    },
};
