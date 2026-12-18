import GenericBox from "../GenericBox";
import type { ProjectCommitsItem, ProjectItem } from "../../models/api/Project";
import type { IconInfo } from "../../models/IconInfo";
import { useState } from "react";
import type { Button } from "../../models/Button";
import { toTitleCase } from "../../utils";

interface ProjectItemFormProps
{
    item: ProjectItem
    commits: ProjectCommitsItem | null
    folder: string
    setPreview: (image: string) => void
}

export default function ProjectBox({ item, setPreview, folder, commits }: ProjectItemFormProps)
{
    const [showInfo, setShowInfo] = useState(false);

    let highlight: IconInfo | undefined = undefined;
    if (commits && commits.lastCommitMessage !== null)
        highlight = { icon: "update", alt: commits.lastCommitMessage, label: new Date(commits.lastCommitDate).toISOString().slice(0, 10) };
    else if (item.metadata?.end) {
        highlight = { icon: "update", label: item.metadata.end };
    }

    const buttons: Button[] = [{
        color: "Default",
        label: "info",
        labelType: "GoogleIcon",
        type: "Custom",
        action: () => { setShowInfo(x => !x) }
    }, ...item.links.map((x): Button => {
        let label;
        switch (x.type)
        {
            case "SourceCode": label = "github.svg"; break;
            case "Website": label = "language"; break;
            case "Demo": label = "language"; break;
            case "Discord": label = "discord.svg"; break;
            case "Stoat": label = "stoat.svg"; break;
            case "Documentation": label = "code"; break;
            default: label = ""; break;
        }
        return (
        { 
            type: "LinkExternal",
            link: x.content,
            label: label,
            labelType: [ "SourceCode", "Discord", "Stoat" ].includes(x.type) ? "LocalIcon" : "GoogleIcon",
            color: "Default"
        })
    })]

    if (showInfo) {
        let team;
        if (item.github.startsWith("Astylodon")) team = "Astylodon";
        else if (item.github.startsWith("Katsis")) team = "Katsis";
        else team = "Personal";

        return <GenericBox name={item.name} subtitle={item.description} nsfw={item.nsfw}
                icons={[{
                    icon: "smart_toy",
                    label: toTitleCase(item.ai),
                    alt: "AI Use"
                }, {
                    icon: "group",
                    label: team,
                    alt: "Team"
                }]}
                buttons={buttons}
                highlight={highlight}
            ></GenericBox>
    }

    return <GenericBox name={item.name} subtitle={item.description} nsfw={item.nsfw}
    image={item.images.length > 0 ? `/data/img/${folder}/${item.images[0].name}` : undefined}
    onClick={() => setPreview(`/data/img/${folder}/${item.images[0].name}`)}
            buttons={buttons}
            highlight={highlight}
        ></GenericBox>
};