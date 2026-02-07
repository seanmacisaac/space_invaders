import { useEffect, useRef, useState, RefObject } from "react";
import { GameEngine } from "../game/GameEngine";
import { GameUIState } from "../game/types";

export function useGameEngine(canvasRef: RefObject<HTMLCanvasElement | null>): GameUIState | null {
  const [uiState, setUIState] = useState<GameUIState | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas);
    engineRef.current = engine;

    engine.setUICallback((state) => {
      setUIState({ ...state });
    });

    engine.start();

    return () => {
      engine.stop();
      engineRef.current = null;
    };
  }, [canvasRef]);

  return uiState;
}
