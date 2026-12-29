import type { StaticImageData } from "next/image";
import connect from "@/photos/connect.jpg";
import events from "@/photos/events.jpg";
import giving from "@/photos/giving.jpg";
import hero from "@/photos/hero.jpg";
import sermons from "@/photos/sermons.jpg";
import visit from "@/photos/visit.jpg";

export type Photo = {
  src: StaticImageData;
  /** Which part stays in view when the photo is cropped: across, then down. */
  position: string;
};

/**
 * The site's background photos. To use one of the church's own, save it over
 * the file with the same name in src/photos. Wide photos at least 2000 pixels
 * across work best. Then change "position" if the crop cuts off the subject.
 */
export const photos = {
  hero: { src: hero, position: "32% 22%" },
  visit: { src: visit, position: "50% 50%" },
  sermons: { src: sermons, position: "60% 50%" },
  events: { src: events, position: "50% 50%" },
  connect: { src: connect, position: "20% 50%" },
  giving: { src: giving, position: "50% 50%" },
} satisfies Record<string, Photo>;
