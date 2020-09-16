const template = `
    <div class="multi-select">
        <div
            v-for="option in parsedOptions"
            class="option"
            :class="{ checked: isOptionSelected(option) }"
            @click="toggleOption(option)"
        >
            <img v-if="isOptionSelected(option)" class="icon" src="icons/checkWhite.svg"/>
            <img v-else class="icon" src="icons/problemsolving/checkInactive.svg"/>
            <span class="align-middle">{{ option }}</span>
        </div>
    </div>
`;

type Data = {
    parsedOptions: string[],
};

export default {
    props: {
        value: {
            type: String,
            default: '',
        },
        options: {
            type: String,
            default: ''
        }
    },
    template,
    data: (): Data => {
        return {
            parsedOptions: [],
        }
    },
    created() {
        const that = this as unknown as Data;
        const thatAny = this as any;

        try {
            that.parsedOptions = JSON.parse(thatAny.options)
        } catch (err) {
            console.log(`Failed to parse multi-select options: ${thatAny.options}`);
        }
    },
    mounted() {
    },
    destroyed() {
    },
    methods: {
        valueAsArray(): string[] {
            const thatAny = this as any;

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
                asArray.push(option);
            }

            thatAny.$emit('input', JSON.stringify(asArray));
        }
    },
    computed: {
    },
    components: {
    },
};
