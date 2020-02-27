//@ts-ignore
import offline from 'v-offline';

const template = /*html*/`
    <div>
        <offline @detected-condition="handleConnectivityChange">
        </offline>

        <div v-if="!isOnline()" class="overlay bg-c-white opacity-75" style="z-index: 25;">
            <p class="text-center">Saknar internetanslutning, dina osparade ändringar kan gå förlorade.</p>
        </div>
    </div>`;

export default {
    template,
    components: {
        offline,
    },
    data: () => {
        return {
            online: true,
        }
    },
    methods: {
        isOnline(): boolean {
            //@ts-ignore
            return this.online;
        },
        handleConnectivityChange(status: boolean) {
            //@ts-ignore
            this.online = status;
        },
    },
};
