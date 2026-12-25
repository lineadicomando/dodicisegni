import sweph from 'sweph';
import { ChartError } from './errors.js';
import { computeBodies, type EphemerisContext } from './ephemeris.js';
import { computeHouses } from './houses.js';
import { confrontaScarti, normalize360 } from './math.js';
import { lillyFortune } from './promittori.js';
import type { BodyId, MorinDirectionAspect, MorinPromittor, MorinSignificator, NatalChart } from './types.js';

/**
 * Il cielo delle direzioni di Morin (*Astrologia Gallica*, 1661, libri XVI e
 * XXII): il circolo di posizione, quello su cui un pianeta getta i raggi, gli
 * antisci, i significatori e i promittori. Le direzioni della nascita
 * (`direzioni-morin.ts`) e quelle delle rivoluzioni (`revolutive-morin.ts`) sono la
 * stessa via (XXIII, p. 657), con un'altra misura del tempo.
 *
 * Il circolo di posizione è quello di Regiomontano, per i punti nord e sud
 * dell'orizzonte (pp. 546-548): perciò le cuspidi sono le sue, qualunque
 * sistema abbia il tema.
 *
 * Non condivide i promittori con Lilly (`promittori.ts`): qui non ci sono i
 * termini, i Nodi, le cuspidi e i contrantiscia, e ci sono il semisestile e il
 * quinconce, la latitudine e il circolo degli aspetti.
 *
 * Niente `async`: le latitudini massime vengono dal modulo nativo.
 */

const RAD = Math.PI / 180;
const sin = (x: number): number => Math.sin(x * RAD);
const cos = (x: number): number => Math.cos(x * RAD);
const tan = (x: number): number => Math.tan(x * RAD);
const asin = (x: number): number => Math.asin(Math.max(-1, Math.min(1, x))) / RAD;
const atan2 = (y: number, x: number): number => Math.atan2(y, x) / RAD;

const PLANETS: readonly BodyId[] = ['sole', 'luna', 'mercurio', 'venere', 'marte', 'giove', 'saturno'];

/** Gli undici aspetti di p. 537: cinque coppie e l'opposizione. */
const ASPECTS: ReadonlyArray<readonly [MorinDirectionAspect, number]> = [
  ['semisestile', 30],
  ['sestile', 60],
  ['quadrato', 90],
  ['trigono', 120],
  ['quinconce', 150],
];

/** L'obliquità media dell'eclittica, IAU 1980: la stessa delle direzioni di Lilly. */
export function obliquitaMedia(julianDay: number): number {
  return 23.439291 - 0.0130042 * ((julianDay - 2451545) / 36525);
}

/** Un punto del cielo, in ascensione retta e declinazione. */
export interface PuntoEquatoriale {
  ascension: number;
  declination: number;
}

export function equatoriali(longitude: number, latitude: number, obliquity: number): PuntoEquatoriale {
  return {
    ascension: normalize360(
      atan2(sin(longitude) * cos(obliquity) - tan(latitude) * sin(obliquity), cos(longitude)),
    ),
    declination: asin(sin(latitude) * cos(obliquity) + cos(latitude) * sin(obliquity) * sin(longitude)),
  };
}

/** Il circolo di posizione di un punto: il mezzo cerchio per il nord e il sud dell'orizzonte. */
export interface CircoloDiPosizione {
  /** L'altezza del polo sopra il circolo, in gradi. */
  pole: number;
  /** Dove il mezzo cerchio taglia l'equatore: è l'ascensione, obliqua o retta, di ogni suo punto. */
  ascension: number;
  /** L'angolo col meridiano superiore, da 0 a 360 verso oriente: 90 è l'orizzonte che sorge. */
  angle: number;
}

/** L'angolo del circolo di posizione per un punto che sta a `hourAngle` gradi a occidente del meridiano. */
function angolo(hourAngle: number, declination: number, latitude: number): number {
  return normalize360(
    atan2(
      -cos(declination) * sin(hourAngle),
      sin(declination) * sin(latitude) + cos(declination) * cos(hourAngle) * cos(latitude),
    ),
  );
}

export function circoloDiPosizione(punto: PuntoEquatoriale, ramc: number, latitude: number): CircoloDiPosizione {
  const angle = angolo(ramc - punto.ascension, punto.declination, latitude);
  return {
    pole: asin(sin(latitude) * Math.abs(sin(angle))),
    ascension: normalize360(ramc + atan2(sin(angle) * cos(latitude), cos(angle))),
    angle,
  };
}

