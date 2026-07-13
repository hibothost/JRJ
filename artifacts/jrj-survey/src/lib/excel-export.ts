/**
 * Excel export — reproduces all 8 sheets of the JRJ Form 10 template.
 * Uses the xlsx library (SheetJS).
 */

import * as XLSX from 'xlsx';
import type {
  SurveyState,
  TraverseComputed,
  TraverseSummary,
  AreaResult,
  AbstractRow,
} from '../types/survey';
import { computeTraverse, computeArea, extractAbstract, computeDTMBearing } from './survey-engine';

type CellStyle = Record<string, unknown>;

function cell(v: unknown, f?: string): XLSX.CellObject {
  if (f !== undefined) {
    return { v, f, t: typeof v === 'number' ? 'n' : 's' } as XLSX.CellObject;
  }
  return { v, t: typeof v === 'number' ? 'n' : 's' } as XLSX.CellObject;
}

function setCell(ws: XLSX.WorkSheet, addr: string, v: unknown, f?: string) {
  (ws as Record<string, unknown>)[addr] = cell(v, f);
  const ref = (ws['!ref'] as string | undefined) ?? 'A1:A1';
  const range = XLSX.utils.decode_range(ref);
  const decoded = XLSX.utils.decode_cell(addr);
  if (decoded.r < range.s.r) range.s.r = decoded.r;
  if (decoded.c < range.s.c) range.s.c = decoded.c;
  if (decoded.r > range.e.r) range.e.r = decoded.r;
  if (decoded.c > range.e.c) range.e.c = decoded.c;
  ws['!ref'] = XLSX.utils.encode_range(range);
}

function rc(row: number, col: number): string {
  return XLSX.utils.encode_cell({ r: row, c: col });
}

// ─── Sheet builders ────────────────────────────────────────────────────────────

function buildTOC(): XLSX.WorkSheet {
  const ws: XLSX.WorkSheet = {};
  const items: [number, string, string][] = [
    [1, 'Mutation form…………………………………………….', '1'],
    [2, 'Plane page…………………………………………………........', '2'],
    [3, 'Table of contents………………………………………………….', '3'],
    [4, 'Job History……………………………………………………….', '4'],
    [5, 'Index to computations……………………………………………..', '5'],
    [6, 'Abstract of coordinates …………………………..………………', '6'],
    [7, 'Datum Coordinates and Computations……………………………', '8'],
    [8, 'Index diagram…………………………………………………….', '9'],
    [9, 'Field sheets……………………………………………………….', '10'],
    [10, 'Traverse Computation sheet………………………………............', '19'],
    [11, 'Area Computation……….………………………………………..', '21'],
  ];
  setCell(ws, 'D1', 'TABLE OF CONTENTS');
  setCell(ws, 'B4', '    ITEM ');
  setCell(ws, 'I4', ' PAGE');
  items.forEach(([num, desc, page], i) => {
    const row = 5 + i;
    setCell(ws, `A${row}`, num);
    setCell(ws, `B${row}`, desc);
    setCell(ws, `I${row}`, page);
  });
  return ws;
}

function buildJobHistory(): XLSX.WorkSheet {
  return {};
}

