<script lang="ts">
  import type { Synastry } from '@dodicisegni/core';
  import { formatDegrees, formatSignDegree } from '#lib/format.js';
  import { BODY_LABEL, signOfLongitude } from '@dodicisegni/ruota';
  import TabellaLarga from './TabellaLarga.svelte';

  /** La sinastria: Tolomeo e Davison in tabelle separate, ciascuna con la sua fonte. */
  interface Props {
    synastry: Synastry;
  }

  let { synastry }: Props = $props();
  const amicizia = $derived(synastry.friendship);
  const posto = (longitude: number): string => `${formatSignDegree(longitude % 30)} ${signOfLongitude(longitude)}`;
  const conto = (g: { places: string[]; allOrMost: boolean }): string =>
    `${g.places.map(nome).join(', ') || 'nessuno'}${g.allOrMost ? ' (tutti o i più)' : ''}`;
  const lato = (side: string): string => (side === 'primo' ? 'I' : 'II');
  const nome = (id: string): string =>
    id === 'fortuna' ? 'Parte di Fortuna' : id === 'ascendente' ? 'Ascendente' : id === 'medio-cielo' ? 'Medio Cielo' : (BODY_LABEL as Record<string, string>)[id] ?? id;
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
  <h3 class="titolo-sezione" id="titolo-amicizia">Tolomeo: l'amicizia e l'inimicizia</h3>
  <TabellaLarga titolo="titolo-amicizia">
    <table>
      <thead>
        <tr><th>Luogo</th><th>I</th><th>II</th><th>Relazione</th><th>Parte</th><th>Specie</th></tr>
      </thead>
      <tbody>
        {#each amicizia.places as p (p.id)}
          <tr>
            <td>{nome(p.id)}</td>
            <td>{posto(p.longitudes.primo)}</td>
            <td>{posto(p.longitudes.secondo)}</td>
            <td>{p.relation}</td>
            <td>{p.tendency}</td>
            <td>{p.kind}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </TabellaLarga>
  <p class="suggerimento">
    Luoghi scambiati: {amicizia.exchanges.map(([x, y]) => `${nome(x)} e ${nome(y)}`).join('; ') || 'nessuno'}.
    Negli stessi segni o scambiati: {conto(amicizia.sameOrExchanged)}. Disgiunti od opposti:
    {conto(amicizia.disjunctOrOpposite)}.
    {#if amicizia.ascendants}
      Fra i due Ascendenti {formatDegrees(amicizia.ascendants.distance)}, {amicizia.ascendants.within17 ? 'entro' : 'oltre'} i 17°.
    {/if}
  </p>
  {#if amicizia.testimonies.length > 0}
    <p class="suggerimento">
      Pianeti che guardano Ascendente e Parte di Fortuna, per segno:
      {amicizia.testimonies
        .map((t) => `${nome(t.planet.id)} ${lato(t.planet.side)} ${t.relation} ${nome(t.place.id)} ${lato(t.place.side)}`)
        .join('; ')}.
    </p>
  {/if}
  <p class="suggerimento">{amicizia.source}. {amicizia.note}</p>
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