/**
 * L'arco d'equatore che porta `punto` sul mezzo cerchio di posizione, col primo
 * mobile, o niente se il suo parallelo non lo taglia.
 *
 * È la differenza delle ascensioni oblique al polo del circolo nella metà che
 * sale, delle discensioni in quella che scende (p. 546). Oltre i circoli
 * polari un parallelo può tagliare lo stesso mezzo cerchio due volte: conta la prima.
 */
export function arcoAlCircolo(
  punto: PuntoEquatoriale,
  circolo: CircoloDiPosizione,
  ramc: number,
  latitude: number,
): number | undefined {
  const x = tan(circolo.pole) * tan(punto.declination);
  if (Math.abs(x) > 1) return undefined;
  const differenza = asin(x) * (sin(circolo.angle) >= 0 ? 1 : -1);
  let arco: number | undefined;
  for (const ascension of [circolo.ascension + differenza, circolo.ascension + 180 - differenza]) {
    const qui = angolo(ramc - ascension, punto.declination, latitude);
    if (cos(qui - circolo.angle) <= 0) continue;
    const suo = normalize360(punto.ascension - ascension);
    // Il punto che sta già sul circolo non fa il giro per il rumore dell'ultima cifra.
    const netto = 360 - suo < 1e-7 ? 0 : suo;
    if (arco === undefined || netto < arco) arco = netto;
  }
  return arco;
}

/** Il circolo massimo su cui un pianeta getta i raggi (XVI.1.9). */
export interface CircoloDegliAspetti {
  /** La longitudine del nodo che il circolo ha sull'eclittica dove sale a nord. */
  node: number;
  /** L'inclinazione sull'eclittica, in gradi. */
  inclination: number;
  /** L'arco dal nodo al pianeta, sul circolo. */
  argument: number;
}

/**
 * Il circolo dal luogo del pianeta e dalla latitudine massima (pp. 358-359).
 *
 * «Si nondum attigit maximam latitudinem borealem, præcedit illum ☊, si
 * præteriit, sequitur ☋»: prima della massima il nodo sta indietro, dopo
 * avanti, della distanza che ha per seno il rapporto delle due tangenti.
 */
export function circoloDegliAspetti(
  longitude: number,
  latitude: number,
  maximum: number,
  beforeMaximum: boolean,
): CircoloDegliAspetti {
  const inclination = Math.max(Math.abs(maximum), Math.abs(latitude));
  if (inclination < 1e-9) return { node: longitude, inclination: 0, argument: 0 };
  const distance = asin(tan(Math.abs(latitude)) / tan(inclination));
  const arc = asin(sin(Math.abs(latitude)) / sin(inclination));
  const north = latitude >= 0;
  // L'argomento è 0 al nodo che sale, 180 a quello che scende.
  const argument = north ? (beforeMaximum ? arc : 180 - arc) : beforeMaximum ? 180 + arc : 360 - arc;
  const nearest = beforeMaximum ? longitude - distance : longitude + distance;
  const ascending = north === beforeMaximum;
  return { node: normalize360(ascending ? nearest : nearest + 180), inclination, argument: normalize360(argument) };
}

/** Il punto del circolo a `degrees` dal pianeta: longitudine e latitudine dell'aspetto. */
export function raggio(circolo: CircoloDegliAspetti, degrees: number): { longitude: number; latitude: number } {
  const u = circolo.argument + degrees;
  return {
    longitude: normalize360(circolo.node + atan2(sin(u) * cos(circolo.inclination), cos(u))),
    latitude: asin(sin(circolo.inclination) * sin(u)),
  };
}

/** Gli antisci di p. 368: i punti dell'eclittica che hanno la declinazione del pianeta. */
export function antisci(longitude: number, latitude: number, obliquity: number): number[] {
  // Senza latitudine uno dei due è il pianeta stesso: resta l'altro.
  if (Math.abs(latitude) < 1e-9) return Math.abs(cos(longitude)) < 1e-9 ? [] : [normalize360(180 - longitude)];
  const seno = sin(equatoriali(longitude, latitude, obliquity).declination) / sin(obliquity);
  if (Math.abs(seno) >= 1) return [];
  const primo = asin(seno);
  return [normalize360(primo), normalize360(180 - primo)];
}

/** Il passo della ricerca della latitudine massima, in giorni. */
const PASSO: Partial<Record<BodyId, number>> = { mercurio: 1, venere: 2, marte: 3, giove: 10, saturno: 10 };
/** Oltre questo la ricerca si ferma: mezza rivoluzione di Saturno sono quindici anni. */
const LIMITE = 7_000;