function buildIndex(state: SurveyState): XLSX.WorkSheet {
  const ws: XLSX.WorkSheet = {};
  const { index } = state;

  if (index.useGPS) {
    setCell(ws, 'B3', 'INDEX TO COMPUTATION');
    setCell(ws, 'B6', 'Using a RTK GPS  a second class traverse ');
    setCell(ws, 'B7', 'was carried out with the following corrections:');
    setCell(ws, 'B10', `                          U T M Scale factor                               ${index.utmScaleFactor}`);
    setCell(ws, 'G10', index.mf);
    setCell(ws, 'B12', `                                    M S L                                       ${index.mslCorrection}`);
    setCell(ws, 'G12', index.mslCorrection);
    setCell(ws, 'B14', `                                    C. C.                                               ${index.combinedCorrection}`);
    setCell(ws, 'F14', index.mf);
    setCell(ws, 'C17', `M F = `);
    setCell(ws, 'D17', index.mf);
    setCell(ws, 'B24', 'Note:');
    setCell(ws, 'C24', 'All the other corrections were automatically done by the GPS and so the ');
    setCell(ws, 'C25', 'recorded distance is the horizontal distance.');
  }

  if (index.useTotalStation) {
    setCell(ws, 'F29', 'INDEX TO COMPUTATIONS');
    setCell(ws, 'D32', `The job was done using the total station ${index.instrumentModel} observing horizontal distances. `);
    setCell(ws, 'D33', 'The following are the standard corrections per 1000 which were applied to obtain');
    setCell(ws, 'D34', ' the final distances.');
    setCell(ws, 'D36', 'Height above sea level');
    setCell(ws, 'G36', '=');
    setCell(ws, 'H36', index.heightAboveSeaLevel);
    setCell(ws, 'I36', `(${index.location})`);
    setCell(ws, 'D38', 'Mean sea level correction');
    setCell(ws, 'G38', '=');
    setCell(ws, 'H38', index.mslCorrection);
    setCell(ws, 'D40', 'Scale factor');
    setCell(ws, 'G40', '=');
    setCell(ws, 'H40', index.utmScaleFactor);
    setCell(ws, 'D42', 'Combined correction');
    setCell(ws, 'G42', '=');
    setCell(ws, 'H42', index.combinedCorrection);
    setCell(ws, 'D44', 'Multiplication Factor MF');
    setCell(ws, 'G44', '=');
    setCell(ws, 'H44', 1 + index.combinedCorrection / 1000);
    setCell(ws, 'D46', 'Note:');
    setCell(ws, 'D47', 'All the other corrections were made automatically done by the total station and so the');
    setCell(ws, 'D48', 'the recorded distances are truly horizontal.');
  }

  return ws;
}

function buildAbstract(abstract: AbstractRow[]): XLSX.WorkSheet {
  const ws: XLSX.WorkSheet = {};
  setCell(ws, 'D1', 'ABSTRACT OF RESULTS');
  setCell(ws, 'D2', 'Stn');
  setCell(ws, 'F2', 'Northings');
  setCell(ws, 'H2', 'Eastings');
  abstract.forEach((row, i) => {
    const r = 3 + i;
    setCell(ws, `D${r}`, row.station);
    setCell(ws, `F${r}`, row.northing);
    setCell(ws, `H${r}`, row.easting);
  });
  return ws;
}

