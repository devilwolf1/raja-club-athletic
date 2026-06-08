import React, { createRef, useEffect, useMemo, useRef, useState } from "react";
import Draggable from "react-draggable";
import {
  ArrowUpRight,
  CircleDot,
  MessageSquare,
  MousePointer2,
  RotateCcw,
  Save,
  Shield,
  SlidersHorizontal,
  Square,
  Trash2,
} from "lucide-react";

import { getPlayers } from "../api";
import { formations } from "../data/formations";

const roleDefaults = {
  GK: { role: "Goalkeeper", duty: "Defend" },
  LB: { role: "Wing Back", duty: "Support" },
  RB: { role: "Wing Back", duty: "Support" },
  CB: { role: "Central Defender", duty: "Defend" },
  CDM: { role: "Anchor", duty: "Defend" },
  CM: { role: "Box To Box Midfielder", duty: "Support" },
  CAM: { role: "Advanced Playmaker", duty: "Attack" },
  LM: { role: "Wide Midfielder", duty: "Support" },
  RM: { role: "Wide Midfielder", duty: "Support" },
  LW: { role: "Inside Forward", duty: "Attack" },
  RW: { role: "Inside Forward", duty: "Attack" },
  ST: { role: "Advanced Forward", duty: "Attack" },
};

const roleOptions = [
  "Goalkeeper",
  "Sweeper Keeper",
  "Central Defender",
  "Ball Playing Defender",
  "Full Back",
  "Wing Back",
  "Inverted Wing Back",
  "Anchor",
  "Deep Lying Playmaker",
  "Ball Winning Midfielder",
  "Box To Box Midfielder",
  "Advanced Playmaker",
  "Wide Midfielder",
  "Winger",
  "Inside Forward",
  "Shadow Striker",
  "False Nine",
  "Target Forward",
  "Advanced Forward",
];

const dutyOptions = ["Defend", "Support", "Attack"];

const instructionOptions = [
  "Press more often",
  "Mark tighter",
  "Hold position",
  "Get further forward",
  "Stay wider",
  "Cut inside",
  "Roam from position",
  "Take more risks",
];

const phaseDefaults = {
  mentality: "Positive",
  inPossession: "Shorter passing",
  transition: "Counter-press",
  outOfPossession: "Higher press",
  width: 58,
  tempo: 64,
  line: 62,
  press: 72,
};

const tacticalTools = [
  { key: "move", label: "Move", icon: MousePointer2 },
  { key: "pass", label: "Pass", icon: ArrowUpRight },
  { key: "run", label: "Run", icon: ArrowUpRight },
  { key: "press", label: "Press", icon: Shield },
  { key: "zone", label: "Zone", icon: Square },
  { key: "note", label: "Note", icon: MessageSquare },
  { key: "ball", label: "Ball", icon: CircleDot },
];

const opponentShape = [
  { id: "o1", label: "GK", top: "10%", left: "50%" },
  { id: "o2", label: "LB", top: "25%", left: "22%" },
  { id: "o3", label: "CB", top: "23%", left: "40%" },
  { id: "o4", label: "CB", top: "23%", left: "60%" },
  { id: "o5", label: "RB", top: "25%", left: "78%" },
  { id: "o6", label: "LM", top: "44%", left: "20%" },
  { id: "o7", label: "CM", top: "42%", left: "42%" },
  { id: "o8", label: "CM", top: "42%", left: "58%" },
  { id: "o9", label: "RM", top: "44%", left: "80%" },
  { id: "o10", label: "ST", top: "62%", left: "43%" },
  { id: "o11", label: "ST", top: "62%", left: "57%" },
];

const matchPosition = (slot, player) => {
  const playerPosition = String(player.position_name || "").toUpperCase();
  if (playerPosition === slot) return true;
  if (slot === "LM" && playerPosition === "LW") return true;
  if (slot === "RM" && playerPosition === "RW") return true;
  if (slot === "ST" && ["ST", "CF"].includes(playerPosition)) return true;
  return false;
};

const buildLineup = (formationName, squad = []) => {
  const used = new Set();

  return formations[formationName].map((slot, index) => {
    const squadPlayer = squad.find((player) => !used.has(player.id) && matchPosition(slot.name, player));
    if (squadPlayer) used.add(squadPlayer.id);

    const role = roleDefaults[slot.name] || { role: slot.name, duty: "Support" };

    return {
      ...slot,
      number: index + 1,
      playerName: squadPlayer?.name || "",
      rating: squadPlayer?.rating || null,
      role: role.role,
      duty: role.duty,
      offset: { x: 0, y: 0 },
      instructions: [],
    };
  });
};