/**
 * La latitudine massima della metà, boreale o australe, che il pianeta sta
 * percorrendo, e se deve ancora raggiungerla (p. 358).
 *
 * La latitudine geocentrica cambia segno quando il pianeta attraversa
 * l'eclittica, e solo allora: la metà va da un passaggio al seguente. Saturno e
 * Giove vi crescono e calano più volte, e vale la massima di tutte.
 */
function latitudineMassima(
  body: BodyId,
  julianDay: number,
  context: EphemerisContext,
): { maximum: number; beforeMaximum: boolean } {
  const passo = PASSO[body] ?? 1;
  const latitudine = (t: number): number => {
    const found = computeBodies(t, [body], context).bodies[0];
    if (!found) throw new ChartError('ERRORE_EFFEMERIDI', `La latitudine di ${body} non è calcolabile.`);
    return found.latitude;
  };
  const segno = Math.sign(latitudine(julianDay)) || 1;
  const alta = (t: number): number => segno * latitudine(t);
  let migliore = { t: julianDay, valore: alta(julianDay) };
  for (const verso of [-1, 1]) {
    for (let giorni = passo; giorni <= LIMITE; giorni += passo) {
      const t = julianDay + verso * giorni;
      const valore = alta(t);
      if (valore <= 0) break;
      if (valore > migliore.valore) migliore = { t, valore };
    }
  }
  // La massima vera sta entro un passo da quella campionata.
  let da = migliore.t - passo;
  let a = migliore.t + passo;
  while (a - da > 1e-4) {
    const uno = da + (a - da) / 3;
    const due = a - (a - da) / 3;
    if (alta(uno) < alta(due)) da = uno;
    else a = due;
  }
  const t = (da + a) / 2;
  return { maximum: alta(t), beforeMaximum: julianDay < t };
}

/** Il circolo degli aspetti di un pianeta in un istante. Il Sole getta i raggi nell'eclittica. */
export function circoloDelPianeta(
  body: { id: BodyId; longitude: number; latitude: number },
  julianDay: number,
  context: EphemerisContext,
): CircoloDegliAspetti {
  if (body.id === 'sole') return { node: body.longitude, inclination: 0, argument: 0 };
  if (body.id === 'luna') {
    // «Pro ☽, quia dantur ex Ephemeridibus … verus locus ☊» (p. 552): il circolo è la sua orbita.
    const nodo = sweph.calc_ut(julianDay, sweph.constants.SE_TRUE_NODE, context.flags).data[0];
    const distanza = body.longitude - nodo;
    if (Number.isFinite(nodo) && Math.abs(sin(distanza)) > 1e-4) {
      const inclination = Math.abs(atan2(tan(body.latitude), sin(distanza)));
      const piano = inclination > 90 ? 180 - inclination : inclination;
      return {
        node: normalize360(nodo),
        inclination: piano,
        argument: normalize360(atan2(sin(body.latitude) / sin(piano), cos(body.latitude) * cos(distanza))),
      };
    }
  }
  const { maximum, beforeMaximum } = latitudineMassima(body.id, julianDay, context);
  return circoloDegliAspetti(body.longitude, body.latitude, maximum, beforeMaximum);
}

/** Un termine di direzione, col suo luogo vero e quello ridotto all'eclittica. */
export interface Termine<T> {
  dato: T;
  longitude: number;
  latitude: number;
}

/** Il cielo di una figura: il meridiano, il polo e l'eclittica. */
export interface FiguraCeleste {
  latitude: number;
  ramc: number;
  obliquity: number;
}

/** Una figura da dirigere: il suo cielo, i cardini e i corpi. */
export interface FiguraMorin extends FiguraCeleste {
  julianDay: number;
  ascendant: number;
  midheaven: number;
  /** Le dodici cuspidi di Regiomontano. */
  cusps: number[];
  planets: Array<{ id: BodyId; name: string; longitude: number; latitude: number }>;
  fortune: number;
}

