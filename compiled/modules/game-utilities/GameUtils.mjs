import { HashSet } from "../../utils-ts/modules/HashSet.mjs";
export class GameUtils {
    static frameCount = 0;
    static reachableNodes(startNode, neighbors, hashFunction) {
        const visited = new HashSet([startNode], hashFunction);
        const boundary = [startNode];
        while (boundary.length !== 0) {
            const node = boundary.pop();
            for (const neighbor of neighbors(node)) {
                if (!visited.has(neighbor)) {
                    boundary.push(neighbor);
                }
                visited.add(neighbor);
            }
            visited.add(node);
        }
        return [...visited];
    }
    static round(num, precision) {
        return precision * Math.floor(num / precision);
    }
}
//# sourceMappingURL=GameUtils.mjs.map