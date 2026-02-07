import { useRef } from "react";
import "./App.css";
import { useGameEngine } from "./hooks/useGameEngine";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameState = useGameEngine(canvasRef);

  return (
    <div className="game-container">
      <canvas ref={canvasRef} className="game-canvas" width={672} height={768} />
      <div className="ui-overlay">
        {gameState && (
          <div
            style={{
              color: "#fff",
              fontFamily: "monospace",
              padding: "8px 16px",
              fontSize: "14px",
            }}
          >
            <span>SCORE: {gameState.score}</span>
            <span style={{ marginLeft: "40px" }}>LIVES: {gameState.lives}</span>
            <span style={{ marginLeft: "40px" }}>WAVE: {gameState.wave}</span>
          </div>
        )}
      </div>
    </div>
  );
}