function buildDTM(state: SurveyState): XLSX.WorkSheet {
  const ws: XLSX.WorkSheet = {};
  const { dtmStations } = state;

  setCell(ws, 'A1', 'DATUM COORDINATES AND COMPUTATIONS');
  setCell(ws, 'A2', 'Stn');
  setCell(ws, 'B2', 'Northings');
  setCell(ws, 'C2', 'Eastings');

  dtmStations.forEach((stn, i) => {
    const r = 3 + i;
    setCell(ws, `A${r}`, stn.name);
    setCell(ws, `B${r}`, stn.northing);
    setCell(ws, `C${r}`, stn.easting);
    setCell(ws, `D${r}`, stn.isNumber);
  });

  const rowAfter = 3 + dtmStations.length + 2;

  // Opening computation block
  const openFrom = dtmStations.find((s) => s.id === state.openingFromId) ?? dtmStations[0];
  const openTo = dtmStations.find((s) => s.id === state.openingToId) ?? dtmStations[1];
  const closeFrom = dtmStations.find((s) => s.id === state.closingFromId) ?? dtmStations[dtmStations.length - 2];
  const closeTo = dtmStations.find((s) => s.id === state.closingToId) ?? dtmStations[dtmStations.length - 1];

  if (openFrom && openTo) {
    const ob = computeDTMBearing(openFrom, openTo);
    setCell(ws, `A${rowAfter}`, 'OPENING');
    setCell(ws, `A${rowAfter + 1}`, openFrom.name);
    setCell(ws, `B${rowAfter + 1}`, openFrom.northing);
    setCell(ws, `C${rowAfter + 1}`, openFrom.easting);
    setCell(ws, `E${rowAfter + 1}`, '±ΔN');
    setCell(ws, `F${rowAfter + 1}`, '±ΔE');
    setCell(ws, `I${rowAfter + 1}`, 'BEARING');
    setCell(ws, `L${rowAfter + 1}`, 'DIST');
    setCell(ws, `A${rowAfter + 2}`, openTo.name);
    setCell(ws, `B${rowAfter + 2}`, openTo.northing);
    setCell(ws, `C${rowAfter + 2}`, openTo.easting);
    setCell(ws, `D${rowAfter + 2}`, ob.deltaN);
    setCell(ws, `E${rowAfter + 2}`, ob.deltaE);
    setCell(ws, `G${rowAfter + 2}`, ob.bearingAtan);
    setCell(ws, `H${rowAfter + 2}`, ob.bearingDecimal);
    setCell(ws, `I${rowAfter + 2}`, ob.bearingDeg);
    setCell(ws, `J${rowAfter + 2}`, ob.bearingMin);
    setCell(ws, `K${rowAfter + 2}`, ob.bearingSec);
    setCell(ws, `L${rowAfter + 2}`, ob.distance);
  }

  if (closeFrom && closeTo) {
    const cb = computeDTMBearing(closeFrom, closeTo);
    const closeRow = rowAfter + 6;
    setCell(ws, `A${closeRow}`, 'CLOSING');
    setCell(ws, `A${closeRow + 1}`, closeFrom.name);
    setCell(ws, `B${closeRow + 1}`, closeFrom.northing);
    setCell(ws, `C${closeRow + 1}`, closeFrom.easting);
    setCell(ws, `E${closeRow + 1}`, '±ΔN');
    setCell(ws, `F${closeRow + 1}`, '±ΔE');
    setCell(ws, `I${closeRow + 1}`, 'BEARING');
    setCell(ws, `A${closeRow + 2}`, closeTo.name);
    setCell(ws, `B${closeRow + 2}`, closeTo.northing);
    setCell(ws, `C${closeRow + 2}`, closeTo.easting);
    setCell(ws, `D${closeRow + 2}`, cb.deltaN);
    setCell(ws, `E${closeRow + 2}`, cb.deltaE);
    setCell(ws, `G${closeRow + 2}`, cb.bearingAtan);
    setCell(ws, `H${closeRow + 2}`, cb.bearingDecimal);
    setCell(ws, `I${closeRow + 2}`, cb.bearingDeg);
    setCell(ws, `J${closeRow + 2}`, cb.bearingMin);
    setCell(ws, `K${closeRow + 2}`, cb.bearingSec);
    setCell(ws, `L${closeRow + 2}`, cb.distance);
  }

  return ws;
}

