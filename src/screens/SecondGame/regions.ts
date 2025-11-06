export type Region = {
    id: string;
    name: string;
    centerPct: { x: number; y: number }; // percentages of the image
    zoom: number;                        // how far to zoom in
  };
  
  export const REGIONS: Region[] = [
    { id: "northfang",   name: "Northfang Peaks",        centerPct:{x:50,y:7},  zoom: 2.0 },
    { id: "cragwatch",   name: "Cragwatch Range",        centerPct:{x:20,y:12}, zoom: 2.2 },
    { id: "frostbloom",  name: "Frostbloom Hills",       centerPct:{x:82,y:12}, zoom: 2.0 },
    { id: "rivermist",   name: "Rivermist Highlands",    centerPct:{x:40,y:22}, zoom: 1.9 },
    { id: "skyglass",    name: "Skyglass Overlook",      centerPct:{x:44,y:33}, zoom: 2.1 },
    { id: "sunveil",     name: "Sunveil Escarpment",     centerPct:{x:63,y:34}, zoom: 2.1 },
    { id: "thunderroot", name: "Thunderroot Bluffs",     centerPct:{x:30,y:45}, zoom: 2.0 },
    { id: "verdant",     name: "Verdant Spine",          centerPct:{x:50,y:48}, zoom: 1.9 },
    { id: "sablemarsh",  name: "Sable Marsh Uplands",    centerPct:{x:18,y:72}, zoom: 2.0 },
    { id: "serpents",    name: "Serpent’s Back Range",   centerPct:{x:50,y:92}, zoom: 2.2 },
  ];
  