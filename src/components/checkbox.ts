const template = `
    <div class="checkbox">
        <button
            class="no-button d-flex align-items-center"
            :class="{ background }"
            @click="toggle()"
        >
            <img v-if="isChecked()" class="icon checked" src="icons/checkChecked.svg" />
            <img v-else class="icon unchecked" src="icons/checkUnchecked.svg" />
            <div class="label ml-2">
                <slot></slot>
            </div>
        </button>
    </div>
`;

type Data = {
};

export default {
    props: {
        value: {
            type: [String, Boolean],
            default: false,
        },
        default: {
            type: [String, Boolean],
            default: undefined
        },
        background: {
            type: Boolean,
            default: false
        },
    },
    template,
    data: (): Data => {
        return {
        }
    },
    created() {
        const thatAny = this as any;

        if (thatAny.default !== undefined) {
            thatAny.pick(thatAny.default);
        }
    },
    mounted() {
    },
    destroyed() {
    },
    methods: {
        pick(value: boolean | string) {
            const thatAny = this as any;
            const typedValue = typeof thatAny.value === 'string' ? String(value) : value;

            thatAny.$emit('input', typedValue);
        },
        toggle() {
            const thatAny = this as any;
            const valueAsBool = typeof thatAny.value === 'string' ? thatAny.value === 'true' : thatAny.value;
            const newValueAsBool = !valueAsBool;
            const typedNewValue = typeof thatAny.value === 'string' ? String(newValueAsBool) : newValueAsBool;

            this.pick(typedNewValue);
        },
        isChecked(): boolean {
            const thatAny = this as any;
            const isChecked = typeof thatAny.value === 'string' ? String(thatAny.value) === 'true' : thatAny.value;

            return isChecked;
        }
    },
    computed: {
    },
    components: {
    },
};
