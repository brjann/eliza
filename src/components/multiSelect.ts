import inputValidator from "../other/inputValidator";
import { mapFields } from 'vuex-map-fields';

const template = `
    <div class="multi-select">
        <div
            v-for="option in allOptions"
            class="option"
            :class="{ checked: isOptionSelected(option), 'non-selectable': !isOptionSelected(option) && !canSelectMore }"
            @click="toggleOption(option)"
        >
            <img v-if="isOptionSelected(option)" class="icon" src="icons/checkWhite.svg"/>
            <img v-else class="icon" src="icons/problemsolving/checkInactive.svg"/>
            <span class="align-middle">{{ option }}</span>
        </div>
        <div class="validation-error text-danger small" v-if="isInvalid">
            {{ displayLabelLessThanMin }}
        </div>
    </div>
`;

type Data = {
    parsedOptions: string[],
    refreshKey: number,
    isInvalid: boolean,
};

export default {
    props: {
        name: {
            type: String,
            default: '',
        },
        value: {
            type: [String, Array],
            default: '',
        },
        options: {
            type: [String, Array],
            default: ''
        },
        optionsFromAssessment: {
            type: String,
            default: '',
        },
        assessmentDataKey: {
            type: String,
            default: 'text',
        },
        assessmentDataIndexRange: {
            type: String,
            default: '',
        },
        max: {
            type: String,
            default: '0',
        },
        min: {
            type: String,
            default: '0',
        },
        labelLessThanMin: {
            type: String,
            default: 'Välj åtminstone {} alternativ',
        },
    },
    template,
    data: (): Data => {
        return {
            parsedOptions: [],
            refreshKey: 0,
            isInvalid: false,
        }
    },
    created() {
        const that = this as unknown as Data;
        const thatAny = this as any;

        if (Array.isArray(thatAny.options)) {
            that.parsedOptions = thatAny.options;
        } else {
            try {
                that.parsedOptions = JSON.parse(thatAny.options)
            } catch (err) {
                console.log(`Failed to parse multi-select options: ${thatAny.options}`);
            }
        }

        if (thatAny.min != '0' || thatAny.max != '0') {
            inputValidator.register(thatAny.currentNamespace, thatAny.name, (formDataValue: string) => {
                try {
                    const parsed = JSON.parse(formDataValue);
                    if (!Array.isArray(parsed)) {
                        console.log(`Multi-select value is not an array: ${formDataValue}`);
                        that.isInvalid = true;
                        return false;
                    }

                    if (thatAny.max !== '0' && parsed.length > Number(thatAny.max)) {
                        console.log(`Multi-select value exceeds max length: ${formDataValue}`);
                        that.isInvalid = true;
                        return false;
                    }

                    if (thatAny.min !== '0' && parsed.length < Number(thatAny.min)) {
                        console.log(`Multi-select value is below min length: ${formDataValue}`);
                        that.isInvalid = true;
                        return false;
                    }
                } catch (err) {
                    console.log(`Failed to parse multi-select value: ${formDataValue}, error: ${err}`);
                    that.isInvalid = true;
                    return false;
                }

                that.isInvalid = false;
                return true;
            });
        }
    },
    mounted() {
    },
    destroyed() {
        const thatAny = this as any;

        if (thatAny.min != '0' || thatAny.max != '0') {
            inputValidator.deregister(thatAny.currentNamespace, thatAny.name);
        }
    },
    methods: {
        valueAsArray(): string[] {
            const thatAny = this as any;

            // Return directly if already array
            if (Array.isArray(thatAny.value)) return thatAny.value;

            // ..otherwise parse it
            let asArray = [];
            try {
                asArray = JSON.parse(thatAny.value)
            } catch (err) {
                // Do nothing, empty array is returned
            }

            return asArray;
        },
        isOptionSelected(option: string): boolean {
            const asArray = this.valueAsArray();
            const isOptionSelected = asArray.includes(option);

            return isOptionSelected;
        },
        toggleOption(option: string) {
            const thatAny = this as any;
            const asArray = this.valueAsArray();

            const existingIndex = asArray.indexOf(option);
            if (existingIndex !== -1) {
                asArray.splice(existingIndex, 1);
            } else {
                if (!thatAny.canSelectMore) {
                    return;
                }

                asArray.push(option);
            }

            // Convert to string if needed
            const typedValue = Array.isArray(thatAny.value) ? asArray : JSON.stringify(asArray);
            thatAny.$emit('input', typedValue);
        },
        onAssessmentFeedbackUpdated(): void {
            const that = this as unknown as Data;
            that.refreshKey += 1; // Trigger re-render
        },
        getOptionsFromAssessment(): string[] {
            const thatAny = this as any;

            if (!thatAny.optionsFromAssessment) return [];

            const [indexLow, indexHigh] = thatAny.assessmentDataIndexRange.split(',');

            return thatAny.$store.getters.getAssessmentValues(thatAny.optionsFromAssessment, thatAny.assessmentDataKey, indexLow, indexHigh);
        }
    },
    computed: {
        ...mapFields([
            'currentNamespace',
        ]),
        allOptions(): string[] {
            const that = this as unknown as Data;
            const thatAny = this as any;

            that.refreshKey; // Access to trigger re-render

            const optionsFromAssessment = thatAny.getOptionsFromAssessment();

            const allOptions = [
                ...that.parsedOptions,
                ...optionsFromAssessment,
            ];

            return allOptions;
        },
        canSelectMore(): boolean {
            const thatAny = this as any;
            const asArray = thatAny.valueAsArray();

            return (Number(thatAny.max) === 0 || asArray.length < Number(thatAny.max));
        },
        displayLabelLessThanMin(): string {
            const thatAny = this as any;

            const label = thatAny.labelLessThanMin.replace('{}', thatAny.min);
            return label;
        },
    },
    components: {
    },
};
