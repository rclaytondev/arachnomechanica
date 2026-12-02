import "./Initializer.mjs";
import { DevMode } from "../dev/DevMode.mjs";
import { Main } from "../Main.mjs";
import { RoomEditor } from "../dev/RoomEditor.mjs";
import { Room } from "../level-generator/Room.mjs";
import { WorldPart } from "../world-generator/WorldPart.mjs";
import { Tiles } from "../game-engine/world/Tiles.mjs";
import { Grid } from "../../utils-ts/modules/Grid.mjs";
Main.screen = new RoomEditor(new Room("editor-room", "editor-room", new WorldPart(new Tiles(), []), new Grid("none"), () => true, [], []));
DevMode.initializeEditor();
//# sourceMappingURL=EditorInitializer.mjs.map