import eventBus from '../other/eventBus';
import { defaultInstanceId } from '../other/utils';
import contentService from '../services/contentService';

const template = `
    <span v-if="values.length === 1" class="dataview">{{ values }}</span>
    <ul v-else class="dataview">
        <li v-for="value of values" class="dataview-item">{{ value }}</li>
    </ul>
`;

type Data = {
    values: string[],
};

export default {
    props: {
        dataFromAssessment: String,
        dataFromNamespace: String,
        dataKey: String,
        dataIndex: String,
        instanceId: {
            type: String,
            default: defaultInstanceId,
        },
    },
    template,
    data: (): Data => {
        return {
            values: [],
        }
    },
    created() {
        const thatAny = this as any;

        eventBus.$on('assessmentFeedbackUpdated', thatAny.onAssessmentFeedbackUpdated);
        eventBus.$on('contentUpdated', thatAny.onContentUpdated);
    },
    mounted() {
        const thatAny = this as any;
        if (thatAny.dataFromAssessment) {
            thatAny.onAssessmentFeedbackUpdated();
        } else if (thatAny.dataFromNamespace) {
            thatAny.onContentUpdated();
        }
    },
    destroyed() {
        const thatAny = this as any;

        eventBus.$off('assessmentFeedbackUpdated', thatAny.onAssessmentFeedbackUpdated);
        eventBus.$off('contentUpdated', thatAny.onContentUpdated);
    },
    methods: {
        onAssessmentFeedbackUpdated(): void {
            const that = this as unknown as Data;
            const thatAny = this as any;

            if (!thatAny.dataFromAssessment) {
                return;
            }

            that.values = [thatAny.$store.getters.getAssessmentValue(thatAny.dataFromAssessment, thatAny.dataKey, thatAny.dataIndex)];
        },
        async onContentUpdated(): Promise<void> {
            const thatAny = this as any;

            if (!thatAny.dataFromNamespace || !thatAny.dataKey) {
                return;
            }

            const formValues = (await contentService.getFormFields(thatAny.dataFromNamespace, thatAny.dataKey, thatAny.instanceId))
            const values: string[] = [];

            for (const formValue of formValues) {
                try {
                    const parsed = JSON.parse(formValue);
                    if (Array.isArray(parsed)) {
                        values.push(...parsed);
                        continue;
                    }

                    values.push(parsed ?? formValue);
                }
                catch (err) {
                    values.push(formValue);
                }
            }

            thatAny.values = values;
        },
    },
    computed: {
    },
    components: {
    },
};
