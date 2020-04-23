const template = `
    <div class="rate d-flex flex-column">
        <div class="d-flex justify-content-between">
            <button
                v-for="rateValue in values"
                @click="pick(rateValue)"
                class="rate-button"
                :class="{ selected: rateValue === value }"
            >
                {{ rateValue }}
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
            type: Number,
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
            type: Number,
            default: 1
        },
        max: {
            type: Number,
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

        that.values = [];
        for (let i = thatAny.min; i <= thatAny.max; ++i) {
            that.values.push(i);
        }
    },
    mounted() {
    },
    destroyed() {
    },
    methods: {
        pick(value: number) {
            const thatAny = this as any;

            thatAny.$emit('input', value);
        },
    },
    computed: {
    },
    components: {
    },
};
