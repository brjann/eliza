<template>
  <div>
    <div id="header">
      Huvudspår
    </div>
    <div class="container">
      <modules-list-view :modules="modules"></modules-list-view>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';

import ModulesListView from '@/components/ModulesListView.vue';
import modulesService from '@/services/modulesService';
import Module from '@/models/Module';

@Component({
  components: {
    ModulesListView,
  },
})
export default class Home extends Vue {
  private modules: Module[] = [];

  public async mounted() {
    this.modules = await modulesService.getAll();
  }
}
</script>