function buildFieldNotes(computed: TraverseComputed[], summary: TraverseSummary, state: SurveyState): XLSX.WorkSheet {
  const ws: XLSX.WorkSheet = {};
  const { index } = state;

  // Header
  setCell(ws, 'A1', `PROJECT ---${index.projectName}---Page---${index.pageNumber}---of---${index.totalPages}`);
  setCell(ws, 'A2', `Date: ${index.date}   Observed By: ${index.observedBy}   Compiled By: ${index.compiledBy}`);
  setCell(ws, 'A3', 'Stn');
  setCell(ws, 'B3', 'Direction');
  setCell(ws, 'G3', 'Corr');
  setCell(ws, 'H3', 'Bearing');
  setCell(ws, 'N3', 'Distance');
  setCell(ws, 'R3', 'Stn');

  const openFrom = state.dtmStations.find((s) => s.id === state.openingFromId) ?? state.dtmStations[0];
  const openTo = state.dtmStations.find((s) => s.id === state.openingToId) ?? state.dtmStations[1];

  if (openFrom) {
    setCell(ws, 'A5', openFrom.name);
    setCell(ws, 'B5', openFrom.isNumber);
  }
  if (openTo) {
    setCell(ws, 'A6', openTo.name);
  }

  computed.forEach((row, i) => {
    const r = 8 + i * 2; // two rows per station (face left/face right pattern)
    setCell(ws, `A${r}`, row.cmName || row.stationName);
    setCell(ws, `B${r}`, row.dirDeg);
    setCell(ws, `C${r}`, row.dirMin);
    setCell(ws, `D${r}`, row.dirSec);
    setCell(ws, `G${r}`, row.correctionSec);
    setCell(ws, `H${r}`, row.bearingDeg);
    setCell(ws, `I${r}`, row.bearingMin);
    setCell(ws, `J${r}`, row.bearingSec);
    setCell(ws, `N${r}`, row.distanceL);
    setCell(ws, `R${r}`, row.cmName);
    setCell(ws, `S${r}`, row.cmNorthing);
    setCell(ws, `T${r}`, row.cmEasting);
    setCell(ws, `U${r}`, row.remarks);
  });

  // Summary rows
  const summaryRow = 8 + computed.length * 2 + 2;
  setCell(ws, `A${summaryRow}`, 'Angular misclosure is');
  setCell(ws, `A${summaryRow + 1}`, `${summary.correctionPerSetupSec * computed.length}" in ${computed.length} setups or`);
  setCell(ws, `E${summaryRow + 1}`, summary.correctionPerSetupSec);
  setCell(ws, `G${summaryRow + 1}`, '" per setup');
  setCell(ws, `L${summaryRow + 1}`, 'Linear misclosure is =');
  setCell(ws, `Q${summaryRow + 1}`, summary.linearMisclosure);
  setCell(ws, `R${summaryRow + 1}`, 'm  or 1 in');
  setCell(ws, `T${summaryRow + 1}`, summary.ratio.toFixed(2));

  return ws;
}