/** Prepara la figura, o dice che cosa le manca. */
export function figuraMorin(chart: NatalChart, context: EphemerisContext): FiguraMorin {
  if (chart.zodiac !== 'tropicale') {
    throw new ChartError('ZODIACO_NON_TROPICALE', 'Le direzioni di Morin si calcolano nello zodiaco tropicale.');
  }
  if (!chart.angles || !chart.time.timeKnown) {
    throw new ChartError('ORA_NON_VALIDA', "Le direzioni di Morin vogliono l'ora di nascita: senza non ci sono case.");
  }
  const planets = PLANETS.map((id) => {
    const body = chart.bodies.find((candidate) => candidate.id === id);
    if (!body) {
      throw new ChartError('CORPO_SCONOSCIUTO', `Le direzioni di Morin vogliono i sette pianeti: manca ${id}.`);
    }
    // Il Sole non ha latitudine: quella che resta, meno di un secondo, è delle effemeridi.
    return { id, name: body.name, longitude: body.longitude, latitude: id === 'sole' ? 0 : body.latitude };
  });
  const julianDay = chart.time.julianDayUT;
  const latitude = chart.input.latitude;
  const { houses, angles } = computeHouses(julianDay, latitude, chart.input.longitude, 'regiomontano', context);
  const di = (id: BodyId): number => planets.find((planet) => planet.id === id)!.longitude;
  return {
    julianDay,
    latitude,
    ramc: normalize360(chart.siderealTime.hours * 15),
    obliquity: obliquitaMedia(julianDay),
    ascendant: angles.ascendant,
    midheaven: angles.midheaven,
    cusps: houses.map((house) => house.longitude),
    planets,
    fortune: lillyFortune(angles.ascendant, di('luna'), di('sole')),
  };
}

/** I venti significatori di p. 537. */
export function significatori(figura: FiguraMorin): Array<Termine<MorinSignificator>> {
  return [
    ...figura.cusps.map((longitude, index) => ({
      dato: { kind: 'cuspide' as const, house: index + 1, label: etichettaCuspide(index + 1) },
      longitude,
      latitude: 0,
    })),
    ...figura.planets.map(({ id, name, longitude, latitude }) => ({
      dato: { kind: 'pianeta' as const, body: id, label: name },
      longitude,
      latitude,
    })),
    { dato: { kind: 'fortuna', label: 'Parte di Fortuna' }, longitude: figura.fortune, latitude: 0 },
  ];
}

function etichettaCuspide(house: number): string {
  if (house === 1) return 'Ascendente';
  if (house === 10) return 'Medio Cielo';
  return `cuspide della casa ${house}`;
}

type Modo = 'con' | 'senza';

/**
 * I promittori di pp. 537-538, in uno dei due modi. Cambiano i luoghi e, per
 * gli antisci, anche il numero: con la latitudine un pianeta ne ha due o nessuno.
 */
function promittori(
  figura: FiguraMorin,
  circoli: ReadonlyMap<BodyId, CircoloDegliAspetti>,
  modo: Modo,
): Array<Termine<MorinPromittor>> {
  const list: Array<Termine<MorinPromittor>> = [];
  for (const planet of figura.planets) {
    const { id: body, name } = planet;
    const circolo = circoli.get(body)!;
    const latitude = modo === 'con' ? planet.latitude : 0;
    list.push({ dato: { kind: 'corpo', body, label: name }, longitude: planet.longitude, latitude });
    const getta = (degrees: number): { longitude: number; latitude: number } => {
      const luogo = circolo.inclination === 0
        ? { longitude: normalize360(planet.longitude + degrees), latitude: 0 }
        : raggio(circolo, degrees);
      return modo === 'con' ? luogo : { ...luogo, latitude: 0 };
    };
    for (const [aspect, degrees] of ASPECTS) {
      for (const side of ['sinistro', 'destro'] as const) {
        list.push({
          dato: { kind: 'aspetto', body, aspect, side, label: `${aspect} ${side} di ${name}` },
          ...getta(side === 'sinistro' ? degrees : -degrees),
        });
      }
    }
    list.push({ dato: { kind: 'aspetto', body, aspect: 'opposizione', label: `opposizione di ${name}` }, ...getta(180) });
    for (const longitude of antisci(planet.longitude, latitude, figura.obliquity)) {
      list.push({ dato: { kind: 'antiscio', body, label: `antiscio di ${name}` }, longitude, latitude: 0 });
    }
  }
  list.push({ dato: { kind: 'fortuna', label: 'Parte di Fortuna' }, longitude: figura.fortune, latitude: 0 });
  return list;
}

/** Una direzione prima della misura del tempo: a tradurre l'arco è chi la chiede. */
export interface ArcoMorin {
  significator: MorinSignificator;
  promittor: MorinPromittor;
  motion: 'diretta' | 'conversa';
  latitude: 'con' | 'senza' | 'nessuna';
  longitude: number;
  promittorLatitude: number;
  arc: number;
}

/** Una figura coi circoli su cui i suoi pianeti gettano i raggi. */
export interface PromittoriDi {
  figura: FiguraMorin;
  circoli: ReadonlyMap<BodyId, CircoloDegliAspetti>;
}

