import { useState } from "react";
import { isNsfw, toTitleCase } from "../../utils";
import type { GameJamItem } from "../../models/api/Gamejam";
import type { Button } from "../../models/Button";
import GenericBox from "../GenericBox";

interface GameJamItemFormProps
{
    item: GameJamItem,
    loadGame: () => void
}

function prettifyDuration(h: number): string {
    h = Math.floor(h);
    const d = Math.floor(h / 24);

    if (h === 1) return "1 hour";
    if (d < 7) return `${h} hours`;
    return `${d} days`;
}

export function getOverallScore(item: GameJamItem): number | null {
    if (!item.rating || !item.rating.scores) return null;

    const entries = item.rating.entriesRated ?? item.rating.entries;
    if (!entries) return null;
    if ("Overall" in item.rating.scores)
    {
        const o = item.rating.scores["Overall"];
        if (!o || !o.rank) return null;
        return item.rating.scores["Overall"]!.rank! / entries;
    }
    return null;
}

export function getCssModifier(item: GameJamItem, previewGif: boolean): string {
    let pos = "";
    let comp = previewGif ? item.gifPosOverrides : item.imagePosOverrides;
    if (comp === "up") return "top";
    if (comp === "down") return "bottom";
    if (comp === "left") return "left";
    if (comp === "right") return "right";
    return "";
}

export default function GameJamBox({ item, loadGame }: GameJamItemFormProps)
{
    const [previewGif, setPreviewGif] = useState(false);
    const [showInfo, setShowInfo] = useState(false);

    let format = previewGif ? "webp" : (item.format ?? "jpg");
    let nsfwStatus = isNsfw();
    let hideNsfw = item.nsfw && nsfwStatus !== "NSFW";

    let pos = getCssModifier(item, previewGif)

    let buttons: Button[] = [];
    if (!hideNsfw)
    {
        if (item.sketch)
        {
            buttons.push({
                color: "Primary",
                label: "play_arrow",
                labelType: "GoogleIcon",
                type: "Custom",
                action: loadGame
            })
        }
        if (item.website)
        {
            buttons.push({
                color: "Default",
                label: "language",
                labelType: "GoogleIcon",
                type: "LinkExternal",
                link: item.website
            })
        }
        if (item.github)
        {
            buttons.push({
                color: "Default",
                label: "github.svg",
                labelType: "LocalIcon",
                type: "LinkExternal",
                link: item.github
            })
        }
        buttons.push({
            color: "Default",
            label: "info",
            labelType: "GoogleIcon",
            type: "Custom",
            action: () => { setShowInfo(x => !x) }
        })
    }

    if (showInfo) {
        let score = getOverallScore(item);
        
        return <GenericBox name={item.fullName} subtitle={item.subtitle ?? undefined} nsfw={item.nsfw}
                icons={[{
                    icon: "globe",
                    label: item.location.split(',').at(-1) ?? "",
                    alt: "Location"
                }, {
                    icon: "settings",
                    label: item.engine,
                    alt: "Engine"
                }, {
                    icon: "calendar_today",
                    label: item.date,
                    alt: "Date"
                }, {
                    icon: "location_on",
                    label: item.event,
                    alt: "Event"
                }, {
                    icon: "smart_toy",
                    label: toTitleCase(item.ai),
                    alt: "AI Use"
                }, {
                    icon: "feedback",
                    label: item.theme.join(", "),
                    alt: "Theme"
                }, {
                    icon: "group",
                    label: item.team.length.toString(),
                    alt: "Team size"
                }, {
                    icon: "leaderboard",
                    label: (score && (!item.rating!.entriesRated || item.rating!.entriesRated > 1)) ? ((score * 100).toFixed(1) + "%") : "",
                    alt: "Ranking"
                }]}
                highlight={{
                    icon: "timer",
                    label: prettifyDuration(item.duration),
                    alt: "Duration"
                }}
                buttons={buttons}
            ></GenericBox>
    }

    return <GenericBox name={item.fullName} subtitle={item.subtitle ?? undefined} image={item.name === null ? "/img/ComingSoon.png" : `/data/img/gamejam/${item.name}.${format}`} nsfw={item.nsfw} imageCssModifiers={pos}
            onMouseEnter={_ => { if (!hideNsfw) setPreviewGif(true); }}
            onMouseLeave={_ => { setPreviewGif(false) } }
            buttons={buttons}
            highlight={{
                icon: "timer",
                label: prettifyDuration(item.duration),
                alt: "Duration"
            }}
        ></GenericBox>
};