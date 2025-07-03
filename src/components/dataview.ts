import eventBus from '../other/eventBus';
import { defaultInstanceId } from '../other/utils';
import { mapFields } from 'vuex-map-fields';
import formDataStore from '../store/formDataStore';

const template = `
    <div class="dataview">
        <div v-if="$slots.default">
            <slot></slot>
        </div>
        <span v-else-if="values.length === 1" class="dataview">{{ label }}{{ values[0] }}</span>
        <div v-else>
            <span class="dataview-label">{{ label }}</span>
            <ul>
                <li v-for="value of values" class="dataview-item">{{ value }}</li>
            </ul>
        </div>
    </div>
`;

type Data = {
    values: string[],
    contentRefreshKey: number,
};

export default {
    props: {
        dataFromAssessment: String,
        dataFromNamespace: String,
        name: String,
        id: String,
        dataKey: String,
        dataIndex: String,
        instanceId: {
            type: String,
            default: defaultInstanceId,
        },
        label: String,
    },
    template,
    data: (): Data => {
        return {
            values: [],
            contentRefreshKey: 0,
        }
    },
    created() {
        const thatAny = this as any;

        if (thatAny.dataFromAssessment) {
            eventBus.$on('assessmentFeedbackUpdated', thatAny.onAssessmentFeedbackUpdated);
        } else if (thatAny.name) {
            eventBus.$on('formDataUpdated', thatAny.onFormDataUpdated);
        }
    },
    mounted() {
        const thatAny = this as any;
        if (thatAny.dataFromAssessment) {
            thatAny.onAssessmentFeedbackUpdated();
        } else if (thatAny.name) {
            thatAny.onFormDataUpdated();
        }
    },
    destroyed() {
        const thatAny = this as any;

        if (thatAny.dataFromAssessment) {
            eventBus.$off('assessmentFeedbackUpdated', thatAny.onAssessmentFeedbackUpdated);
        } else if (thatAny.name) {
            eventBus.$off('formDataUpdated', thatAny.onFormDataUpdated);
        }
    },
    methods: {
        emitDataviewValue(value: any): void {
            const thatAny = this as any;

            eventBus.$emit('dataviewUpdated', thatAny.id, value);
        },
        formDataValues(): string[] {
            const thatAny = this as any;
            const formValue = formDataStore.getValueFromNamespace(thatAny.namespace, thatAny.name);

            const values: string[] = [];

            try {
                const parsed = JSON.parse(formValue);
                if (Array.isArray(parsed)) {
                    values.push(...parsed);
                } else {
                    values.push(parsed ?? formValue);
                }
            }
            catch (err) {
                values.push(formValue);
            }


            return values;
        },
        onAssessmentFeedbackUpdated(): void {
            const that = this as unknown as Data;
            const thatAny = this as any;

            if (!thatAny.dataFromAssessment) {
                return;
            }

            that.values = [thatAny.$store.getters.getAssessmentValue(thatAny.dataFromAssessment, thatAny.dataKey, thatAny.dataIndex)];
            thatAny.emitDataviewValue(that.values);
        },
        async onFormDataUpdated(event: { namespace: string, name: string }): Promise<void> {
            const thatAny = this as any;
            const { name } = event ?? {};

            if (!thatAny.namespace || !thatAny.name || (!!name && name !== thatAny.name)) {
                return;
            }

            let values = thatAny.formDataValues();

            // Filter out single value if dataIndex is set
            if (thatAny.dataIndex) {
                let index = Number(thatAny.dataIndex);
                index = isNaN(index) ? 0 : index;
                index = Math.max(0, index);

                if (index >= values.length) {
                    values = [];
                } else {
                    values = [values[index]];
                }
            }

            thatAny.values = values;
            thatAny.emitDataviewValue(values);
        },
    },
    computed: {
        ...mapFields([
            'currentNamespace',
        ]),
        namespace(): string {
            const thatAny = this as any;
            return thatAny.dataFromNamespace || thatAny.currentNamespace;
        },
    },
    components: {
    },
};
