import { useCallback, useEffect, useReducer } from "react";
import { ALL_KEYS, ensureLoaded, getState, refresh, subscribe } from "@/lib/examStore";

/**
 * بيانات التطبيق المشتركة: تُحمّل كل قائمة مرة واحدة وتُشارك بين كل الصفحات،
 * لذلك التنقل بين الصفحات لا يستهلك أي طلب جديد.
 * keys: القوائم التي تحتاجها الصفحة فقط.
 */
export default function useExamData(keys = ALL_KEYS) {
  const [, bump] = useReducer((count) => count + 1, 0);
  const keyList = keys.join(",");

  useEffect(() => {
    const unsubscribe = subscribe(bump);
    ensureLoaded(keyList.split(","));
    return unsubscribe;
  }, [keyList]);

  const reload = useCallback((subset) => refresh(subset || keyList.split(",")), [keyList]);

  const state = getState();
  const loading = keyList.split(",").some((key) => !state.loaded[key]);

  return { ...state.data, loading, error: state.error, reload };
}