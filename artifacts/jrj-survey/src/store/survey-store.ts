/**
 * Global survey state — a simple React context + useReducer store.
 * All computed values are derived on demand (not stored), keeping
 * raw input as the single source of truth.
 */

import { createContext, useContext, useReducer, type Dispatch } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { SurveyState, DTMStation, TraverseRow, IndexSettings } from '../types/survey';
import { DEFAULT_INDEX } from '../types/survey';

// ─── Initial state ────────────────────────────────────────────────────────────

function makeId() {
  return uuidv4();
}

const initialDTM: DTMStation[] = [
  { id: 'dtm-1', name: 'Cm1', northing: 140792.76, easting: 364922.15, isNumber: 'I/s No.' },
  { id: 'dtm-2', name: 'Cm2', northing: 140778.85, easting: 363970.53, isNumber: 'I/s No.' },
  { id: 'dtm-3', name: 'Cm3', northing: 141456.32, easting: 363862.81, isNumber: 'I/s No.' },
  { id: 'dtm-4', name: 'cm75', northing: 143571.19, easting: 362131.82, isNumber: 'I/s No.' },
  { id: 'dtm-5', name: 'cm74', northing: 143569.35, easting: 361634.81, isNumber: 'I/s No.' },
  { id: 'dtm-6', name: 'cm79', northing: 143206.69, easting: 361650.79, isNumber: 'I/s No.' },
];

const initialTraverse: TraverseRow[] = [
  { id: makeId(), dirDeg: 334, dirMin: 30, dirSec: 46, cmName: 'cm51', cmNorthing: 143587.19, cmEasting: 362847.18, remarks: '' },
  { id: makeId(), dirDeg: 176, dirMin: 44, dirSec: 32, cmName: 'cm50', cmNorthing: 142845.12, cmEasting: 362889.44, remarks: '' },
  { id: makeId(), dirDeg: 181, dirMin: 56, dirSec: 57, cmName: 'cm49', cmNorthing: 142521.76, cmEasting: 362878.44, remarks: '' },
  { id: makeId(), dirDeg: 64,  dirMin: 59, dirSec: 55, cmName: 'cm47', cmNorthing: 142850.73, cmEasting: 363583.93, remarks: '' },
  { id: makeId(), dirDeg: 271, dirMin: 3,  dirSec: 23, cmName: 'cm84', cmNorthing: 142871.06, cmEasting: 362486.03, remarks: '' },
  { id: makeId(), dirDeg: 265, dirMin: 58, dirSec: 4,  cmName: 'cm83', cmNorthing: 142847.28, cmEasting: 362148.29, remarks: '' },
  { id: makeId(), dirDeg: 182, dirMin: 0,  dirSec: 37, cmName: 'cm82', cmNorthing: 142861.10, cmEasting: 361681.52, remarks: '' },
  { id: makeId(), dirDeg: 85,  dirMin: 58, dirSec: 6,  cmName: 'cm78', cmNorthing: 143194.19, cmEasting: 362131.01, remarks: '' },
  { id: makeId(), dirDeg: 0,   dirMin: 22, dirSec: 50, cmName: 'cm77', cmNorthing: 143190.20, cmEasting: 362450.95, remarks: '' },
  { id: makeId(), dirDeg: 90,  dirMin: 22, dirSec: 45, cmName: 'cm76', cmNorthing: 143572.32, cmEasting: 362439.45, remarks: '' },
  { id: makeId(), dirDeg: 270, dirMin: 20, dirSec: 0,  cmName: 'cm75', cmNorthing: 143571.19, cmEasting: 362131.82, remarks: '' },
];

export const initialState: SurveyState = {
  index: { ...DEFAULT_INDEX },
  dtmStations: initialDTM,
  traverseRows: initialTraverse,
  openingFromId: 'dtm-1',   // Cm1
  openingToId: 'dtm-3',     // Cm3
  closingFromId: 'dtm-5',   // cm74
  closingToId: 'dtm-4',     // cm75
  startStationId: 'dtm-3',  // Cm3
};

// ─── Actions ───────────────────────────────────────────────────────────────────

