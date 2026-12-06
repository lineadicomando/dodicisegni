<script lang="ts">
  import type { Synastry } from '@dodicisegni/core';
  import { formatDegrees } from '#lib/format.js';
  import { BODY_LABEL } from '@dodicisegni/ruota';
  import TabellaLarga from './TabellaLarga.svelte';

  /** La sinastria: Tolomeo e Davison in tabelle separate, ciascuna con la sua fonte. */
  interface Props {
    synastry: Synastry;
  }

  let { synastry }: Props = $props();
  const lato = (side: string): string => (side === 'primo' ? 'I' : 'II');
  const nome = (id: string): string =>
    id === 'ascendente' ? 'Ascendente' : id === 'medio-cielo' ? 'Medio Cielo' : (BODY_LABEL as Record<string, string>)[id] ?? id;
</script>

<section>
  <h3 class="titolo-sezione">Tolomeo: i luminari per segno</h3>
  <table>
    <thead>
      <tr><th>Coppia</th><th>Relazione</th><th>Qualità</th></tr>
    </thead>
    <tbody>
      {#each synastry.ptolemy.luminaries as p, i (i)}
        <tr>
          <td>{nome(p.from.id)} {lato(p.from.side)} – {nome(p.to.id)} {lato(p.to.side)}{#if p.exchange}<span class="tenue"> · in scambio</span>{/if}</td>
          <td>{p.relation}</td>
          <td>{p.quality}</td>
        </tr>
      {/each}
    </tbody>
  </table>
  {#if synastry.ptolemy.testimonies.length > 0}
    <p class="suggerimento">
      Pianeti che guardano i luminari, per segno:
      {synastry.ptolemy.testimonies
        .map((t) => `${nome(t.planet.id)} ${lato(t.planet.side)} ${t.relation} ${nome(t.luminary.id)} ${lato(t.luminary.side)}`)
        .join('; ')}.
    </p>
  {/if}
  <p class="suggerimento">{synastry.ptolemy.source}. {synastry.ptolemy.note}</p>
</section>

<section>
  <h3 class="titolo-sezione" id="titolo-davison">Davison: gli aspetti fra i due temi</h3>
  <p class="suggerimento">
    Orbite {formatDegrees(synastry.davison.orbs.major)} ai maggiori, {formatDegrees(synastry.davison.orbs.major + synastry.davison.orbs.luminaryBonus)}
    coi luminari, {formatDegrees(synastry.davison.orbs.minor)} ai minori:
    {synastry.davison.orbs.withinDavison ? 'dentro gli intervalli di Davison' : 'scelte da chi consulta, fuori da Davison'}.
  </p>
  {#if synastry.davison.aspects.length === 0}
    <p class="suggerimento">Nessun aspetto entro le orbite.</p>
  {:else}
    <TabellaLarga titolo="titolo-davison">
      <table>
        <thead>
          <tr><th>Primo</th><th>Aspetto</th><th>Secondo</th><th class="numerico">Orbita</th></tr>
        </thead>
        <tbody>
          {#each synastry.davison.aspects as a, i (i)}
            <tr>
              <td>{nome(a.from.id)}</td>
              <td>{a.aspect}</td>
              <td>{nome(a.to.id)}</td>
              <td class="numerico">{formatDegrees(a.orb)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </TabellaLarga>
  {/if}
  {#if synastry.davison.overlays.length > 0}
    <h3 class="titolo-sezione">Nelle case dell'altro</h3>
    <table>
      <thead>
        <tr><th>Corpo</th><th class="numerico">Casa</th></tr>
      </thead>
      <tbody>
        {#each synastry.davison.overlays as o, i (i)}
          <tr>
            <td>{nome(o.id)} {lato(o.side)}</td>
            <td class="numerico">{o.houseOfOther} di {o.side === 'primo' ? 'II' : 'I'}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  {/if}
  <p class="suggerimento">{synastry.davison.source}.</p>
</section>
