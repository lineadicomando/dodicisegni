<script lang="ts">
  import type { Profections, ValensTransitPlace } from '@dodicisegni/core';
  import { formatLocalInstant, formatSignDegree } from '#lib/format.js';
  import { BODY_LABEL, SIGN_GLYPH, SIGN_LABEL, signOfLongitude } from '@dodicisegni/ruota';
  import TabellaLarga from './TabellaLarga.svelte';

  /**
   * Le profezioni di un istante: Lilly e Valente in due tabelle, mai fuse,
   * ciascuna con la sua fonte. Prende le profezioni, non il tema.
   */
  interface Props {
    profections: Profections;
  }

  let { profections }: Props = $props();
  const lilly = $derived(profections.lilly);
  const valens = $derived(profections.valens);

  const RELAZIONI = ['stesso segno', 'quadrato', 'opposizione'] as const;
  const nomi = (places: readonly ValensTransitPlace[], relation: ValensTransitPlace['relation']): string =>
    places
      .filter((place) => place.relation === relation)
      .map((place) => valens.points.find((point) => point.id === place.id)?.name ?? place.id)
      .join(', ') || '—';
</script>

<section>
  <h3 class="titolo-sezione" id="titolo-profezioni-lilly">Profezioni di Lilly</h3>
  <p>
    {profections.yearsCompleted} anni compiuti: l'anno va dal {formatLocalInstant(profections.year.start)}
    al {formatLocalInstant(profections.year.end)}, da un ritorno del Sole all'altro. Mese profezionale
    {lilly.month.index} di 13, dal {formatLocalInstant(lilly.month.start)} al {formatLocalInstant(lilly.month.end)}.
  </p>
  {#if lilly.lordOfYear}
    <p>
      Signore dell'anno: <strong>{lilly.lordOfYear.lords.map((id) => BODY_LABEL[id]).join(' e ')}</strong>
      <span class="tenue">(l'Ascendente profetto a {formatSignDegree(lilly.lordOfYear.ascendantDegree)} del segno; p. 720)</span>.
    </p>
    <p>
      L'anno diviso fra due signori:
      {#each lilly.lordOfYear.division.periods as period, i (i)}
        {#if i > 0}; poi{' '}{/if}<strong>{BODY_LABEL[period.lord]}</strong>
        <span class="glifo-piccolo">{SIGN_GLYPH[period.sign]}</span>
        dal {formatLocalInstant(period.start)} al {formatLocalInstant(period.end)}
      {/each}
      <span class="tenue">(per i gradi che mancano alla fine del segno; p. 727)</span>.
    </p>
  {/if}
  <TabellaLarga titolo="titolo-profezioni-lilly">
    <table>
      <thead>
        <tr>
          <th>Luogo</th>
          <th>Radix</th>
          <th>Anno</th>
          <th>Mese</th>
        </tr>
      </thead>
      <tbody>
        {#each lilly.points as point (point.id)}
          <tr>
            <td>{point.name}{#if point.hylegiacal}<span class="tenue" title="luogo ilegiaco, p. 718"> *</span>{/if}</td>
            <td>
              {formatSignDegree(point.radix % 30)}
              <span class="glifo-piccolo">{SIGN_GLYPH[signOfLongitude(point.radix)]}</span>
            </td>
            <td>
              {formatSignDegree(point.signDegree)}
              <span class="glifo-piccolo">{SIGN_GLYPH[point.sign]}</span>
              <span class="tenue">{SIGN_LABEL[point.sign]}</span>
            </td>
            <td><span class="glifo-piccolo">{SIGN_GLYPH[point.monthSign]}</span> <span class="tenue">{SIGN_LABEL[point.monthSign]}</span></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </TabellaLarga>
  <p class="suggerimento">
    * luogo ilegiaco. Ogni luogo tiene grado e minuto del radix e avanza di un segno l'anno; il mese
    è un tredicesimo dell'anno solare, un segno per mese. {lilly.source}.
  </p>
</section>

<section>
  <h3 class="titolo-sezione" id="titolo-profezioni-valente">Profezioni di Valente</h3>
  <p>Anno corrente: {valens.currentYear}.</p>
  <TabellaLarga titolo="titolo-profezioni-valente">
    <table>
      <thead>
        <tr>
          <th>Da</th>
          <th>Segno</th>
          <th>L'anno passa a</th>
          {#if valens.subdivisions}
            <th>Mese</th>
            <th>Giorno</th>
            <th>Ora</th>
          {/if}
        </tr>
      </thead>
      <tbody>
        {#each valens.points as point (point.id)}
          <tr>
            <td>{point.name}</td>
            <td>
              <span class="glifo-piccolo">{SIGN_GLYPH[point.radixSign]}</span> →
              <span class="glifo-piccolo">{SIGN_GLYPH[point.sign]}</span>
              <span class="tenue">{SIGN_LABEL[point.sign]}</span>
            </td>
            <td>
              {point.receivers.map((id) => BODY_LABEL[id]).join(', ')}{#if point.empty}<span class="tenue"> (segno vuoto: il signore{#if point.transiting?.length}; in transito {point.transiting.map((id) => BODY_LABEL[id]).join(', ')}{/if})</span>{/if}
            </td>
            {#if point.monthSign && point.daySign && point.hourSign}
              <td><span class="glifo-piccolo" title={SIGN_LABEL[point.monthSign]}>{SIGN_GLYPH[point.monthSign]}</span></td>
              <td><span class="glifo-piccolo" title={SIGN_LABEL[point.daySign]}>{SIGN_GLYPH[point.daySign]}</span></td>
              <td><span class="glifo-piccolo" title={SIGN_LABEL[point.hourSign]}>{SIGN_GLYPH[point.hourSign]}</span></td>
            {/if}
          </tr>
        {/each}
      </tbody>
    </table>
  </TabellaLarga>
  <p class="suggerimento">{valens.source}. {valens.note}</p>
  {#if valens.subdivisions}
    {@const sub = valens.subdivisions}
    <p class="suggerimento">
      Mese: {BODY_LABEL[sub.month.luminary]} di transito in {SIGN_LABEL[sub.month.transitSign]}, natale in
      {SIGN_LABEL[sub.month.natalSign]}, {sub.month.offset} segni dal segno dell'anno. Giorno:
      {sub.day.elapsedDays} giorni dalla nascita, {sub.day.offset} segni dal segno del mese. Ora:
      {sub.hour.offset} segni dal segno del giorno. {sub.source}. {sub.note}
    </p>
  {:else}
    <p class="suggerimento">Mese, giorno e ora di Valente: senza ora di nascita non si calcolano.</p>
  {/if}
</section>

{#if valens.ownTimes}
  {@const own = valens.ownTimes}
  <section>
    <h3 class="titolo-sezione" id="titolo-tempi-valente">I tempi di Valente (V.4)</h3>
    {#if own.day && own.king}
      <p>
        Giorno: <strong>{SIGN_LABEL[own.day.sign]}</strong>, signore {BODY_LABEL[own.day.lord]}, dal
        {formatLocalInstant(own.day.start)} al {formatLocalInstant(own.day.end)}. Per il «re», il mese
        è <strong>{SIGN_LABEL[own.king.month.sign]}</strong>, signore {BODY_LABEL[own.king.month.lord]}, e il giorno
        <strong>{SIGN_LABEL[own.king.day.sign]}</strong>, signore {BODY_LABEL[own.king.day.lord]}.
      </p>
    {/if}
    <TabellaLarga titolo="titolo-tempi-valente">
      <table>
        <thead>
          <tr>
            <th>Passaggio</th>
            <th>Segno</th>
            <th>Quando</th>
            <th>Nel segno</th>
            <th>In quadrato</th>
            <th>All'opposto</th>
          </tr>
        </thead>
        <tbody>
          {#each own.months as month (month.start)}
            <tr>
              <td>{BODY_LABEL.sole}</td>
              <td><span class="glifo-piccolo">{SIGN_GLYPH[month.sign]}</span> <span class="tenue">{SIGN_LABEL[month.sign]}</span></td>
              <td>
                {formatLocalInstant(month.start)} – {formatLocalInstant(month.end)}{#if month.current}{' '}<strong>(all'istante chiesto)</strong>{/if}
              </td>
              {#each RELAZIONI as relation (relation)}<td>{nomi(month.places, relation)}</td>{/each}
            </tr>
          {/each}
          {#each own.transits as transit (transit.body)}
            <tr>
              <td>{BODY_LABEL[transit.body]}</td>
              <td><span class="glifo-piccolo">{SIGN_GLYPH[transit.sign]}</span> <span class="tenue">{SIGN_LABEL[transit.sign]}</span></td>
              <td class="tenue">all'istante chiesto</td>
              {#each RELAZIONI as relation (relation)}<td>{nomi(transit.places, relation)}</td>{/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </TabellaLarga>
    <p class="suggerimento">{own.source}. {own.note}</p>
  </section>
{/if}