/**
 * Le direzioni con l'arco fra `from` e `to`, in gradi d'equatore: i
 * significatori di `figura`, sotto il suo cielo, ai promittori di `di`, che è la
 * figura stessa o, nelle rivoluzioni, anche quella della nascita.
 */
export function dirigi(
  figura: FiguraMorin,
  sigs: ReadonlyArray<Termine<MorinSignificator>>,
  di: PromittoriDi,
  arco: { from: number; to: number; converse: boolean },
): ArcoMorin[] {
  const { obliquity, ramc, latitude: phi } = figura;
  const propria = di.figura === figura;
  const list: ArcoMorin[] = [];

  for (const modo of ['con', 'senza'] as const) {
    const colCircolo = <T>(t: Termine<T>) => {
      const punto = equatoriali(t.longitude, t.latitude, obliquity);
      return { ...t, punto, circolo: circoloDiPosizione(punto, ramc, phi) };
    };
    const sig = sigs.map((t) => ({ ...colCircolo(modo === 'con' ? t : { ...t, latitude: 0 }), vera: t.latitude }));
    const pro = promittori(di.figura, di.circoli, modo).map(colCircolo);
    for (const s of sig) {
      for (const p of pro) {
        const { dato } = p;
        const stesso =
          propria &&
          ((s.dato.kind === 'pianeta' && dato.kind === 'corpo' && s.dato.body === dato.body) ||
            (s.dato.kind === 'fortuna' && dato.kind === 'fortuna'));
        if (stesso) continue;
        // Il Sole, le cuspidi e la Fortuna non hanno latitudine: fra loro i due modi sono uno.
        const nessuna = Math.abs(s.vera) < 1e-9 && (dato.kind === 'fortuna' || dato.body === 'sole');
        if (nessuna && modo === 'senza') continue;
        const riga = (motion: 'diretta' | 'conversa', arc: number | undefined): void => {
          if (arc === undefined || arc < arco.from || arc >= arco.to) return;
          list.push({
            significator: s.dato,
            promittor: dato,
            motion,
            latitude: nessuna ? 'nessuna' : modo,
            longitude: p.longitude,
            promittorLatitude: p.latitude,
            arc,
          });
        };
        riga('diretta', arcoAlCircolo(p.punto, s.circolo, ramc, phi));
        // Fra due termini che possono essere tutti e due significatori la conversa dell'uno è la
        // diretta dell'altro, ed è una direzione sola (p. 541).
        const reciproca = s.dato.kind !== 'cuspide' && (dato.kind === 'corpo' || dato.kind === 'fortuna');
        if (arco.converse && !reciproca) riga('conversa', arcoAlCircolo(s.punto, p.circolo, ramc, phi));
      }
    }
  }
  return list.sort((a, b) => confrontaScarti(a.arc, b.arc));
}

/**
 * Il punto dell'eclittica che sta sul circolo di un significatore quando il
 * primo mobile ha fatto `arc` gradi: dove la direzione lo ha portato (p. 657).
 */
export function luogoRaggiunto(circolo: CircoloDiPosizione, arc: number, figura: FiguraCeleste): number {
  const { ramc, latitude: phi, obliquity: eps } = figura;
  const m = ramc + arc;
  // Dal riferimento del meridiano (equatore sul meridiano, est, polo) a quello dell'eclittica.
  const eclittica = ([x, y, z]: readonly [number, number, number]): [number, number, number] => {
    const xe = x * cos(m) - y * sin(m);
    const ye = x * sin(m) + y * cos(m);
    return [xe, ye * cos(eps) + z * sin(eps), z * cos(eps) - ye * sin(eps)];
  };
  // Il mezzo cerchio va dal nord al sud dell'orizzonte per il punto a `angle` dal meridiano.
  const mezzo = eclittica([cos(circolo.angle) * cos(phi), sin(circolo.angle), cos(circolo.angle) * sin(phi)]);
  const nord = eclittica([-sin(phi), 0, cos(phi)]);
  const normale = [nord[1] * mezzo[2] - nord[2] * mezzo[1], nord[2] * mezzo[0] - nord[0] * mezzo[2]] as const;
  const [x, y] = [normale[1], -normale[0]];
  const verso = x * mezzo[0] + y * mezzo[1] >= 0 ? 1 : -1;
  return normalize360(atan2(verso * y, verso * x));
}

/** I circoli degli aspetti dei sette, una volta per figura: per Saturno sono anni di effemeridi. */
export function circoliDi(figura: FiguraMorin, context: EphemerisContext): Map<BodyId, CircoloDegliAspetti> {
  return new Map(figura.planets.map((planet) => [planet.id, circoloDelPianeta(planet, figura.julianDay, context)]));
}
