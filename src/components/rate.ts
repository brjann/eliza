const template = `
    <div class="rate d-flex flex-column">
        <div class="d-flex justify-content-between">
            <button
                v-for="rateValue in values"
                @click="pick(String(rateValue))"
                class="rate-button"
                :class="{ selected: String(rateValue) === value }"
            >
                {{ String(rateValue) }}
            </button>
        </div>

        <div class="rate-label d-flex justify-content-between mt-1">
            <span>{{ labelLow }}</span>
            <span>{{ labelHigh }}</span>
        </div>
    </div>
`;

type Data = {
    values: number[],
};

export default {
    props: {
        value: {
            type: String,
            default: undefined,
        },
        labelLow: {
            type: String,
            default: ''
        },
        labelHigh: {
            type: String,
            default: ''
        },
        min: {
            type: String,
            default: 1
        },
        max: {
            type: String,
            default: 5
        },
    },
    template,
    data: (): Data => {
        return {
            values: [],
        }
    },
    created() {
        const that = this as unknown as Data;
        const thatAny = this as any;

        const min = Number(thatAny.min);
        const max = Number(thatAny.max);

        if (isNaN(min) || isNaN(max)) {
            throw "min and max attributes must be specified in rate element (as numeric strings)";
        }

        that.values = [];
        for (let i = min; i <= max; ++i) {
            that.values.push(i);
        }
    },
    mounted() {
    },
    destroyed() {
    },
    methods: {
        pick(value: string) {
            const thatAny = this as any;

            thatAny.$emit('input', value);
        },
    },
    computed: {
    },
    components: {
    },
};
