// SecondGame/regions.ts

export type Region = {
    id: string;
    name: string;
    centerPct: { x: number; y: number };  // % map location
    zoom: number;
  
    // Descriptive text
    desc: string;
    height: number;   // relative peak height (0.7 – 1.4)
  
    // PNG sprite (transparent background, from /public/Mountains)
    imgSrc: string;        // path to PNG
    imgScale?: number;     // optional scale multiplier (default 1.0)
    imgOffsetY?: number;   // optional Y offset in px
  
    // Optional colors for UI
    theme: {
      sky: string;
      far: string;
      mid: string;
      near: string;
      text: string;
    };
  };
  
  // ✅ Public asset paths
  // If the file is at: public/Mountains/___
  // Then the runtime URL is simply: "/Mountains/___"
  
  const P = {
    northfang:       "/Mountains/NorthFangPeaks.png",
    cragwatch:       "/Mountains/CragwatchRange.png",
    frostbloom:      "/Mountains/FrostbloomHills.png",
    rivermist:       "/Mountains/RivermistHighlands.png",
    skyglass:        "/Mountains/SkyglassOverlook.png",
    sunveil:         "/Mountains/SunveilEscarpment.png",
    thunderroot:     "/Mountains/Thunderrootbluffs.png",
    serpents:        "/Mountains/SerpentsBackRang.png",
  };
  
  export const REGIONS: Region[] = [
    {
      id: "northfang",
      name: "Northfang Peaks",
      centerPct: { x: 50, y: 7 },
      zoom: 2.0,
      desc: "Jagged crown of snowy ridges at the northern edge; icy winds carve the stone.",
      height: 1.35,
      imgSrc: P.northfang,
      imgScale: 1.0,
      imgOffsetY: 0,
      theme: { sky: "#0a2a5e", far: "#2b3a55", mid: "#364b6b", near: "#425b7f", text: "#ffffff" }
    },
    {
      id: "cragwatch",
      name: "Cragwatch Range",
      centerPct: { x: 20, y: 12 },
      zoom: 2.2,
      desc: "Broken cliffs guarding the western rim; vultures circle at noon.",
      height: 1.15,
      imgSrc: P.cragwatch,
      imgScale: 1.0,
      imgOffsetY: 0,
      theme: { sky: "#09244f", far: "#2a394f", mid: "#344960", near: "#3e5872", text: "#ffffff" }
    },
    {
      id: "frostbloom",
      name: "Frostbloom Hills",
      centerPct: { x: 82, y: 12 },
      zoom: 2.0,
      desc: "Pale rocky mounds where hardy flowers cling to chilled stone.",
      height: 0.9,
      imgSrc: P.frostbloom,
      imgScale: 1.0,
      imgOffsetY: 0,
      theme: { sky: "#0a2a5e", far: "#2e3a4d", mid: "#3a4b61", near: "#48617c", text: "#eaf2ff" }
    },
    {
      id: "rivermist",
      name: "Rivermist Highlands",
      centerPct: { x: 40, y: 22 },
      zoom: 1.9,
      desc: "Rolling highlands feeding misty rivers and hidden valleys.",
      height: 1.05,
      imgSrc: P.rivermist,
      imgScale: 1.0,
      imgOffsetY: 0,
      theme: { sky: "#083260", far: "#293d51", mid: "#314b64", near: "#395977", text: "#ffffff" }
    },
    {
      id: "skyglass",
      name: "Skyglass Overlook",
      centerPct: { x: 44, y: 33 },
      zoom: 2.1,
      desc: "A bright shelf above the lake, famed for shimmering sunsets.",
      height: 1.1,
      imgSrc: P.skyglass,
      imgScale: 1.0,
      imgOffsetY: 0,
      theme: { sky: "#084a85", far: "#26405a", mid: "#335677", near: "#3f6b93", text: "#ffffff" }
    },
    {
      id: "sunveil",
      name: "Sunveil Escarpment",
      centerPct: { x: 63, y: 34 },
      zoom: 2.1,
      desc: "Warm golden slopes stepping gently toward the lake.",
      height: 0.95,
      imgSrc: P.sunveil,
      imgScale: 1.0,
      imgOffsetY: 0,
      theme: { sky: "#0f3d7a", far: "#30485c", mid: "#405a71", near: "#527089", text: "#ffffff" }
    },
    {
      id: "thunderroot",
      name: "Thunderroot Bluffs",
      centerPct: { x: 30, y: 45 },
      zoom: 2.0,
      desc: "Rumbling hills where storms gather before sweeping the valley.",
      height: 1.2,
      imgSrc: P.thunderroot,
      imgScale: 1.0,
      imgOffsetY: 0,
      theme: { sky: "#062b5e", far: "#26364a", mid: "#334659", near: "#405668", text: "#ffffff" }
    },
  
  
    {
      id: "serpents",
      name: "Serpent’s Back Range",
      centerPct: { x: 50, y: 92 },
      zoom: 2.2,
      desc: "A snaking southern ridge; locals say great beasts once lived here.",
      height: 1.25,
      imgSrc: P.serpents,
      imgScale: 1.0,
      imgOffsetY: 0,
      theme: { sky: "#083256", far: "#2d3f52", mid: "#395068", near: "#45617e", text: "#ffffff" }
    },
  ];
  