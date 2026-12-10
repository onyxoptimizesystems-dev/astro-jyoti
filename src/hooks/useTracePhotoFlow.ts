import { useState } from 'react';
import {
  Point,
  TraceSuggestResponse,
  useGetVastuPlanQuery,
  useGetVastuProjectQuery,
  useGetVastuTraceQuery,
  useRectifyVastuPhotoMutation,
  useSaveVastuTraceMutation,
  useSuggestVastuTraceMutation,
} from '@/services/api/modules/vastu';
import {
  draftToTrace,
  parsePlotSize,
  plotSizeFormFrom,
  PlotSizeForm,
} from '@/utils/trace';

export type TraceStep = 'corners' | 'trace';

/**
 * Trace over photo: tap 4 corners + plot size → rectify → AI suggestions →
 * save the trace (the server turns it into the plan model).
 */
export function useTracePhotoFlow(planId: string) {
  const plan = useGetVastuPlanQuery(planId);
  const project = useGetVastuProjectQuery(plan.data?.projectId ?? '', {
    skip: !plan.data,
  });
  // 409 until the photo has been straightened — that simply means "start with the corners".
  const trace = useGetVastuTraceQuery(planId);
  const [rectify, rectifyState] = useRectifyVastuPhotoMutation();
  const [suggest, suggestState] = useSuggestVastuTraceMutation();
  const [save, saveState] = useSaveVastuTraceMutation();

  const [chosenStep, setStep] = useState<TraceStep | null>(null);
  const [corners, setCorners] = useState<Point[]>([]);
  const [shown, setShown] = useState({ width: 0, height: 0 });
  const [sizeDraft, setSize] = useState<PlotSizeForm | null>(null);
  const [northDeg, setNorthDeg] = useState(0);
  const [suggestion, setSuggestion] = useState<TraceSuggestResponse | null>(
    null,
  );

  const size = sizeDraft ?? plotSizeFormFrom(project.data?.plotDimensions);
  const step: TraceStep = chosenStep ?? (trace.data ? 'trace' : 'corners');
  const plotSize = parsePlotSize(size);
  const canRectify = corners.length === 4 && !!plotSize && shown.width > 0;

  const tapCorner = (p: Point, frame: { width: number; height: number }) => {
    setShown(frame);
    setCorners(c => (c.length < 4 ? [...c, p] : c));
  };
  const undoCorner = () => setCorners(c => c.slice(0, -1));

  const submitCorners = async () => {
    if (!canRectify || !plotSize) return;
    try {
      await rectify({
        planId,
        imageWidth: shown.width,
        imageHeight: shown.height,
        corners,
        unit: size.unit,
        ...plotSize,
      }).unwrap();
      setSuggestion(null);
      setStep('trace');
    } catch {
      // shown by the screen
    }
  };

  const askAi = async (refresh = false) => {
    try {
      const res = await suggest({ planId, refresh }).unwrap();
      setSuggestion(res);
      if (res.draft.north?.source === 'drawing')
        setNorthDeg(res.draft.north.northAngleDeg);
    } catch {
      // shown by the screen
    }
  };

  /** Saves the AI draft as the trace; resolves true when the plan model was written. */
  const acceptSuggestion = async () => {
    if (!suggestion) return false;
    try {
      await save({
        planId,
        trace: draftToTrace(suggestion.draft, northDeg),
      }).unwrap();
      return true;
    } catch {
      return false;
    }
  };

  const restart = () => {
    setCorners([]);
    setSuggestion(null);
    setStep('corners');
  };

  return {
    plan,
    trace,
    step,
    corners,
    tapCorner,
    undoCorner,
    size,
    setSize,
    plotSize,
    canRectify,
    submitCorners,
    suggestion,
    askAi,
    northDeg,
    setNorthDeg,
    acceptSuggestion,
    restart,
    rectifyState,
    suggestState,
    saveState,
    error: rectifyState.error ?? suggestState.error ?? saveState.error,
  };
}