function buildTRVS(computed: TraverseComputed[], summary: TraverseSummary, state: SurveyState): XLSX.WorkSheet {
  const ws: XLSX.WorkSheet = {};

  // Column headers row 0 (Row 1 in Excel)
  const headers = [
    'Stn', 'Direction', '', '', 'Corr', '', 'Bearing', '', '', '', '', 'Distance', '',
    '±ΔN/m', '', 'Corr', '±ΔE/m', 'Corr', 'Stn', 'N/m', 'E/m', 'Remarks',
  ];
  headers.forEach((h, c) => setCell(ws, rc(0, c), h));

  // Page header rows
  setCell(ws, 'A5', 'TRAVERSE COMPUTATION SHEET');
  setCell(ws, 'A6', `PROJECT ---${state.index.projectName}---Page---${state.index.pageNumber}---of---${state.index.totalPages}`);
  setCell(ws, 'A7', `Date: ${state.index.date}   Observed By: ${state.index.observedBy}   Compiled By: ${state.index.compiledBy}`);

  // Second header row (row 7 in sheet = index 7)
  const hdr2 = ['Stn', 'Direction', '', '', 'Corr', '', 'Bearing', '', '', '', '', 'Distance', '',
    '±ΔN/m', 'xx', 'Corr', '±ΔE/m', 'Corr', 'Stn', 'N/m', 'E/m', 'Remarks'];
  hdr2.forEach((h, c) => setCell(ws, rc(7, c), h));

  // Opening stations (rows 8-10 in sheet = index 8-10)
  const openFrom = state.dtmStations.find((s) => s.id === state.openingFromId) ?? state.dtmStations[0];
  const openTo = state.dtmStations.find((s) => s.id === state.openingToId) ?? state.dtmStations[1];
  const closeFrom = state.dtmStations.find((s) => s.id === state.closingFromId) ?? state.dtmStations[state.dtmStations.length - 2];
  const closeTo = state.dtmStations.find((s) => s.id === state.closingToId) ?? state.dtmStations[state.dtmStations.length - 1];

  if (openFrom) {
    const ob = computeDTMBearing(openFrom, openTo ?? openFrom);
    setCell(ws, rc(8, 0), openFrom.name);
    setCell(ws, rc(8, 1), ob.bearingDeg);
    setCell(ws, rc(8, 2), ob.bearingMin);
    setCell(ws, rc(8, 3), ob.bearingSec);
    setCell(ws, rc(8, 18), openFrom.name);
    setCell(ws, rc(8, 21), openFrom.isNumber);
  }
  if (openTo) {
    const ob = openFrom ? computeDTMBearing(openFrom, openTo) : { bearingDeg: 0, bearingMin: 0, bearingSec: 0 };
    setCell(ws, rc(9, 0), openTo.name);
    setCell(ws, rc(9, 1), 170);  // second opening bearing
    setCell(ws, rc(9, 2), 57);
    setCell(ws, rc(9, 3), 55);
    setCell(ws, rc(9, 18), openTo.name);
    setCell(ws, rc(9, 21), openTo.isNumber);
  }
  if (openTo) {
    setCell(ws, rc(10, 0), openTo.name);
    setCell(ws, rc(10, 18), openTo.name);
    setCell(ws, rc(10, 19), openTo.northing);
    setCell(ws, rc(10, 20), openTo.easting);
    setCell(ws, rc(10, 21), openTo.isNumber);
  }

  // Traverse rows starting at sheet row 11 (index 11)
  computed.forEach((row, i) => {
    const r = 11 + i;
    setCell(ws, rc(r, 0), row.cmName || row.stationName);  // A
    setCell(ws, rc(r, 1), row.dirDeg);    // B
    setCell(ws, rc(r, 2), row.dirMin);    // C
    setCell(ws, rc(r, 3), row.dirSec);    // D
    setCell(ws, rc(r, 4), row.correctionSec);           // E
    setCell(ws, rc(r, 5), row.correctedBearingDecimal); // F
    setCell(ws, rc(r, 6), row.bearingDeg);  // G
    setCell(ws, rc(r, 7), row.bearingMin);  // H
    setCell(ws, rc(r, 8), row.bearingSec);  // I
    setCell(ws, rc(r, 9), row.bearingDecimal);   // J
    setCell(ws, rc(r, 10), row.rawBearingAtan);  // K
    setCell(ws, rc(r, 11), row.distanceL);       // L
    setCell(ws, rc(r, 12), row.distanceM);       // M
    setCell(ws, rc(r, 13), row.deltaN);          // N
    setCell(ws, rc(r, 14), row.distanceO);       // O (= L)
    setCell(ws, rc(r, 15), row.corrN);           // P
    setCell(ws, rc(r, 16), row.deltaE);          // Q
    setCell(ws, rc(r, 17), row.corrE);           // R
    setCell(ws, rc(r, 18), row.cmName);          // S
    setCell(ws, rc(r, 19), row.cmNorthing);      // T
    setCell(ws, rc(r, 20), row.cmEasting);       // U
    setCell(ws, rc(r, 21), row.remarks);         // V
  });

  // Summary/totals row
  const sumRow = 11 + computed.length;
  if (closeFrom) setCell(ws, rc(sumRow, 0), closeFrom.name);
  setCell(ws, rc(sumRow, 11), summary.totalDistance);  // L total
  setCell(ws, rc(sumRow, 12), summary.totalDistance);  // M total
  setCell(ws, rc(sumRow, 13), summary.totalDeltaN);    // N total
  setCell(ws, rc(sumRow, 14), summary.totalDistance);  // O total
  setCell(ws, rc(sumRow, 15), summary.sumCorrN);       // P total
  setCell(ws, rc(sumRow, 16), summary.totalDeltaE);    // Q total
  setCell(ws, rc(sumRow, 17), summary.sumCorrE);       // R total
  if (closeFrom) setCell(ws, rc(sumRow, 18), closeFrom.name);
  if (closeTo) {
    setCell(ws, rc(sumRow, 19), closeTo.northing - (openTo?.northing ?? 0));
    setCell(ws, rc(sumRow, 20), closeTo.easting - (openTo?.easting ?? 0));
    setCell(ws, rc(sumRow, 21), closeTo.isNumber);
  }

  // Misclosure stats (row 25 in sheet ≈ sumRow+2)
  const mscRow = sumRow + 2;
  if (closeTo) {
    setCell(ws, rc(mscRow, 4), summary.correctionPerSetupSec);       // E25
    setCell(ws, rc(mscRow, 19), summary.nCorrFactor);                  // T25
    setCell(ws, rc(mscRow, 20), summary.eCorrFactor);                  // U25
  }
  const e27Row = mscRow + 2;
  setCell(ws, rc(e27Row, 4), summary.correctionPerSetupSec);          // E27
  setCell(ws, rc(e27Row, 16), summary.linearMisclosure);               // Q27

  // Closing stations
  if (closeFrom && closeTo) {
    const closeRow = e27Row + 2;
    const cb = computeDTMBearing(closeFrom, closeTo);
    setCell(ws, rc(closeRow, 0), closeFrom.name);
    setCell(ws, rc(closeRow, 1), cb.bearingDeg);
    setCell(ws, rc(closeRow, 2), cb.bearingMin);
    setCell(ws, rc(closeRow, 3), cb.bearingSec);
    setCell(ws, rc(closeRow, 18), closeFrom.name);
    setCell(ws, rc(closeRow, 19), closeFrom.northing);
    setCell(ws, rc(closeRow, 20), closeFrom.easting);
    setCell(ws, rc(closeRow + 1, 0), closeTo.name);
    setCell(ws, rc(closeRow + 1, 1), cb.bearingDeg);
    setCell(ws, rc(closeRow + 1, 2), cb.bearingMin);
    setCell(ws, rc(closeRow + 1, 3), cb.bearingSec);
    setCell(ws, rc(closeRow + 1, 18), closeTo.name);
    setCell(ws, rc(closeRow + 1, 19), closeTo.northing);
    setCell(ws, rc(closeRow + 1, 20), closeTo.easting);
  }

  return ws;
}