const TacticalBoard = () => {
  const [formation, setFormation] = useState("4-3-3");
  const [squad, setSquad] = useState([]);
  const [lineup, setLineup] = useState(() => buildLineup("4-3-3"));
  const [selectedId, setSelectedId] = useState(1);
  const [phase, setPhase] = useState(phaseDefaults);
  const [activeTool, setActiveTool] = useState("move");
  const [drawingStart, setDrawingStart] = useState(null);
  const [drawingPoint, setDrawingPoint] = useState(null);
  const [annotations, setAnnotations] = useState([]);
  const [noteText, setNoteText] = useState("Press trigger");
  const [ball, setBall] = useState({ top: 50, left: 50, offset: { x: 0, y: 0 } });
  const [showOpposition, setShowOpposition] = useState(true);
  const refs = useRef({});
  const pitchRef = useRef(null);
  const ballRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    getPlayers()
      .then((res) => {
        if (cancelled) return;
        const nextSquad = res.data || [];
        setSquad(nextSquad);
        setLineup(buildLineup("4-3-3", nextSquad));
      })
      .catch(() => {
        if (!cancelled) setSquad([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedPlayer = useMemo(
    () => lineup.find((player) => player.id === selectedId) || lineup[0],
    [lineup, selectedId]
  );

  const setFormationPreset = (nextFormation) => {
    setFormation(nextFormation);
    setSelectedId(1);
    setLineup(buildLineup(nextFormation, squad));
  };

  const resetBoard = () => {
    setPhase(phaseDefaults);
    setLineup(buildLineup(formation, squad));
    setSelectedId(1);
    setActiveTool("move");
    setDrawingStart(null);
    setAnnotations([]);
    setBall({ top: 50, left: 50, offset: { x: 0, y: 0 } });
  };

  const updateSelected = (patch) => {
    setLineup((current) =>
      current.map((player) => (player.id === selectedPlayer.id ? { ...player, ...patch } : player))
    );
  };

  const toggleInstruction = (instruction) => {
    const current = selectedPlayer.instructions || [];
    const next = current.includes(instruction)
      ? current.filter((item) => item !== instruction)
      : [...current, instruction];
    updateSelected({ instructions: next });
  };

  const getNodeRef = (id) => {
    if (!refs.current[id]) refs.current[id] = createRef();
    return refs.current[id];
  };

  const getPitchPoint = (event) => {
    const rect = pitchRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return {
      x: Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100)),
    };
  };

  const addLineAnnotation = (type, start, end) => {
    setAnnotations((current) => [
      ...current,
      {
        id: `${type}-${Date.now()}`,
        type,
        start,
        end,
      },
    ]);
  };

  const handlePitchPointerDown = (event) => {
    if (event.target.closest("button, input, select, textarea")) return;
    const point = getPitchPoint(event);
    if (!point) return;

    if (activeTool === "move") return;

    if (activeTool === "ball") {
      setBall({ top: point.y, left: point.x, offset: { x: 0, y: 0 } });
      return;
    }

    if (activeTool === "zone") {
      setAnnotations((current) => [
        ...current,
        {
          id: `zone-${Date.now()}`,
          type: "zone",
          x: Math.max(3, point.x - 13),
          y: Math.max(3, point.y - 8),
          width: 26,
          height: 16,
        },
      ]);
      return;
    }

    if (activeTool === "note") {
      setAnnotations((current) => [
        ...current,
        {
          id: `note-${Date.now()}`,
          type: "note",
          x: point.x,
          y: point.y,
          text: noteText.trim() || "Tactical note",
        },
      ]);
      return;
    }

    if (["pass", "run", "press"].includes(activeTool)) {
      event.preventDefault();
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setDrawingStart(point);
      setDrawingPoint(point);
    }
  };

  const handlePitchPointerMove = (event) => {
    if (!drawingStart || !["pass", "run", "press"].includes(activeTool)) return;
    const point = getPitchPoint(event);
    if (!point) return;
    setDrawingPoint(point);
  };

  const handlePitchPointerUp = () => {
    if (!drawingStart || !drawingPoint) return;
    addLineAnnotation(activeTool, drawingStart, drawingPoint);
    setDrawingStart(null);
    setDrawingPoint(null);
  };

  const removeAnnotation = (id) => {
    setAnnotations((current) => current.filter((item) => item.id !== id));
  };

  return (
    <div className="tactics-pro">
      <div className="tactics-pro__toolbar">
        <div>
          <p className="tactics-pro__eyebrow">Match model</p>
          <h3>Professional tactical board</h3>
        </div>
        <div className="tactics-pro__actions">
          <div className="tactics-pro__segments" aria-label="Formation selector">
            {Object.keys(formations).map((item) => (
              <button
                key={item}
                type="button"
                className={formation === item ? "is-active" : ""}
                onClick={() => setFormationPreset(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <button type="button" className="tactics-pro__icon-btn" onClick={resetBoard} title="Reset board">
            <RotateCcw size={17} />
            Reset
          </button>
          <button type="button" className="tactics-pro__save" title="Save tactical setup">
            <Save size={17} />
            Save
          </button>
        </div>
      </div>

      <div className="tactics-pro__toolbox">
        <div className="tactics-pro__tool-buttons" aria-label="Tactical tools">
          {tacticalTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.key}
                type="button"
                className={activeTool === tool.key ? "is-active" : ""}
                onClick={() => {
                  setActiveTool(tool.key);
                  setDrawingStart(null);
                }}
                title={`${tool.label} tool`}
              >
                <Icon size={16} />
                {tool.label}
              </button>
            );
          })}
        </div>
        <label className="tactics-pro__note-input">
          Note text
          <input value={noteText} onChange={(event) => setNoteText(event.target.value)} />
        </label>
        <button
          type="button"
          className={showOpposition ? "tactics-pro__icon-btn is-active" : "tactics-pro__icon-btn"}
          onClick={() => setShowOpposition((value) => !value)}
          title="Toggle opposition shape"
        >
          <Shield size={17} />
          Opponent
        </button>
        <button
          type="button"
          className="tactics-pro__icon-btn"
          onClick={() => {
            setAnnotations([]);
            setDrawingStart(null);
          }}
          title="Clear tactical drawings"
        >
          <Trash2 size={17} />
          Clear
        </button>
        <div className="tactics-pro__tool-hint">
          {activeTool === "move"
            ? "Drag player cards freely. Select a card to edit role and instructions."
            : ["pass", "run", "press"].includes(activeTool) && drawingStart
            ? "Release to place the tactical line."
            : "Drag players anytime, or click open pitch space to place this tactical tool."}
        </div>
      </div>

      <div className="tactics-pro__phase-bar">
        <label>
          Mentality
          <select value={phase.mentality} onChange={(event) => setPhase({ ...phase, mentality: event.target.value })}>
            <option>Balanced</option>
            <option>Positive</option>
            <option>Attacking</option>
            <option>Cautious</option>
            <option>Defensive</option>
          </select>
        </label>
        <label>
          In possession
          <select
            value={phase.inPossession}
            onChange={(event) => setPhase({ ...phase, inPossession: event.target.value })}
          >
            <option>Shorter passing</option>
            <option>Play from the back</option>
            <option>Direct wide play</option>
            <option>Work ball into box</option>
          </select>
        </label>
        <label>
          Transition
          <select value={phase.transition} onChange={(event) => setPhase({ ...phase, transition: event.target.value })}>
            <option>Counter-press</option>
            <option>Regroup</option>
            <option>Counter</option>
            <option>Hold shape</option>
          </select>
        </label>
        <label>
          Out of possession
          <select
            value={phase.outOfPossession}
            onChange={(event) => setPhase({ ...phase, outOfPossession: event.target.value })}
          >
            <option>Higher press</option>
            <option>Mid block</option>
            <option>Low block</option>
            <option>Trap outside</option>
          </select>
        </label>
      </div>

      <div className="tactics-pro__workspace">
        <div className="tactics-pro__pitch-shell">
          <div
            ref={pitchRef}
            className={`tactics-pro__pitch tactics-pro__pitch--tool-${activeTool}`}
            onPointerDown={handlePitchPointerDown}
            onPointerMove={handlePitchPointerMove}
            onPointerUp={handlePitchPointerUp}
          >
            <div className="pitch-zone pitch-zone--left">Left flank</div>
            <div className="pitch-zone pitch-zone--half-left">Half-space</div>
            <div className="pitch-zone pitch-zone--center">Central lane</div>
            <div className="pitch-zone pitch-zone--half-right">Half-space</div>
            <div className="pitch-zone pitch-zone--right">Right flank</div>
            <div className="pitch-third pitch-third--def">Defensive third</div>
            <div className="pitch-third pitch-third--mid">Middle third</div>
            <div className="pitch-third pitch-third--att">Final third</div>
            <div className="pitch-mark pitch-mark--halfway" />
            <div className="pitch-mark pitch-mark--center-circle" />
            <div className="pitch-mark pitch-mark--center-spot" />
            <div className="pitch-mark pitch-mark--box-top" />
            <div className="pitch-mark pitch-mark--box-bottom" />
            <div className="pitch-mark pitch-mark--six-top" />
            <div className="pitch-mark pitch-mark--six-bottom" />
            <div className="pitch-goal pitch-goal--top" />
            <div className="pitch-goal pitch-goal--bottom" />
            <svg className="tactics-pro__routes" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <marker id="pass-arrow" markerWidth="8" markerHeight="8" refX="6.5" refY="3.5" orient="auto">
                  <path d="M0,0 L7,3.5 L0,7 Z" className="route-marker route-marker--pass" />
                </marker>
                <marker id="run-arrow" markerWidth="8" markerHeight="8" refX="6.5" refY="3.5" orient="auto">
                  <path d="M0,0 L7,3.5 L0,7 Z" className="route-marker route-marker--run" />
                </marker>
                <marker id="press-arrow" markerWidth="8" markerHeight="8" refX="6.5" refY="3.5" orient="auto">
                  <path d="M0,0 L7,3.5 L0,7 Z" className="route-marker route-marker--press" />
                </marker>
              </defs>
              <path d="M50 84 C48 68, 47 52, 50 35" />
              <path d="M23 72 C20 53, 20 35, 25 17" />
              <path d="M77 72 C80 53, 80 35, 75 17" />
              <path d="M39 58 C34 44, 31 34, 24 22" />
              <path d="M61 58 C66 44, 69 34, 76 22" />
              {annotations
                .filter((item) => item.type !== "note")
                .map((item) => {
                  if (item.type === "zone") {
                    return (
                      <rect
                        key={item.id}
                        className="tactical-drawing tactical-drawing--zone"
                        x={item.x}
                        y={item.y}
                        width={item.width}
                        height={item.height}
                        rx="2"
                      />
                    );
                  }

                  const marker = item.type === "run" ? "run-arrow" : item.type === "press" ? "press-arrow" : "pass-arrow";
                  const midX = (item.start.x + item.end.x) / 2;
                  const midY = Math.min(item.start.y, item.end.y) - 7;
                  const path =
                    item.type === "run"
                      ? `M ${item.start.x} ${item.start.y} C ${midX} ${midY}, ${midX} ${midY}, ${item.end.x} ${item.end.y}`
                      : `M ${item.start.x} ${item.start.y} L ${item.end.x} ${item.end.y}`;

                  return (
                    <path
                      key={item.id}
                      className={`tactical-drawing tactical-drawing--${item.type}`}
                      d={path}
                      markerEnd={`url(#${marker})`}
                    />
                  );
                })}
              {drawingStart && <circle className="tactical-drawing-start" cx={drawingStart.x} cy={drawingStart.y} r="1.6" />}
              {drawingStart && drawingPoint && ["pass", "run", "press"].includes(activeTool) && (
                <path
                  className={`tactical-drawing tactical-drawing--${activeTool}`}
                  d={`M ${drawingStart.x} ${drawingStart.y} L ${drawingPoint.x} ${drawingPoint.y}`}
                  markerEnd={`url(#${activeTool === "run" ? "run-arrow" : activeTool === "press" ? "press-arrow" : "pass-arrow"})`}
                />
              )}
            </svg>

            {showOpposition &&
              opponentShape.map((opponent) => (
                <button
                  key={opponent.id}
                  type="button"
                  className="opponent-token"
                  style={{ top: opponent.top, left: opponent.left }}
                  onClick={(event) => event.stopPropagation()}
                >
                  {opponent.label}
                </button>
              ))}

            {annotations
              .filter((item) => item.type === "note")
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="tactical-note"
                  style={{ top: `${item.y}%`, left: `${item.x}%` }}
                  onClick={(event) => {
                    event.stopPropagation();
                    removeAnnotation(item.id);
                  }}
                  title="Click to remove note"
                >
                  {item.text}
                </button>
              ))}

            <Draggable
              nodeRef={ballRef}
              bounds="parent"
              position={ball.offset}
              onDrag={(_, data) => setBall((current) => ({ ...current, offset: { x: data.x, y: data.y } }))}
              disabled={activeTool !== "move" && activeTool !== "ball"}
            >
              <button
                ref={ballRef}
                type="button"
                className="tactical-ball"
                style={{ top: `${ball.top}%`, left: `${ball.left}%` }}
                onClick={(event) => event.stopPropagation()}
                title="Drag ball or use Ball tool then click pitch"
              />
            </Draggable>

            {lineup.map((player) => {
              const nodeRef = getNodeRef(player.id);
              return (
                <Draggable
                  key={player.id}
                  nodeRef={nodeRef}
                  bounds="parent"
                  position={player.offset}
                  onDrag={(_, data) => {
                    setLineup((current) =>
                      current.map((item) =>
                        item.id === player.id ? { ...item, offset: { x: data.x, y: data.y } } : item
                      )
                    );
                  }}
                >
                  <button
                    ref={nodeRef}
                    type="button"
                    className={`tactical-token ${selectedId === player.id ? "is-selected" : ""}`}
                    style={{ top: player.top, left: player.left }}
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedId(player.id);
                    }}
                    draggable={false}
                  >
                    <span className="tactical-token__number">{player.number}</span>
                    <span className="tactical-token__main">
                      <strong>{player.name}</strong>
                      <span>{player.playerName || "Unassigned"}</span>
                    </span>
                    <span className={`tactical-token__duty tactical-token__duty--${player.duty.toLowerCase()}`}>
                      {player.duty[0]}
                    </span>
                  </button>
                </Draggable>
              );
            })}
          </div>
        </div>

        <aside className="tactics-pro__side-panel">
          <div className="tactics-pro__side-header">
            <div>
              <p className="tactics-pro__eyebrow">Selected player</p>
              <h4>{selectedPlayer?.playerName || selectedPlayer?.name}</h4>
            </div>
            <span>{selectedPlayer?.rating ? Number(selectedPlayer.rating).toFixed(1) : "N/A"}</span>
          </div>

          <label className="tactics-pro__field">
            Player name
            <input
              value={selectedPlayer?.playerName || ""}
              placeholder="Assign squad player"
              onChange={(event) => updateSelected({ playerName: event.target.value })}
            />
          </label>

          <label className="tactics-pro__field">
            Role
            <select value={selectedPlayer?.role || ""} onChange={(event) => updateSelected({ role: event.target.value })}>
              {roleOptions.map((role) => (
                <option key={role}>{role}</option>
              ))}
            </select>
          </label>

          <div className="tactics-pro__duty-row">
            {dutyOptions.map((duty) => (
              <button
                key={duty}
                type="button"
                className={selectedPlayer?.duty === duty ? "is-active" : ""}
                onClick={() => updateSelected({ duty })}
              >
                {duty}
              </button>
            ))}
          </div>

          <div className="tactics-pro__instructions">
            <div className="tactics-pro__mini-title">
              <SlidersHorizontal size={16} />
              Player instructions
            </div>
            {instructionOptions.map((instruction) => (
              <label key={instruction}>
                <input
                  type="checkbox"
                  checked={(selectedPlayer?.instructions || []).includes(instruction)}
                  onChange={() => toggleInstruction(instruction)}
                />
                {instruction}
              </label>
            ))}
          </div>
        </aside>
      </div>

      <div className="tactics-pro__team-bars">
        {[
          ["Width", "width"],
          ["Tempo", "tempo"],
          ["Defensive line", "line"],
          ["Press", "press"],
        ].map(([label, key]) => (
          <label key={key}>
            <span>{label}</span>
            <input
              type="range"
              min="0"
              max="100"
              value={phase[key]}
              onChange={(event) => setPhase({ ...phase, [key]: Number(event.target.value) })}
            />
            <strong>{phase[key]}</strong>
          </label>
        ))}
      </div>
    </div>
  );
};

export default TacticalBoard;
