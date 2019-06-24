# Generellt

Varje "treatment_content" blir en ikon i listan i huvudspåret. Varje modul blir ett eget "kort" (alltså en sektion med vit baksida). "Inför behandlingen" är t ex Välkommen-modulen.

## Tags

### group

Används endast för att gruppera saker, grupper med samma namn hamnar på samma **rad**. Används t ex så här:

    group=1

### icon

Används för att bestämma vilken ikon som övningen skall ha i listan. Lista på ikonvalen finns [här](../src/components/ModulesListView.vue#L141)

Används på samma sätt som group typ, exempel:

    icon=pencil

### type

Det finns i dagsläget endast två typer:

#### carousel

Används för "vanliga" övningar, flera kort som det går att klicka sig fram och tillbaka mellan.

#### key-exercise

Används för nyckelövningar, då använder den olika komponenter i innehållet för hur innehållet ska rendreras. Huvudskillnaden är att nyckelövningar scrollas nedåt och karusellen åt sidan.

## Content

Content i treatment containers skrivs om till HTML i Eliza och fungerar lite annorlunda beroende på vilken "type" som specificerats ovan.

### Generellt - alla typer

För att sätta den h1:an på sidan, skriv din titel med # framför högst uppe i content.

All annan content skall vara inom <section>:s

    # Sidtitel

    <section>
    	**Fetare text i början på kortet, med _färgad text_ i**

    	Bildar ett "kort", en sektion med vit bakgrund. Detta kort tar upp hela sidans höjd.
    </section>

Alla andra HTML-element med speciella funktioner måste ligga inuti en section. (Undantag är popups, se dokumentation här under)

Content inuti <section>:s konverteras från [markdown (showdown style)](https://github.com/showdownjs/showdown/wiki/Showdown%27s-Markdown-syntax) till HTML, med vissa inbyggda specialare, se nedan:

**OBS! Se till att din kod i din <section> är konsekvent indenterad, annars kommer inte markdown-till-HTML-konverteringen fungera som tänkt**

#### Knappar

Knappar skapas med taggen <button> och kan ha olika "actions": save, next, previous, complete, popup

**save** Sparar innehållet i samtliga inputs eller textareas  
**next** Flyttar användaren till nästa <section>  
**previous** Flyttar användaren till föregående <section>  
**complete** Markerar worksheetet som "complete", vilket låser upp nästa worksheet i listan, samt redirectar användaren till huvudspåret  
**popup** Visar en popup (se popup-sektionen för mer detaljer)
**hidepopups** Döljer alla popupups
**showfinal** Visar worksheetets final-popup  

Flera actions kan kombineras. Exempel:

    <button data-action="save">Spara</button>
    <button data-action="save,next">Färdig, visa nästa</button>

#### Användar-genererad data, inputs

Det finns några olika inputs, dessa är:

    <input type="text" name="ettNamn">
    <textarea rows="3" name="ettAnnatNamn">Kan ha fler eller färre rows också</textarea>
    <select name="ettTredjeNamn">
      <option value="something">Något</option>
      <option value="else">Något annat</option>
    </select>
    <input type="range" name="ettFjaerdeNamn" min="0" max="10">

#### Högerställd toppbild i en sektion

En högerställd toppbild fungerar endast ihop med en klump av text. Det är viktigt att bilden alltid deklareras först:

    ![Beskrivning av bilden, hamar i alt-attributet](bildlänk) Lite text som ska ligga till vänster om bilden

#### Bild högst upp

För att visa en bild högst upp i en modul, se bara till att bilden bor högst upp, själv, i en sektion:

    <section>
    	![Beskrivning av bilden, hamar i alt-attributet](bildlänk)

    	Text eller annat längre ned i sektionen
    </section>

#### Extra vertikalt utrymme

För att lägga till extra vertikalt utrymme, lägg till en "&nbsp;" mellan de två prylarna du vill ha utrymmet mellan. T ex så här:

    <section>
    	Lite text

    	&nbsp;

    	Text som nu är rätt långt ifårn "Lite text" ovanför
    </section>

#### Ladda upp bilder

Det går att ladda upp bilder i adminet där treatment containers (alltså content i det här dokumentet) editeras. URL:en till bilderna kan listas ut genom att titta på URL:en till bildlänken i uppladdningsgränssnittet.

#### Tips-rutor

Här under är ett litet tips, som alltid är utfällt:

    <section>
    	<div class="tip">
    		<span>En liten rubrik</span>
    		<div>Innehållet i tipset</div>
    	</div>
    </section>

Går också att göra enklast möjliga:

    <section>
    	<div class="tip">Tips!</div>
    </section>

Ytterliggare ett tips, men innehållet i tipset går att fälla ut och in

    <section>
    	<div class="tip" data-expandable>
    		<span>En liten rubrik</span>
    		<div>Innehållet i tipset</div>
    	</div>
    </section>

#### Pratbubblor

Visa pratbubbla:

    <section>
    	<div class="bubble">
    		**Fet text**

    		Annat innehåll
    	</div>
    </section>

#### Visa innehåll från en input

För att vissa innehållet i t ex ett input-fält eller textarea på en annan plats, gör så här:

    <div class="input-data" data-formname="namnetPåInputen"></div>

Hela div:en i sin helhet kommer bli ersatt av värdet på namnetPåInputen, i kursiv stil.

#### Popup

Popups är dolda tills de aktiveras med en knapp. De beskrivs i content som så här:

    <section>...</section>
    <div class="popup" id="uniktPopupId1">Innehåll i popupen</div>
    <section>...</section>

För att göra en knapp som visar just den här popupen:

    <button data-action="popup" data-popupid="uniktPopupId1">Visa popup</button>

**OBS!** Inuti en popup fungerar endast button actions: hidepopups och save

### carousel

#### Slutruta

I slutet av en övning i en carousel-typ går det att visa en sådan. Den skapas sist genom att göra en speciell "final"-section:

    # Övningens H1:a

    <section>
    	En sektion med saker att göra
    </section>

    <section id="final">
    	**Det är rätt!**

    	Du kan leva ditt liv som du vill etc.

    	Nu är du redo att jobba vidare med nästa steg - som heter **Beteendemål**.

    	<button data-action="complete">Stäng</button>
    </section>


### key-exercise

Vanlig markdown funkar direkt ut ur boxen, utanför sektionerna. Förutom markdown finns speciellt stöd för dessa HTML-element:

```HTML
# Första rubriken

<section>
	Här är en beskrivande text om just den här sektionen.

	Här är två olika textinputs som kan spara och hämta data.

	<input type="text" name="bosse">
	<textarea rows="3" name="lasse"></textarea>

	Här nedan visas en knapp som sparar innehållet i de två inputsen ovan

	<button data-inputs="bosse,lasse">Spara</button>
</section>

# Ytterliggare en rubrik

<section>
	vanlig text
</section>
```