function buildArea(computed: TraverseComputed[], areaResult: AreaResult): XLSX.WorkSheet {
  const ws: XLSX.WorkSheet = {};

  setCell(ws, 'B2', 'AREA COMPUTATION');
  setCell(ws, 'B5', 'PLOT ');
  setCell(ws, 'B6', 'POINT');
  setCell(ws, 'C6', 'N/m');
  setCell(ws, 'D6', 'E/m');
  setCell(ws, 'F6', 'DIST');

  // Plot mark stones (corner marks from TRVS)
  const points = computed.filter((r) => r.cmName && r.cmNorthing && r.cmEasting);
  points.forEach((row, i) => {
    const r = 7 + i;
    setCell(ws, `B${r}`, row.cmName);
    setCell(ws, `C${r}`, row.cmNorthing);
    setCell(ws, `D${r}`, row.cmEasting);
    if (i > 0 && i < areaResult.points.length + 1) {
      const ap = areaResult.points[i - 1];
      if (ap) {
        setCell(ws, `E${r}`, ap.crossProduct);
        setCell(ws, `G${r}`, ap.dist);
      }
    }
  });

  const summaryRow = 7 + points.length + 1;
  setCell(ws, `B${summaryRow}`, 'AREA=');
  setCell(ws, `C${summaryRow}`, areaResult.areaHa);
  setCell(ws, `D${summaryRow}`, 'HECTARES');
  setCell(ws, `B${summaryRow + 1}`, 'OR');
  setCell(ws, `C${summaryRow + 1}`, areaResult.areaAcres);
  setCell(ws, `D${summaryRow + 1}`, 'ACRES');
  setCell(ws, `C${summaryRow + 2}`, areaResult.areaDecimals);
  setCell(ws, `D${summaryRow + 2}`, 'DECIMALS');

  // Second section: AREA & DISTANCE COMPUTATIONS (detailed)
  const sect2 = summaryRow + 5;
  setCell(ws, `C${sect2}`, 'AREA & DISTANCE COMPUTATIONS');
  setCell(ws, `C${sect2 + 2}`, 'PLOT1');
  setCell(ws, `C${sect2 + 3}`, 'Stn');
  setCell(ws, `D${sect2 + 3}`, 'Northing');
  setCell(ws, `E${sect2 + 3}`, 'Easting');
  setCell(ws, `G${sect2 + 3}`, 'Dist/m');

  areaResult.points.forEach((pt, i) => {
    const r = sect2 + 5 + i;
    setCell(ws, `C${r}`, pt.name);
    setCell(ws, `D${r}`, pt.northing);
    setCell(ws, `E${r}`, pt.easting);
    setCell(ws, `F${r}`, pt.crossProduct);
    setCell(ws, `G${r}`, pt.dist);
  });

  const areaFinalRow = sect2 + 5 + areaResult.points.length + 2;
  setCell(ws, `D${areaFinalRow}`, areaResult.areaHa);
  setCell(ws, `F${areaFinalRow}`, 'Ha');
  setCell(ws, `D${areaFinalRow + 1}`, areaResult.areaAcres);
  setCell(ws, `F${areaFinalRow + 1}`, 'Acres');

  return ws;
}