export type Action =
  | { type: 'SET_INDEX'; payload: Partial<IndexSettings> }
  | { type: 'SET_DTM_STATIONS'; payload: DTMStation[] }
  | { type: 'ADD_DTM_STATION'; payload?: Partial<DTMStation> }
  | { type: 'UPDATE_DTM_STATION'; payload: { id: string; changes: Partial<DTMStation> } }
  | { type: 'DELETE_DTM_STATION'; payload: string }
  | { type: 'SET_TRAVERSE_ROWS'; payload: TraverseRow[] }
  | { type: 'ADD_TRAVERSE_ROW'; payload?: Partial<TraverseRow> }
  | { type: 'UPDATE_TRAVERSE_ROW'; payload: { id: string; changes: Partial<TraverseRow> } }
  | { type: 'DELETE_TRAVERSE_ROW'; payload: string }
  | { type: 'MOVE_TRAVERSE_ROW'; payload: { id: string; direction: 'up' | 'down' } }
  | { type: 'SET_OPENING_FROM'; payload: string }
  | { type: 'SET_OPENING_TO'; payload: string }
  | { type: 'SET_CLOSING_FROM'; payload: string }
  | { type: 'SET_CLOSING_TO'; payload: string }
  | { type: 'LOAD_STATE'; payload: SurveyState }
  | { type: 'RESET' };

// ─── Reducer ───────────────────────────────────────────────────────────────────

function reducer(state: SurveyState, action: Action): SurveyState {
  switch (action.type) {
    case 'SET_INDEX':
      return { ...state, index: { ...state.index, ...action.payload } };

    case 'SET_DTM_STATIONS':
      return { ...state, dtmStations: action.payload };

    case 'ADD_DTM_STATION': {
      const newStation: DTMStation = {
        id: makeId(),
        name: '',
        northing: 0,
        easting: 0,
        isNumber: 'I/s No.',
        ...action.payload,
      };
      return { ...state, dtmStations: [...state.dtmStations, newStation] };
    }

    case 'UPDATE_DTM_STATION':
      return {
        ...state,
        dtmStations: state.dtmStations.map((s) =>
          s.id === action.payload.id ? { ...s, ...action.payload.changes } : s,
        ),
      };

    case 'DELETE_DTM_STATION':
      return {
        ...state,
        dtmStations: state.dtmStations.filter((s) => s.id !== action.payload),
      };

    case 'SET_TRAVERSE_ROWS':
      return { ...state, traverseRows: action.payload };

    case 'ADD_TRAVERSE_ROW': {
      const newRow: TraverseRow = {
        id: makeId(),
        dirDeg: 0,
        dirMin: 0,
        dirSec: 0,
        cmName: '',
        cmNorthing: null,
        cmEasting: null,
        remarks: '',
        ...action.payload,
      };
      return { ...state, traverseRows: [...state.traverseRows, newRow] };
    }

    case 'UPDATE_TRAVERSE_ROW':
      return {
        ...state,
        traverseRows: state.traverseRows.map((r) =>
          r.id === action.payload.id ? { ...r, ...action.payload.changes } : r,
        ),
      };

    case 'DELETE_TRAVERSE_ROW':
      return {
        ...state,
        traverseRows: state.traverseRows.filter((r) => r.id !== action.payload),
      };

    case 'MOVE_TRAVERSE_ROW': {
      const idx = state.traverseRows.findIndex((r) => r.id === action.payload.id);
      if (idx === -1) return state;
      const newRows = [...state.traverseRows];
      const swapIdx = action.payload.direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= newRows.length) return state;
      [newRows[idx], newRows[swapIdx]] = [newRows[swapIdx], newRows[idx]];
      return { ...state, traverseRows: newRows };
    }

    case 'SET_OPENING_FROM':
      return { ...state, openingFromId: action.payload };
    case 'SET_OPENING_TO':
      return { ...state, openingToId: action.payload };
    case 'SET_CLOSING_FROM':
      return { ...state, closingFromId: action.payload };
    case 'SET_CLOSING_TO':
      return { ...state, closingToId: action.payload };

    case 'LOAD_STATE':
      return action.payload;

    case 'RESET':
      return initialState;

    default:
      return state;
  }
}

// ─── Context ───────────────────────────────────────────────────────────────────

export interface SurveyContextValue {
  state: SurveyState;
  dispatch: Dispatch<Action>;
}

import { createContext as _createContext } from 'react';

export const SurveyContext = createContext<SurveyContextValue | null>(null);

export function useSurvey(): SurveyContextValue {
  const ctx = useContext(SurveyContext);
  if (!ctx) throw new Error('useSurvey must be used inside SurveyProvider');
  return ctx;
}

// ─── Provider factory ─────────────────────────────────────────────────────────

export function useSurveyReducer() {
  return useReducer(reducer, initialState);
}

// ─── LocalStorage persistence ─────────────────────────────────────────────────

const LS_KEY = 'jrj_survey_state';

export function saveToStorage(state: SurveyState) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  } catch (_) {}
}

export function loadFromStorage(): SurveyState | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SurveyState;
  } catch (_) {
    return null;
  }
}
