import GenericBox from "../GenericBox";
import type { OCItem } from "../../models/api/OC";
import { useState } from "react";
import type { Button } from "../../models/Button";
import { isNsfw } from "../../utils";
import type { ImageGroupModalInfo } from "../../components/modal/ImageGroupModalForm";
import { useApi } from "../../api/useApi";

interface OCItemFormProps
{
    artists: { [id: string] : string; }
    item: OCItem,
    setPreview: (images: ImageGroupModalInfo) => void
}

export default function OCBox({ item, setPreview, artists }: OCItemFormProps)
{
    const api = useApi();
    const [tabShown, setTabShown] = useState(0);

    const category = item.images!.find(x => x.default)!;
    const image = category?.images?.find(x => x.default)!;

    const nsfw = isNsfw();

    let buttons: Button[] = [
        {
            color: "Default",
            label: "info",
            labelType: "GoogleIcon",
            type: "Custom",
            action: () => { setTabShown(x => x !== 1 ? 1 : 0) }
        },
        {
            color: "Default",
            label: "image",
            labelType: "GoogleIcon",
            type: "Custom",
            action: () => { setTabShown(x => x !== 2 ? 2 : 0) }
        },
        {
            color: "Default",
            label: "joystick",
            labelType: "GoogleIcon",
            type: "Custom",
            action: () => { setTabShown(x => x !== 3 ? 3 : 0) },
            disabled: item.metadata.media!.length === 0
        }
    ];

    const highlight = {
        icon: "globe",
        label: item.metadata.location
    };
    
    if (tabShown === 1) {
        return <GenericBox name={item.name} subtitle={item.subtitle} nsfw={false}
            icons={[{
                icon: "badge",
                alt: "Full name",
                label: item.full
            }, {
                icon: "height",
                alt: item.name === "Fish" ? "Size" : "Height",
                label: item.metadata.height === null ? "???" : ((item.metadata.height! / 100).toFixed(2) + "m")
            }, {
                icon: "transgender",
                alt: "Gender",
                label: item.metadata.gender
            }, {
                icon: "explicit",
                alt: "Sexual orientation",
                label: item.metadata.orientation!
            }, {
                icon: "person",
                alt: "Species",
                label: item.metadata.species
            }/*, {
                icon: "joystick",
                alt: "Hobbies",
                label: item.metadata.hobbies?.join(", ") ?? ""
            }, {
                icon: "calendar_today",
                alt: "Dates",
                label: item.metadata.birth === null ? "" : item.metadata.birth + " – " + (item.metadata.death ?? "")
            }*/, {
                icon: "visibility",
                alt: "Oculus power",
                label: item.metadata.power ?? ""
            }]}
            buttons={buttons}
            highlight={highlight}
        ></GenericBox>
    }
    if (tabShown === 2) {
        return <GenericBox name={item.name} subtitle={item.subtitle} nsfw={false}
            custom={<div className="is-flex flex-center-hor">
                {
                    item.images!.filter(x => !x.hide && (nsfw !== "FullSFW" || !x.images.find(x => x.default)!.nsfw))
                    .sort((a, b) => new Date(b.date ?? "1970-01-01").getTime() - new Date(a.date ?? "1970-01-01").getTime())
                    .map(x => {
                        const def = x.images.find(x => x.default)!;
                        const isBlurry = nsfw === "SFW" && def.nsfw;

                        if (isBlurry) {
                            return <div className="card-img gallery-img">
                                <img src={`/data/previews/ocs/${item.metadata.folder}/${def.link}`} className="blur" />
                            </div>
                        }
                        if (def.link.endsWith("mp4")) {
                            return <div className="card-img gallery-img">
                                <video src={`/data/previews/ocs/${item.metadata.folder}/${def.link}`}
                                onClick={() => setPreview({
                                    data: x.images.filter(x => nsfw !== "FullSFW" || !x.nsfw).map(x => ({ image: `/data/img/ocs/${item.metadata.folder}/${x.link}`, nsfw: x.nsfw })),
                                    creditName: Array.isArray(x.artist) ? x.artist.join(", ") : x.artist,
                                    creditUrl: Array.isArray(x.artist) ? undefined : artists[x.artist]
                                })} />
                            </div>
                        }
                        return <div className="card-img gallery-img">
                            <img src={`/data/previews/ocs/${item.metadata.folder}/${def.link}`} className={category?.type === "pixel" ? "pixel" : ""}
                            onClick={() => setPreview({
                                data: x.images.filter(x => nsfw !== "FullSFW" || !x.nsfw).map(x => ({ image: `/data/img/ocs/${item.metadata.folder}/${x.link}`, nsfw: x.nsfw })),
                                creditName: Array.isArray(x.artist) ? x.artist.join(", ") : x.artist,
                                creditUrl: Array.isArray(x.artist) ? undefined : artists[x.artist]
                            })} />
                        </div>
                    })
                }
            </div>}
            buttons={buttons}
            highlight={highlight}
        ></GenericBox>
    }
    if (tabShown === 3) {
        return <GenericBox name={item.name} subtitle={item.subtitle} nsfw={false}
            custom={<div className="is-flex flex-center-hor">
                {
                    item.metadata.media!.filter(x => nsfw !== "FullSFW" || !x.nsfw)
                    .map(x => {
                        const isBlurry = nsfw === "SFW" && x.nsfw;

                        if (isBlurry) {
                            return <div className="card-img gallery-img">
                                <img src={x.image} className="blur" />
                            </div>
                        }
                        return <div className="card-img gallery-img">
                            <img src={x.image} />
                        </div>
                    })
                }
            </div>}
            buttons={buttons}
            highlight={highlight}
        ></GenericBox>
    }

    return <GenericBox name={item.name} subtitle={item.subtitle} image={category ? `/data/previews/ocs/${item.metadata.folder}/${image.link}` : undefined} nsfw={image?.nsfw ?? false}
            imageCssModifiers={`top ${category?.type === "pixel" ? "pixel" : ""}`}
            onClick={() => {
                if (item.name == "Fish") api.unlockAchievement("OC_FISH");
                setPreview({
                    data: category.images.filter(x => nsfw !== "FullSFW" || !x.nsfw).map(x => ({ image: `/data/img/ocs/${item.metadata.folder}/${x.link}`, nsfw: x.nsfw })),
                    creditName: Array.isArray(category.artist) ? category.artist.join(", ") : category.artist,
                    creditUrl: Array.isArray(category.artist) ? undefined : artists[category.artist]
                })
            }}
            buttons={buttons}
            highlight={highlight}
        ></GenericBox>
};