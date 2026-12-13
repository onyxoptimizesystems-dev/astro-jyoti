import { useMemo, useState } from 'react';
import type {
  LkDoorDir,
  LkMakaanAnswers,
  LkPlotShapeKind,
} from '@/services/api/modules/astrology';
import { parseCount, parseRooms, toggleCode } from '@/utils/lkMakaan';
import { useDebouncedValue } from './useDebouncedValue';

/** The house questionnaire's answers; typed fields are debounced before they reach the API. */
export function useLkMakaanAnswers() {
  const [door, setDoor] = useState<LkDoorDir | undefined>();
  const [corners, setCorners] = useState<number | undefined>();
  const [shape, setShape] = useState<LkPlotShapeKind>('regular');
  const [beamsText, setBeamsText] = useState('');
  const [roomsText, setRoomsText] = useState('');
  const [signs, setSigns] = useState<string[]>([]);
  const beamsTyped = useDebouncedValue(beamsText);
  const roomsTyped = useDebouncedValue(roomsText);

  const rooms = useMemo(() => parseRooms(roomsTyped), [roomsTyped]);
  const beams = parseCount(beamsTyped, 500);
  const answers: LkMakaanAnswers = useMemo(
    () => ({ door, corners, shape, beams, rooms: rooms.rooms, signs }),
    [door, corners, shape, beams, rooms, signs],
  );

  return {
    answers,
    door,
    setDoor: (d: LkDoorDir) => setDoor(cur => (cur === d ? undefined : d)),
    corners,
    setCorners: (n: number) => setCorners(cur => (cur === n ? undefined : n)),
    shape,
    setShape,
    beamsText,
    setBeamsText,
    beamsInvalid: beamsTyped.trim() !== '' && beams === undefined,
    roomsText,
    setRoomsText,
    roomsInvalid: rooms.invalid,
    signs,
    toggleSign: (code: string) => setSigns(s => toggleCode(s, code)),
  };
}

export type LkMakaanForm = ReturnType<typeof useLkMakaanAnswers>;
