# Le versioni dalla 0.82.0 alla 0.88.0

Spostate da `docs/storia.md` il 25 dicembre 2026.

| Versione | Che cosa | Voce |
|---|---|---|
| 0.82.0 | Le direzioni primarie di Morin (*Astrologia Gallica* XXII): quelle della nascita che si compiono nell'anno di una solare, `school=morin` su `/api/directions`, e quelle dentro la rivoluzione a un giorno, `directionsOn` su `/api/returns`; anche da CLI, MCP e pagina delle rivoluzioni. Il prompt della solare di Morin le porta e ammette le date delle tavole | 87 |
| 0.83.0 | La lunare di Morin dice quale solare ha aperto l'anno e, se si dà dove il nativo era allora (`solarLocationId` su `/api/returns`), ne porta la figura (XXIII.9, p. 634); senza, un avviso. Il prompt della lunare la giudica per prima e porta le direzioni dell'anno | 87 |
| 0.84.0 | Il confronto di Morin dà, sui cinque luoghi principali della rivoluzione e del radix (XXIII.17, p. 664), i signori del domicilio, dell'esaltazione e della sua triplicità (XV.7, p. 343), e i peregrini: `return.morin.principalPlaces` su `/api/returns`, nella CLI, in MCP e nel prompt, che ora porta le regole di p. 345 | 87 |
| 0.85.0 | Il confronto di Morin dà, nelle due figure, il moto dei sette, la combustione coi suoi termini (XVI, p. 379) e l'orientalità (XVIII.8, p. 425): `return.morin.celestialStates` su `/api/returns`, nella CLI, in MCP e nel prompt, che ora misura i contatti con gli orbi di virtù di Morin (pp. 366-368) | 87 |
| 0.86.0 | Il confronto di Morin elenca a parte i semisestili e i quinconci dei luoghi radicali entro 2° (XVI, pp. 352-353 e 367-368): `minors` accanto a ogni `nearest` di `return.morin` su `/api/returns`, nella CLI, in MCP e nel prompt, che ora dà il valore degli aspetti e della congiunzione (pp. 364-365) | 87 |
| 0.87.0 | Il confronto di Morin elenca tutti i luoghi e gli aspetti radicali completi secondo i suoi orbi di virtù (XVI, pp. 366-367; alle cuspidi le congiunzioni, XVIII, p. 434, e non più i minori), non solo il più vicino: `contacts` su `/api/returns`, nella CLI, in MCP e nel prompt | 87 |
| 0.88.0 | Il prompt delle rivoluzioni di Morin dà le significazioni delle dodici case (XVII, pp. 387-389), coi significati per accidente della casa opposta, e la natura dei benefici e dei malefici coi loro aspetti (XXI, pp. 522-523) | 87 |
