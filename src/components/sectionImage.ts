const template = `
    <div class="section-image" :class="bgClasses()">
        <div class="img-wrapper" :class="{ 'no-text': !this.$slots.default }">
            <img :src="src" :width="width" :class="{ 'has-width': width !== 'auto' }"/>
        </div>
        <div v-if="!!this.$slots.default" class="img-text">
            <slot></slot>
        </div>
    </div>
`;

type Data = {
};

export default {
    props: {
        src: {
            type: String,
            default: '',
        },
        background: {
            type: String,
            default: 'blue'
        },
        width: {
            type: String,
            default: 'auto'
        },
        transparent: {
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
    },
    mounted() {
    },
    destroyed() {
    },
    methods: {
        bgClasses(): string[] {
            const thatAny = this as any;
            const classList = [];
            if (thatAny.background === 'yellow') {
                classList.push('bg-yellow');
            }
            else if (thatAny.background === 'blue') {
                classList.push('bg-blue');
            }

            if (thatAny.transparent) {
                classList.push('transparent');
            }

            return classList;
        }
    },
    computed: {
    },
    components: {
    },
};
