<template>
  <div ref="container"></div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import showdown from 'showdown';
import WorksheetDetails from '@/models/Worksheet';
import worksheetsService from '@/services/worksheetsService';

@Component({})
export default class KeyExcercise extends Vue {
  @Prop()
  public worksheet!: WorksheetDetails;

  private converter: showdown.Converter = new showdown.Converter();
  private sections: any[] = [];

  public async mounted() {
    const element = this.$refs.container as HTMLElement;
    element.innerHTML = this.converter.makeHtml(this.worksheet.text);

    // Set up data for inputs
    const worksheetData = await worksheetsService.getContentData(
      this.worksheet.moduleId,
      this.worksheet.id);

    element.querySelectorAll('h1').forEach((header) => {
      // Setup header
      const transformedHeader = document.createElement('div');
      transformedHeader.classList.add('header');
      transformedHeader.id = `eliza_${header.id}`;
      transformedHeader.innerText = header.innerText;

      element.replaceChild(transformedHeader, header);

      // Setup card
      const section = transformedHeader.nextElementSibling;

      if (section === null || section.tagName.toLowerCase() !== 'section') {
        // How to handle this?
        return;
      }

      const card = document.createElement('div');
      card.classList.add('card');
      card.innerHTML = this.converter.makeHtml(section.innerHTML);

      const buttons = card.querySelectorAll('button');
      const inputs = card.querySelectorAll('input');
      const tips = card.querySelectorAll('div.tip');

      // Setup card inputs
      for (const input of inputs) {
        // TODO: check if input has data-namespace
        const ns = this.worksheet.namespace;

        if (ns in worksheetData && input.name in worksheetData[ns]) {
          input.value = worksheetData[ns][input.name];
        }
      }

      // Setup card buttons
      for (const btn of buttons) {
        btn.classList.add('btn', 'btn-block', 'btn-primary');

        const targetInputs = btn.attributes.getNamedItem('data-inputs');

        if (targetInputs) {
          const actualInputs = targetInputs.value.split(',');

          btn.addEventListener('click', async (event) => {
            event.preventDefault();

            // Save data for inputs
            const data: { [key: string]: { [key: string]: string; }; } = {};

            for (const input of actualInputs) {
              const inputElement = document.getElementsByName(input)[0] as HTMLInputElement;
              // Check if input has data-namespace, otherwise default to our current namespace
              const ns = this.worksheet.namespace;

              if (!(ns in data)) {
                data[ns] = {};
              }

              data[ns][input] = inputElement.value;
            }

            await this.saveWorksheetData(data);
          });
        }
      }

      // Setup tips
      for (const tip of tips) {
        const existingHeader = tip.querySelector('span');
        const content = tip.querySelector('div');

        if (existingHeader && content) {
          const hdr = document.createElement('span');
          hdr.classList.add('font-weight-bold');
          hdr.textContent = existingHeader.textContent;

          const tipHeader = document.createElement('div');
          tipHeader.appendChild(hdr);
          tipHeader.classList.add('d-flex', 'justify-content-between');

          tip.replaceChild(tipHeader, existingHeader);

          if (tip.attributes.getNamedItem('data-expandable')) {
            const btn = document.createElement('a');
            btn.classList.add('eliza-tip-btn');
            btn.innerHTML = '<i class="fas fa-chevron-down"></i>';
            btn.href = '#';

            btn.addEventListener('click', (ev) => {
              ev.preventDefault();
              content.classList.toggle('d-none');
            });

            tipHeader.appendChild(btn);

            content.classList.add('d-none');
          }
        }
      }

      if (buttons.length > 0) {
        // TODO: Last button activates next card and smoothly scrolls to it
        buttons[buttons.length - 1].addEventListener('click', (event) => {
          event.preventDefault();
          alert(buttons[buttons.length - 1].textContent);
        });
      }

      const container = document.createElement('div');
      container.classList.add('container');
      container.appendChild(card);

      element.replaceChild(container, section);
    });
  }

  private async saveWorksheetData(data: any): Promise<void> {
    if (this.worksheet) {
      await worksheetsService.saveContentData(
        this.worksheet.moduleId,
        this.worksheet.id,
        data);
    }
  }
}
</script>

<style>
input {
  width: 100%;
  padding: 4px;
}

.eliza-tip-btn,
.eliza-tip-btn:hover {
  color: rgb(50, 88, 102);
}
</style>
