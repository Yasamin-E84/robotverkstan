import {
  Trees,
  Snowflake,
  Sun,
  Candy,
  Zap,
  HandHelping,
  Crosshair,
  Blocks,
  Magnet,
  Goal,
  Box,
  CircleDot,
  Eraser,
  RectangleVertical,
  Plus,
  PawPrint,
  Glasses,
  Warehouse,
  Route,
  Trash2,
  Save,
  Settings,
  VolumeX,
  Volume2,
  Star,
  Flag,
  ChevronLeft,
  ChevronRight,
  Check,
  RotateCcw,
  Grid2X2,
  X,
  Lightbulb,
  Dices,
  Hand,
  Music,
  ArrowUp,
  ArrowBigUp,
  ArrowBigDown,
  ArrowBigLeft,
  ArrowBigRight,
  Bot,
  Shirt,
  Footprints,
  HandFist,
  Undo2,
  Play,
  Trophy,
  Map,
  HelpCircle,
  Heart,
} from "lucide";
const paths = {
  trees: Trees,
  snow: Snowflake,
  sun: Sun,
  candy: Candy,
  bolt: Zap,
  grab: HandHelping,
  shoot: Crosshair,
  blocks: Blocks,
  magnet: Magnet,
  goal: Goal,
  block: Box,
  ball: CircleDot,
  erase: Eraser,
  domino: RectangleVertical,
  plus: Plus,
  paw: PawPrint,
  glasses: Glasses,
  garage: Warehouse,
  route: Route,
  trash: Trash2,
  save: Save,
  gear: Settings,
  on: Volume2,
  off: VolumeX,
  star: Star,
  flag: Flag,
  left: ChevronLeft,
  right: ChevronRight,
  check: Check,
  redo: RotateCcw,
  grid: Grid2X2,
  x: X,
  bulb: Lightbulb,
  dice: Dices,
  hand: Hand,
  note: Music,
  jump: ArrowUp,
  up: ArrowBigUp,
  down: ArrowBigDown,
  west: ArrowBigLeft,
  east: ArrowBigRight,
  head: Bot,
  chest: Shirt,
  feet: Footprints,
  fist: HandFist,
  turn: Undo2,
  play: Play,
  trophy: Trophy,
  map: Map,
  help: HelpCircle,
  heart: Heart,
};
export function icon(name) {
  if (name === "logo")
    return '<svg viewBox="0 0 60 60" class="logo"><g stroke="#183752" stroke-width="3.4" stroke-linejoin="round"><path d="M30 18V7"/><circle fill="#ff7063" cx="30" cy="7" r="4.8"/><rect x="2" y="26" width="56" height="15" rx="6" fill="#7193af"/><rect x="7" y="15" width="46" height="37" rx="13" fill="#ffc339"/><rect x="13" y="22" width="34" height="23" rx="9" fill="#183752"/></g><path stroke="#69ffe4" stroke-width="4.6" stroke-linecap="round" d="M22 30v4m16-4v4"/><path d="M27 37q3 4 6 0" stroke="#69ffe4" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>';
  return (
    '<svg aria-hidden="true" class="ico ' +
    name +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round">' +
    paths[name]
      .map(
        ([k, a]) =>
          "<" +
          k +
          " " +
          Object.entries(a)
            .map(([key, v]) => key + '="' + v + '"')
            .join(" ") +
          "/>",
      )
      .join("") +
    "</svg>"
  );
}
