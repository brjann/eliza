<template>
    <div>
        <div class="card" v-for="mod in getFormattedModules(modules)" :key="mod.id">
            <h2>{{ mod.name }}</h2>

            <ul class="icon-list">
                <li v-for="(worksheets, group) in getGroupedWorksheets(mod)" :key="group">
                    <router-link v-for="ws in worksheets" :key="ws.id" :to="`/worksheet/${mod.id}/${ws.id}`" :class="{ unlocked: ws.unlocked }">
                        <component :is="getIcon(ws)" v-if="getIcon(ws)" />
                        {{ ws.name }}
                    </router-link>
                </li>
            </ul>
        </div>
    </div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';

import PaperclipColor from '@/assets/icons/1color.svg';
import PaperclipGray from '@/assets/icons/1grey.svg';
import SunGray from '@/assets/icons/2grey.svg';
import SunColor from '@/assets/icons/2color.svg';
import PenColor from '@/assets/icons/3color.svg';
import PenGray from '@/assets/icons/3grey.svg';
import ScissorColor from '@/assets/icons/2_5color.svg';
import ScissorGray from '@/assets/icons/2_5grey.svg';
import TapeColor from '@/assets/icons/4color.svg';
import TapeGray from '@/assets/icons/4grey.svg';
import PartyColor from '@/assets/icons/5color.svg';
import PartyGray from '@/assets/icons/5grey.svg';
import GlobeColor from '@/assets/icons/6color.svg';
import GlobeGray from '@/assets/icons/6grey.svg';
import KeyboardColor from '@/assets/icons/7color.svg';
import KeyboardGray from '@/assets/icons/7grey.svg';
import KeyColor from '@/assets/icons/8color.svg';
import KeyGray from '@/assets/icons/8grey.svg';

import Module from '@/models/Module';
import WorksheetOverview from '@/models/WorksheetOverview';
import contentService from '@/services/contentService';

@Component({
    components: {
        PaperclipColor,
        PaperclipGray,
        SunColor,
        SunGray,
        PenColor,
        PenGray,
        ScissorColor,
        ScissorGray,
        TapeColor,
        TapeGray,
        PartyColor,
        PartyGray,
        GlobeColor,
        GlobeGray,
        KeyboardColor,
        KeyboardGray,
        KeyColor,
        KeyGray,
    },
})

export default class ModulesListView extends Vue {
    @Prop()
    private modules!: Module[];

    private progressData: any;

    async mounted(): Promise<void> {
        this.progressData = await contentService.getContent(['progress']);
    }

    public isWorksheetUnlocked(worksheet: WorksheetOverview, modIndex: number, wsIndex: number): boolean {
        // If this is the first worksheet in the first module, it should always be unlocked
        if (modIndex === 0 && wsIndex === 0) {
            console.log('Händer');
            return true;
        }

        // else if we have no progress data, this worksheet should always be locked
        else if (this.progressData === null) return false;

        return false;
    }

    public getModules()

    public getGroupedWorksheets(mod: Module): any {
        // Make sure all worksheets belongs to a group
        return mod.worksheets.reduce((acc: any, curr) => {
            let group = curr.tags.find(t => t.startsWith('group=')) || 'nogroup';

            if (!(group in acc)) {
                acc[group] = [];
            }

            acc[group].push(curr);

            return acc;
        }, {});
    }

    public getIcon(ws: WorksheetOverview): Vue.Component | null {
        // Get what icon is set in the tags section in the admin
        const icon = ws.tags.map(t => t.split('=')).find(t => t[0] === 'icon');

        if (!icon) return null;

        switch (icon[1]) {
            case 'paperclip': return ws.unlocked ? PaperclipColor : PaperclipGray;
            case 'sun': return ws.unlocked ? SunColor : SunGray;
            case 'pencil': return ws.unlocked ? PenColor : PenGray;
            case 'scissor': return ws.unlocked ? ScissorColor : ScissorGray;
            case 'tape': return ws.unlocked ? TapeColor : TapeGray;
            case 'scissor': return ws.unlocked ? ScissorColor : ScissorGray;
            case 'party': return ws.unlocked ? PartyColor : PartyGray;
            case 'globe': return ws.unlocked ? GlobeColor : GlobeGray;
            case 'keyboard': return ws.unlocked ? KeyboardColor : KeyboardGray;
            case 'key': return ws.unlocked ? KeyColor : KeyGray;
        }

        return {};
    }
}
</script>

<style lang="scss">
@import '@/assets/style.scss';

.icon-list {
  list-style: none;
  margin: 0 0 30px 0;
  padding: 0;
}

.icon-list li {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 30px;
  font-size: 14px;
  text-align: center;
}

.icon-list li a {
  display: flex;
  align-items: center;
  flex-direction: column;
  margin: 0 20px;
  color: #139CA6;
}

.icon-list li a.locked {
  color: #999;
}
</style>