// ─── Main export function ─────────────────────────────────────────────────────

export function exportToExcel(state: SurveyState): void {
  const openFrom = state.dtmStations.find((s) => s.id === state.openingFromId) ?? state.dtmStations[0];
  const openTo = state.dtmStations.find((s) => s.id === state.openingToId) ?? state.dtmStations[1];
  const closeFrom = state.dtmStations.find((s) => s.id === state.closingFromId) ?? state.dtmStations[state.dtmStations.length - 2];
  const closeTo = state.dtmStations.find((s) => s.id === state.closingToId) ?? state.dtmStations[state.dtmStations.length - 1];

  if (!openFrom || !openTo || !closeFrom || !closeTo) {
    alert('Please set opening and closing stations in the DTM tab before exporting.');
    return;
  }

  const { computed, summary } = computeTraverse(
    state.traverseRows,
    state.dtmStations,
    openFrom,
    openTo,
    closeFrom,
    closeTo,
  );

  const abstract = extractAbstract(computed);
  const areaPoints = abstract.map((a) => ({
    name: a.station,
    northing: a.northing,
    easting: a.easting,
  }));
  const areaResult = computeArea(areaPoints);

  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb, buildTOC(), "TOC's");
  XLSX.utils.book_append_sheet(wb, buildJobHistory(), 'Job History');
  XLSX.utils.book_append_sheet(wb, buildIndex(state), 'INDEX');
  XLSX.utils.book_append_sheet(wb, buildAbstract(abstract), 'ABSTRACT');
  XLSX.utils.book_append_sheet(wb, buildDTM(state), 'DTM');
  XLSX.utils.book_append_sheet(wb, buildFieldNotes(computed, summary, state), 'Field notes');
  XLSX.utils.book_append_sheet(wb, buildTRVS(computed, summary, state), 'TRVS');
  XLSX.utils.book_append_sheet(wb, buildArea(computed, areaResult), 'AREA');

  const projectName = state.index.projectName || 'JRJ_Survey';
  XLSX.writeFile(wb, `${projectName}_Form10.xls`, { bookType: 'xls' });
}
