// ─── Data types for JRJ Survey Form ───────────────────────────────────────────

export interface DTMStation {
  id: string;
  name: string;        // e.g. "Cm1"
  northing: number;
  easting: number;
  isNumber: string;    // I/s number e.g. "I/s No.jklmnbb"
}

/** One row in the TRVS traverse computation sheet */
export interface TraverseRow {
  id: string;
  // observed direction (user input, columns B C D)
  dirDeg: number;
  dirMin: number;
  dirSec: number;
  // corner mark stone (user input, columns S T U)
  cmName: string;
  cmNorthing: number | null;
  cmEasting: number | null;
  remarks: string;
}

/** Computed values for a traverse row (derived from TraverseRow + DTM) */
export interface TraverseComputed {
  stationName: string;       // A col (from DTM or previous)
  dirDeg: number;            // B
  dirMin: number;            // C
  dirSec: number;            // D
  correctionSec: number;     // E  cumulative correction
  correctedBearingDecimal: number; // F
  bearingDeg: number;        // G
  bearingMin: number;        // H
  bearingSec: number;        // I
  bearingDecimal: number;    // J  final bearing
  rawBearingAtan: number;    // K  atan2 result
  distanceL: number;         // L  computed distance
  distanceM: number;         // M  check distance
  deltaN: number;            // N  adjusted ΔN
  distanceO: number;         // O  = L
  corrN: number;             // P  ΔN correction
  deltaE: number;            // Q  adjusted ΔE
  corrE: number;             // R  ΔE correction
  cmName: string;            // S
  cmNorthing: number;        // T
  cmEasting: number;         // U
  remarks: string;           // V
}

/** Summary stats computed for the traverse */
export interface TraverseSummary {
  totalDistance: number;       // O23 sum
  totalDeltaN: number;         // N23
  totalDeltaE: number;         // Q23
  sumCorrN: number;            // P23
  sumCorrE: number;            // R23
  linearMisclosure: number;    // Q27  in metres
  ratio: number;               // 1 in ratio
  correctionPerSetupSec: number; // E27
  nCorrFactor: number;         // T25
  eCorrFactor: number;         // U25
}

/** DTM bearing computation (opening/closing) */
export interface DTMBearing {
  fromStation: string;
  toStation: string;
  deltaN: number;
  deltaE: number;
  bearingAtan: number;
  bearingDecimal: number;
  bearingDeg: number;
  bearingMin: number;
  bearingSec: number;
  distance: number;
}

/** INDEX page settings */
export interface IndexSettings {
  useGPS: boolean;
  useTotalStation: boolean;
  utmScaleFactor: number;       // e.g. -0.3737
  mslCorrection: number;        // e.g. -0.1911
  combinedCorrection: number;   // e.g. -0.5648
  mf: number;                   // multiplication factor e.g. 1.0002381
  heightAboveSeaLevel: number;  // e.g. 1220
  location: string;             // e.g. "WAKISO"
  instrumentModel: string;      // e.g. "TC 1600"
  projectName: string;
  date: string;
  observedBy: string;
  compiledBy: string;
  pageNumber: string;
  totalPages: string;
}

/** One plot's corner mark stones for area computation */
export interface AreaPlot {
  id: string;
  plotLabel: string;   // e.g. "PLOT1"
  points: AreaPoint[];
}

export interface AreaPoint {
  name: string;
  northing: number;
  easting: number;
}

export interface AreaResult {
  crossProductSum: number;
  areaHa: number;
  areaAcres: number;
  areaDecimals: number;
  perimeter: number;
  points: Array<AreaPoint & { crossProduct: number; dist: number }>;
}

/** Abstract row pulled from corner mark stones */
export interface AbstractRow {
  station: string;
  northing: number;
  easting: number;
}

/** Full application state */
export interface SurveyState {
  index: IndexSettings;
  dtmStations: DTMStation[];
  traverseRows: TraverseRow[];
  // opening & closing station pair names (indices into dtmStations)
  openingFromId: string;
  openingToId: string;
  closingFromId: string;
  closingToId: string;
  // first traverse station (after Cm3 / opening_to)
  startStationId: string;
}

export const DEFAULT_INDEX: IndexSettings = {
  useGPS: true,
  useTotalStation: false,
  utmScaleFactor: -0.3737,
  mslCorrection: -0.1911,
  combinedCorrection: -0.5648,
  mf: 1.0002381,
  heightAboveSeaLevel: 1220,
  location: 'WAKISO',
  instrumentModel: 'TC 1600',
  projectName: '',
  date: '',
  observedBy: '',
  compiledBy: '',
  pageNumber: '1',
  totalPages: '',
};
